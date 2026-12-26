import { criteria, decide, JevError, type ClientOptions, type Tier } from './client.js'
export * from './client.js'

export interface Candidate {
  tier: Tier
  model: string
  tools?: boolean
  contextWindow?: number
}
export interface RouteInput {
  session: string
  turn: string
  task: string
  candidates: readonly Candidate[]
  defaultTier: Tier
  needsTools?: boolean
  minContext?: number
  signal?: AbortSignal
  /** After restart, a continuation without a decision must not trigger a new classification. */
  continuation?: boolean
}
export interface RouteResult {
  status: 'selected' | 'skipped' | 'fallback'
  tier: Tier
  model: string
  reason: string
  latencyMs: number
  traceId?: string
}
interface Entry { result: Promise<RouteResult>; done: boolean }

/** One instance per trusted configuration / credential scope. No prompt persistence. */
export class JevRouter {
  readonly #client: ClientOptions
  readonly #turns = new Map<string, Entry>()
  #pausedUntil = 0
  #reason = ''
  #failures = 0
  constructor(options: ClientOptions) {
    this.#client = { ...options }
  }
  resume() {
    this.#pausedUntil = 0
    this.#failures = 0
    this.#reason = ''
  }
  get pausedReason() {
    return this.#pausedUntil > Date.now() ? this.#reason : undefined
  }

  async route(input: RouteInput): Promise<RouteResult> {
    input.signal?.throwIfAborted()
    const { candidates, needsTools, minContext } = input
    if (!input.session || !input.turn || !candidates.length || candidates.length > 4 ||
        candidates.some(c => !Object.hasOwn(criteria, c.tier) || !c.model?.trim()) ||
        new Set(candidates.map(c => c.tier)).size !== candidates.length ||
        new Set(candidates.map(c => c.model)).size !== candidates.length ||
        !candidates.some(c => c.tier === input.defaultTier))
      throw new JevError('INVALID_CONFIGURATION')
    const eligible = candidates.filter(c => (!needsTools || c.tools !== false) &&
      (!minContext || (c.contextWindow ?? 0) >= minContext))
    if (!eligible.length) throw new JevError('NO_ELIGIBLE_MODEL')
    const id = JSON.stringify([input.session, input.turn])
    let entry = this.#turns.get(id)
    if (!entry) {
      if (input.continuation) throw new JevError('TURN_STATE_MISSING')
      if (this.#turns.size >= 512) {
        const old = [...this.#turns].find(([, value]) => value.done)
        if (!old) throw new JevError('ROUTER_BUSY')
        this.#turns.delete(old[0])
      }
      const result = this.#choose(input, eligible.map(c => ({ ...c })))
      const record = { result, done: false }
      this.#turns.set(id, record)
      // Keep an aborted turn closed, so a retry cannot repeat an ambiguous API charge.
      result.then(() => { record.done = true }, () => { record.done = true })
      entry = record
    }
    const selected = await entry.result
    input.signal?.throwIfAborted()
    if (!eligible.some(c => c.tier === selected.tier && c.model === selected.model))
      throw new JevError('TARGET_NO_LONGER_ALLOWED')
    return { ...selected }
  }

  async #choose(input: RouteInput, pool: Candidate[]): Promise<RouteResult> {
    const start = performance.now()
    const make = (c: Candidate | undefined, status: RouteResult['status'], reason: string, traceId?: string) => {
      if (!c) throw new JevError('NO_SAFE_FALLBACK', undefined, traceId)
      return { tier: c.tier, model: c.model, status, reason, traceId,
        latencyMs: Math.round(performance.now() - start) }
    }
    if (pool.length === 1) return make(pool[0], 'skipped', 'ONLY_ONE_MODEL')
    const fallback = pool.find(c => c.tier === input.defaultTier)
    if (!input.task.trim()) return make(fallback, 'skipped', 'EMPTY_TASK')
    const paused = this.pausedReason
    if (paused) return make(fallback, 'fallback', paused)
    try {
      const d = await decide(this.#client, {
        task: input.task, tiers: pool.map(c => c.tier), signal: input.signal, needsTools: input.needsTools,
      })
      this.#failures = 0
      return make(pool.find(c => c.tier === d.choice), 'selected', 'JEV', d.traceId)
    } catch (e) {
      input.signal?.throwIfAborted()
      if (!(e instanceof JevError)) throw e
      if ([401, 402, 403].includes(e.status ?? 0) || e.code === 'MISSING_API_KEY') {
        this.#pausedUntil = Infinity
        this.#reason = e.code
      } else if (this.#pausedUntil !== Infinity && (e.status === 429 || ++this.#failures >= 3)) {
        this.#pausedUntil = Math.max(this.#pausedUntil, Date.now() + (e.retryAfterMs ?? 30_000))
        this.#reason = e.code
      }
      return make(fallback, 'fallback', e.code, e.traceId)
    }
  }
}
