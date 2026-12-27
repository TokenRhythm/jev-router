import { defineServerPlugin, os } from '@cherrystudio/plugin-sdk/server'
import { decide } from '@tokenrhythm/jev-router'
import { safeError } from '../../community/shared.mjs'

const keyName = 'TOKENRHYTHM_API_KEY'
export default defineServerPlugin({
  id:'tokenrhythm.jev-router',version:'0.3.0',
  setup(ctx) {
    ctx.registerRpcRouter(os.router({
      save:os.handler(async({input})=>{
        if (typeof input !== 'string' || !/^[!-~]{1,512}$/.test(input)) return 'Invalid key'
        await ctx.secrets.set(keyName,input)
        return 'Key stored in Cherry secrets'
      }),
      clear:os.handler(async()=>{
        await ctx.secrets.delete(keyName)
        return 'Key removed'
      }),
      route:os.handler(async({input,context})=>{
        const apiKey = await ctx.secrets.get(keyName)
        if (!apiKey) return 'Configure your API key first'
        if (typeof input !== 'string' || !input.trim()) return 'Enter a task'
        try {
          const result = await decide({apiKey,timeoutMs:5000},{task:input,tiers:['c0','c1','c2','c3'],signal:context.signal})
          return 'Recommended tier: '+result.choice
        } catch (error) { return safeError(error) }
      }),
    }))
  },
})
