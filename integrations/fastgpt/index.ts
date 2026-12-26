import { createToolHandler, defineInputSchema, defineOutputSchema, defineSecretSchema, defineTool } from '@fastgpt-plugin/sdk-factory'
import z from 'zod'
import { decide, JevError } from './client'

const handler = createToolHandler({
  inputSchema: defineInputSchema({
    task: {
      type: z.string().trim().min(1).max(8192),
      title: { en: 'Task excerpt', 'zh-CN': '任务片段' },
      description: { en: 'Use only with permission to share the task with TokenRhythm. Omit secrets.',
        'zh-CN': '需允许发送任务片段给基元律动，请移除敏感信息。' },
      isToolParam: true,
    },
  }),
  secretSchema: defineSecretSchema({
    apiKey: { type: z.string().trim().min(1), isSecret: true,
      title: { en: 'TokenRhythm API key', 'zh-CN': '基元律动 API 密钥' } },
  }),
  outputSchema: defineOutputSchema({
    tier: { type: z.enum(['c0','c1','c2','c3']), title: { en: 'Model tier', 'zh-CN': '模型档位' } },
  }),
  handler: async (input, ctx) => {
    try {
      const route = await decide({apiKey:ctx.secrets?.apiKey ?? '',timeoutMs:5000,userAgent:'jev-fastgpt/0.2.0'},
        {task:input.task,tiers:['c0','c1','c2','c3']})
      return {tier:route.choice}
    } catch (err) {
      const status=err instanceof JevError && err.status ? String(err.status) : 'FAILED'
      throw new Error('JEV decision error ('+status+'). Check the key, eligibility and balance.')
    }
  },
})
export default defineTool({
  manifest: {
    pluginId: 'jevRouter', version: '0.2.0',
    name: { en: 'JEV Router', 'zh-CN': 'JEV 智能选模' },
    description: { en: 'Send a task excerpt to the paid TokenRhythm JEV API and return a tier for workflow branches.',
      'zh-CN': '将任务片段发送至基元律动计费 API，返回档位供工作流分支使用。' },
    versionDescription: { en: 'Four-tier task routing', 'zh-CN': '支持四档任务判别' },
  }, handler,
})
