import { autoRouter } from './shared.mjs'

// Only rewrite the designated entry model. Preserve all other explicit choices.
export const JevPlugin = async () => {
  if (process.env.JEV_ENABLED !== '1') return {}
  const r = autoRouter()
  const entry = process.env.JEV_ENTRY_MODEL
  if (!entry) throw Error('Set JEV_ENTRY_MODEL to the physical model that opts in to JEV.')
  return {
    async 'chat.message'({sessionID}, {message, parts}) {
      if (message?.role !== 'user' || message.model?.providerID !== r.provider ||
          message.model.modelID !== entry || message.variant || !sessionID || !message.id ||
          parts.some(p => p.type !== 'text' || p.synthetic || p.ignored)) return
      const task = parts.map(p=>p.text).join('\n')
      if (!task.trim()) return
      const decision = await r.route({session:sessionID,turn:message.id,task})
      if (decision.status === 'selected') message.model = {...message.model, modelID:decision.model}
    },
  }
}
