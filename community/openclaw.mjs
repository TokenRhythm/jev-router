import { autoRouter } from './shared.mjs'
export default {
  id:'tokenrhythm-jev-router', name:'JEV Router',
  register(api) {
    if (process.env.JEV_ENABLED !== '1') return
    const r = autoRouter()
    api.on('before_model_resolve', async (event,ctx) => {
      const session = ctx.sessionId || ctx.sessionKey
      const turn = ctx.runId || event.runId
      if (!session || !turn || typeof event.prompt !== 'string' || !event.prompt.trim() ||
          event.images?.length || event.attachments?.length || ctx.trigger === 'heartbeat') return
      const decision = await r.route({ session, turn, task:event.prompt })
      if (decision.status === 'fallback') {
        api.logger.warn('JEV '+decision.reason+'; keeping the host selection.')
        return
      }
      return { providerOverride:r.provider, modelOverride:decision.model }
    })
  },
}
