import type { Context } from '@deepseek-ai/cordis'
import Schema from '@deepseek-ai/schemastery'
import { attributionHeaders, LlmAdapter, LlmError, type GenerateOptions,
  type LlmResolvedModelInfo, type StreamChunk } from '@deepseek-ai/dsh-llm'
import { JevError, JevRouter, type Candidate, type Tier } from '@tokenrhythm/jev-router'
import { AsyncLocalStorage } from 'node:async_hooks'

export const name = 'tokenrhythm-jev-router'
export const inject = ['llm']
export const PROVIDER = 'jev-router'
const tiers: Tier[] = ['c0', 'c1', 'c2', 'c3']
const nested = new AsyncLocalStorage<boolean>()

// DSH stores the outer provider on assistant messages. Keep provider-private
// metadata aligned with its blocks, and only replay it to the original route.
function unwrapHistory(history: GenerateOptions['messages'], provider: string, model: string) {
  return history.map(message => {
    if (message.role !== 'assistant' || message.source.provider !== PROVIDER) return message
    const saved = message.source.replayState as { response?: {
      tag?: string; provider?: string; model?: string; data?: unknown
    }; blocks?: unknown[] } | undefined
    const meta = saved?.response
    if (meta?.tag !== 'jev.v1' || meta.provider !== provider || meta.model !== model) return message
    return { ...message, source: { kind: 'model' as const, provider, model,
      replayState: { ...saved, response: meta.data } } }
  })
}

export interface Config {
  enabled?: boolean
  provider?: string
  c0?: string
  c1?: string
  c2?: string
  c3?: string
  defaultTier?: string
  timeoutMs?: number
}
export const Config: Schema<Config> = Schema.object({
  enabled: Schema.boolean().description('Send current task excerpts to TokenRhythm for JEV decisions.'),
  provider: Schema.string().description('One physical DSH provider ID.'),
  c0: Schema.string().description('Quick answer model ID'),
  c1: Schema.string().description('Balanced model ID'),
  c2: Schema.string().description('Deep reasoning model ID'),
  c3: Schema.string().description('Flagship model ID'),
  defaultTier: Schema.string().description('Authorized fallback tier (c0–c3)'),
  timeoutMs: Schema.number().min(1).max(60_000),
})

function fail(code: string, message: string): never {
  throw LlmError.fromFailure({ code, message })
}
const messages: Record<string, string> = {
  MODEL_RECHARGE_REQUIRED: 'JEV requires a recharged account. Gift balance alone does not grant access.',
  MODEL_ACCESS_DENIED: 'Check account access to JEV.',
  MISSING_API_KEY: 'Set TOKENRHYTHM_API_KEY. Register at https://tokenrhythm.studio/register',
  UNAUTHORIZED: 'Check TOKENRHYTHM_API_KEY.',
  FORBIDDEN: 'Check the model permissions of your API key.',
  INSUFFICIENT_BALANCE: 'Check your TokenRhythm balance.',
}

class Auto extends LlmAdapter {
  readonly #router: JevRouter
  readonly #pool: Candidate[]
  readonly #provider: string
  readonly #default: Tier
  readonly #ctx: Context
  #lastWarning = ''
  constructor(ctx: Context, config: Config) {
    super()
    this.#ctx = ctx
    this.#provider = (config.provider ?? process.env.JEV_PROVIDER ?? '').trim()
    if (!this.#provider || this.#provider === PROVIDER)
      fail('JEV_INVALID_PROVIDER', 'Choose a physical DSH provider with JEV_PROVIDER.')
    this.#pool = tiers.flatMap(tier => {
      const model = (config[tier] ?? process.env['JEV_' + tier.toUpperCase()] ?? '').trim()
      return model ? [{ model, tier }] : []
    })
    this.#default = (config.defaultTier ?? process.env.JEV_DEFAULT_TIER ?? '') as Tier
    if (!this.#pool.some(c => c.tier === this.#default) ||
        new Set(this.#pool.map(c => c.model)).size !== this.#pool.length)
      fail('JEV_INVALID_POOL', 'Set unique JEV_C0..JEV_C3 models and a configured JEV_DEFAULT_TIER.')
    this.#router = new JevRouter({
      apiKey: process.env.TOKENRHYTHM_API_KEY ?? '',
      timeoutMs: config.timeoutMs,
      userAgent: attributionHeaders()['user-agent'] + ' jev-router/0.1.0',
    })
  }

  override providerInfo(provider: string) {
    return { id: provider, name: 'JEV Router · TokenRhythm' }
  }
  override async listModels(provider: string) {
    return [{ provider, id: 'auto', name: 'JEV Auto', description: '智能路由 · TokenRhythm' }]
  }
  override async resolveModel(provider: string, model: string, signal?: AbortSignal): Promise<LlmResolvedModelInfo> {
    if (model !== 'auto' || nested.getStore()) fail('JEV_INVALID_ROUTE', 'Recursive or unknown virtual model.')
    const models = await nested.run(true, () => Promise.all(this.#pool.map(c =>
      this.#ctx.llm.resolveModelInfo(this.#provider, c.model, signal))))
    const min = Math.min(...models.map(c => c.context?.contextWindow ?? 0))
    return {
      provider, id: model, name: 'JEV Auto',
      ...(min > 0 ? { context: { contextWindow: min } } : {}),
      // Leave modalities unspecified so DSH cannot silently replace an image with a text placeholder.
    }
  }

  async *stream(options: GenerateOptions): AsyncIterable<StreamChunk> {
    if (nested.getStore() || options.model !== 'auto') fail('JEV_RECURSION', 'Invalid routing target.')
    const { messages: history, signal, sessionId } = options
    signal?.throwIfAborted()
    const userIndex = history.findLastIndex(m => m.role === 'user' && m.source?.kind === 'user')
    const user = history[userIndex]
    const task = user?.content.flatMap(block => block.type === 'text' &&
      !/^\[(File "|image omitted |Image ")/.test(block.text) ? [block.text] : []).join('\n') ?? ''
    const hasImage = history.some(m => m.content.some(b => b.type === 'image'))
    if (hasImage) fail('JEV_TEXT_ONLY', 'Select an image-capable physical model for this session.')
    const fallback = this.#pool.find(c => c.tier === this.#default)!
    let target: Candidate = fallback
    if (sessionId && user?.id && !options.purpose) {
      try {
        const decision = await this.#router.route({
          session: sessionId, turn: user.id, task, candidates: this.#pool, defaultTier: this.#default,
          needsTools: !!options.tools?.length, signal,
          continuation: history.slice(userIndex + 1).some(m => m.role === 'assistant' || m.role === 'tool'),
        })
        target = decision
        if (decision.status === 'fallback') {
          if (this.#lastWarning !== decision.reason) {
            this.#lastWarning = decision.reason
            this.#ctx.logger.warn('JEV fallback %s → %s. %s', decision.reason,
              target.model, messages[decision.reason] ?? 'Check JEV settings and connectivity.')
          }
        } else {
          this.#lastWarning = ''
        }
        this.#ctx.logger.info('JEV %s %s → %s/%s (%d ms)', decision.status, decision.tier,
          this.#provider, decision.model, decision.latencyMs)
      } catch (e) {
        if (e instanceof JevError) fail(e.code, 'Cannot safely resume routing. Select a physical model.')
        throw e
      }
    }
    signal?.throwIfAborted()
    // A prepared DSH config cannot be mutated. Resolve the selected physical call separately.
    const physical = await nested.run(true, () => this.#ctx.llm.prepareCall({
      provider: this.#provider, model: target.model, temperature: options.temperature,
      maxTokens: options.maxTokens, stop: options.stop,
    }, signal))
    signal?.throwIfAborted()
    const request = { ...options, ...physical.config,
      messages: unwrapHistory(history, this.#provider, target.model) }
    const stream = physical.stream(request)[Symbol.asyncIterator]()
    let done = false
    try {
      while (true) {
        signal?.throwIfAborted()
        const r = await nested.run(true, () => stream.next())
        signal?.throwIfAborted()
        if (r.done) { done = true; break }
        const chunk = r.value
        if (chunk.type === 'finish' && chunk.replayState) {
          yield { ...chunk, replayState: { ...chunk.replayState, response: {
            tag: 'jev.v1', provider: this.#provider, model: target.model, data: chunk.replayState.response,
          } } }
        } else yield chunk
      }
    } finally {
      if (!done) await nested.run(true, () => stream.return?.())
    }
  }
}

export function apply(ctx: Context, config: Config = {}) {
  if (!(config.enabled ?? (process.env.JEV_ENABLED === '1'))) {
    ctx.logger.info('JEV Auto disabled. Review data sharing and set JEV_ENABLED=1 to opt in.')
    return
  }
  ctx.llm.registerAdapter([PROVIDER], new Auto(ctx, config))
}
