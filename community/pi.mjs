import { autoRouter, contentText } from './shared.mjs'

export default function register(pi) {
  if (process.env.JEV_ENABLED !== '1') return
  const r = autoRouter()
  pi.registerVirtualModel({
    provider: 'jev-router', id: 'auto', input:['text'], name: 'JEV Auto · TokenRhythm',
    async route(request, ctx) {
      const find = id => ctx.modelRegistry.find(r.provider, id)
      const allowed = r.candidates.filter(c => {
        const m = find(c.model)
        return m && m.api !== 'pi-virtual' && m.provider === r.provider
      })
      const def = allowed.find(c => c.tier === r.defaultTier)
      if (!def) throw Error('JEV fallback model is unavailable')
      const sticky = request.failed?.model ?? request.previous?.model
      let id = def.model
      if (request.reason === 'user') {
        const user = request.messages.findLast(m => m.role === 'user')
        if (Array.isArray(user?.content) && user.content.some(b => b.type === 'image'))
          throw Error('Choose an image-capable physical model for this task.')
        const turn = ctx.sessionManager.getLeafId?.() ?? user?.timestamp
        const session = ctx.sessionManager.getSessionId?.()
        if (turn != null && session) {
          const result = await r.route({ candidates:allowed, session, turn:String(turn),
            task:contentText(user?.content), signal:request.signal })
          id = result.model
          if (result.status === 'fallback') ctx.ui?.notify?.('JEV fallback: ' + result.reason, 'warning')
        }
      } else if (['continuation','retry'].includes(request.reason)) {
        id = request.state?.target ?? (sticky?.provider === r.provider ? sticky.id : undefined)
        if (!allowed.some(c => c.model === id)) throw Error('Cannot safely resume the pinned JEV target.')
      }
      const route = {model:find(id), thinkingLevel:request.thinkingLevel}
      return request.reason === 'direct' ? route : {...route, state:{target:id}}
    },
  })
}
