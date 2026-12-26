import { afterEach, expect, it, vi } from 'vitest'
import plugin from './index'

const tool=plugin.getToolHandler()
const run=()=>tool.handler({task:'debug password=private'},{secrets:{apiKey:'fixture'}} as never)
afterEach(()=>vi.unstubAllGlobals())
it('publishes the expected tool and validates its input',()=>{
  expect(plugin.getUserToolManifest().pluginId).toBe('jevRouter')
  expect(tool.inputSchema.safeParse({task:' '}).success).toBe(false)
  expect(tool.secretSchema?.safeParse({apiKey:''}).success).toBe(false)
})
it('redacts the task and returns a tier from a single fixed endpoint',async()=>{
  const send=vi.fn(async()=>Response.json({model:'NeoHorse-Jev-4B',answers:{route:{choice:'c2',probabilities:{c0:0,c1:0,c2:1,c3:0}}}}))
  vi.stubGlobal('fetch',send)
  expect(await run()).toEqual({tier:'c2'})
  expect(send).toHaveBeenCalledTimes(1)
  expect(send).toHaveBeenCalledWith('https://tokenrhythm.studio/v1/decision',expect.objectContaining({
    body:expect.not.stringContaining('private'),redirect:'error',headers:expect.objectContaining({Authorization:'Bearer fixture'})
  }))
})
it('rejects account and response errors without exposing messages',async()=>{
  for(const status of [200,403,429]){
    vi.stubGlobal('fetch',async()=>Response.json({error:{message:'private'}},{status}))
    await expect(run()).rejects.toThrow('JEV decision error ('+status+')')
  }
})
