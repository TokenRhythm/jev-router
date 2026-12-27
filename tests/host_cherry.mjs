// Bundle with the checkout's pinned @cherrystudio/plugin-sdk server and UI aliases.
import assert from 'node:assert/strict'
import { invokePluginRpc, isDefinedServerPlugin } from '@cherrystudio/plugin-sdk/server'
import { isDefinedUiPlugin } from '@cherrystudio/plugin-sdk/ui'
import server from '../artifacts/connectors/cherry/com.cherryai.studio/server/index.mjs'
import ui from '../artifacts/connectors/cherry/com.cherryai.studio/ui/index.mjs'
assert(isDefinedUiPlugin(ui) && isDefinedServerPlugin(server))
assert.equal(server.id,ui.id)
assert.equal(typeof ui.settings.component,'function')
const secrets=new Map()
let router, calls=0
server.setup({secrets,registerRpcRouter:r=>{router=r}})
const context={pluginId:server.id,generation:1,signal:new AbortController().signal}
const invoke=async(method,arg)=>{
  const result=await invokePluginRpc(router,[method],arg,context)
  assert.equal(result.ok,true,JSON.stringify(result.error))
  return result.data
}
globalThis.fetch=async(url,options)=>{
  calls++
  assert.equal(url,'https://tokenrhythm.studio/v1/decision')
  assert.equal(options.headers.Authorization,'Bearer test-fixture')
  assert.equal(options.redirect,'error')
  assert(!options.body.includes('should-hide'))
  return Response.json({model:'NeoHorse-Jev-4B',answers:{route:{choice:'c2',probabilities:{c0:0,c1:0,c2:1,c3:0}}}})
}
assert.match(await invoke('route','hello'),/Configure/)
assert.match(await invoke('save','test-fixture'),/stored/)
assert.match(await invoke('route','plan password=should-hide'),/c2/)
assert.match(await invoke('clear'),/removed/)
assert.equal(secrets.size,0)
assert.equal(calls,1)
console.log('PASS Cherry SDK UI/server declarations, RPC, secret lifecycle and routing')
