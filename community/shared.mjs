import { JevRouter, criteria, decide } from '@tokenrhythm/jev-router'

export const tiers = Object.keys(criteria)
export function contentText(value) {
  if (typeof value === 'string') return value
  if (!Array.isArray(value)) return ''
  return value.filter(b => b?.type === 'text' && typeof b.text === 'string').map(b => b.text).join('\n')
}
export function settings(env = process.env) {
  const provider = env.JEV_PROVIDER?.trim()
  const candidates = tiers.flatMap(tier => {
    const model = env['JEV_' + tier.toUpperCase()]?.trim()
    return model ? [{ tier, model }] : []
  })
  if (!provider || ['jev', 'jev-router'].includes(provider) || !candidates.length ||
      new Set(candidates.map(c => c.model)).size !== candidates.length ||
      !candidates.some(c => c.tier === env.JEV_DEFAULT_TIER))
    throw Error('Set JEV_PROVIDER, distinct JEV_C0..JEV_C3 models and JEV_DEFAULT_TIER.')
  return { provider, candidates, defaultTier: env.JEV_DEFAULT_TIER }
}
export function autoRouter(env = process.env) {
  const conf = settings(env)
  const engine = new JevRouter({apiKey: env.TOKENRHYTHM_API_KEY ?? ''})
  return { ...conf, async route(args) {
    return engine.route({ ...conf, ...args })
  } }
}

// Tools classify only. Model IDs never leave the host or come back as arbitrary instructions.
export async function classify(task, selected = tiers, options = {}) {
  if (typeof task !== 'string' || !task.trim() || !Array.isArray(selected) ||
      selected.length < 2 || selected.length > 4 || new Set(selected).size !== selected.length ||
      !selected.every(t => tiers.includes(t))) throw Error('INVALID_INPUT')
  const result = await decide({
    apiKey: options.apiKey ?? process.env.TOKENRHYTHM_API_KEY ?? '',
    timeoutMs: options.timeoutMs ?? 5000,
  }, { task, tiers: selected, signal: options.signal })
  return { tier: result.choice, probabilities: result.probabilities }
}
export function safeError(err) {
  if (err?.status === 401) return 'INVALID_API_KEY'
  if (err?.status === 402) return 'INSUFFICIENT_BALANCE'
  if (err?.status === 403) return err?.code === 'MODEL_RECHARGE_REQUIRED' ? err.code : 'ACCESS_DENIED'
  if (err?.status === 429) return 'RATE_LIMITED'
  if (err?.code === 'MISSING_API_KEY') return 'MISSING_API_KEY'
  return err?.name === 'AbortError' ? 'CANCELLED' : 'JEV_DECISION_FAILED'
}
