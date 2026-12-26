import assert from 'node:assert/strict'
import { test } from 'node:test'
import { Context } from '@deepseek-ai/cordis'
import LlmRuntime, { LlmAdapter } from '@deepseek-ai/dsh-llm'
import * as plugin from '@tokenrhythm/dsh-jev-router'

const { PROVIDER } = plugin
const config = { enabled:true, provider:'fixture', c0:'small', c2:'large', defaultTier:'c0' }
const block = text => ({type:'text', text})
const user = (id='u1',text='work') => ({ role:'user',id,source:{kind:'user'},content:[block(text)] })
const tool = {
  id:'t', role:'tool', isError:false, toolCallId:'t1',source:{kind:'tool',callId:'t1'},
  content:[block('private tool result')],
}
const chunks = [
  {type:'block-start',index:0,blockType:'text'}, {type:'text-delta',index:0,text:'ok'},
  {type:'block-end',index:0,block:block('ok')},
  {type:'usage',usage:{inputTokens:9,outputTokens:1}},
  {type:'finish',reason:{kind:'stop'}},
]
async function setup(t, settings=config, output=chunks) {
  const requests=[], bodies=[]
  const ctx=new Context()
  const runtime=await ctx.plugin(LlmRuntime)
  class Physical extends LlmAdapter {
    async resolveModel(provider,id) {
      return {provider,id,name:id,context:{contextWindow:id==='small'?8192:16384}}
    }
    async *stream(options) {
      requests.push(options)
      yield* output
    }
  }
  ctx.llm.registerAdapter(['fixture'],new Physical())
  const oldKey=process.env.TOKENRHYTHM_API_KEY
  process.env.TOKENRHYTHM_API_KEY='fixture-only'
  const fetch=t.mock.method(globalThis,'fetch', async (url,init)=>{
    assert.equal(url,'https://tokenrhythm.studio/v1/decision')
    assert.match(init.headers['User-Agent'],/deepseek-harness/)
    assert.equal(init.headers.Authorization,'Bearer fixture-only')
    bodies.push(JSON.parse(init.body))
    return Response.json({model:'NeoHorse-Jev-4B',answers:{route:{
      choice:bodies.length===1?'c2':'c0', probabilities:bodies.length===1?{c0:0.1,c2:0.9}:{c0:0.9,c2:0.1},
    }}})
  })
  const fiber=await ctx.plugin(plugin,settings)
  t.after(async ()=>{
    if(oldKey===undefined)delete process.env.TOKENRHYTHM_API_KEY
    else process.env.TOKENRHYTHM_API_KEY=oldKey
    await fiber.dispose()
    await runtime.dispose()
  })
  async function run(messages, extra={}) {
    const call=await ctx.llm.prepareCall({provider:PROVIDER,model:'auto',temperature:0.2, maxTokens:100})
    return Array.fromAsync(call.stream({...call.config,messages,sessionId:'session',...extra}))
  }
  return {ctx,run,fetch,requests,bodies,fiber}
}
test('actual DSH runtime: discover, resolve, select both physical models and unload',async t=>{
  const {ctx,run,requests,bodies,fiber}=await setup(t)
  assert.equal((await ctx.llm.listModels(PROVIDER))[0].id,'auto')
  assert.equal((await ctx.llm.resolveModelInfo(PROVIDER,'auto')).context.contextWindow,8192)
  const task=[{role:'system',source:{kind:'system-prompt'},content:[block('sensitive')],id:'s'},
    user(),{role:'user',id:'context',source:{kind:'runtime-context'},content:[block('private context')]}]
  assert.deepEqual(await run(task),chunks)
  await run([...task,user('u2')])
  assert.deepEqual(requests.map(x=>x.model),['large','small'])
  assert.equal(requests[0].maxTokens,100)
  assert.equal(requests[0].temperature,0.2)
  assert.equal(requests[0].provider,'fixture')
  assert.equal(bodies[0].state.current_request,'work')
  assert.doesNotMatch(JSON.stringify(bodies),/sensitive|private/)
  await fiber.dispose()
  assert.equal(ctx.llm.listProviders().some(p=>p.id===PROVIDER),false)
})
test('three tool continuations + retry reuse one physical model and one JEV decision',async t=>{
  const {run,requests,bodies}=await setup(t)
  const tools=[{name:'lookup',description:'private tool definition',parameters:{type:'object'}}]
  const messages=[user()]
  await run(messages,{tools})
  for(let i=0;i<3;i++){
    messages.push({...tool,id:'t'+i})
    await run([...messages],{tools})
  }
  await run(messages,{tools})
  assert.equal(bodies.length,1)
  assert.equal(bodies[0].state.context.requires_tools,true)
  assert.equal(requests.length,5)
  assert.ok(requests.every(x=>x.model==='large' && x.tools[0].name==='lookup'))
  assert.equal(requests[4].messages.at(-1).toolCallId,'t1')
  assert.doesNotMatch(JSON.stringify(bodies),/private/)
})
test('missing identity, auxiliary tasks, and rejected replay never create extra decisions',async t=>{
  const {run,fetch,requests}=await setup(t)
  await run([{role:'user',content:[block('x')]}])
  await run([user()],{purpose:'title'})
  const result=await run([user('missing'),tool])
  assert.equal(result.at(-1).reason.failure.code,'TURN_STATE_MISSING')
  assert.equal(fetch.mock.callCount(),0)
  assert.deepEqual(requests.map(x=>x.model),['small','small'])
})
test('explicit opt-out registers no provider',async t=>{
  const {ctx,fetch}=await setup(t,{enabled:false})
  assert.deepEqual(ctx.llm.listProviders().map(x=>x.id),['fixture'])
  assert.equal(fetch.mock.callCount(),0)
})
test('cancellation during JEV cannot launch the physical model',async t=>{
  const {run,fetch,requests}=await setup(t)
  const ac=new AbortController()
  fetch.mock.mockImplementation(async()=>{ac.abort();throw ac.signal.reason})
  const result=await run([user()],{signal:ac.signal})
  assert.equal(result.at(-1).reason.kind,'aborted')
  assert.equal(requests.length,0)
})
test('403 pauses decisions and serves the authorized fallback without repeated requests',async t=>{
  const {run,fetch,requests}=await setup(t)
  fetch.mock.mockImplementation(async()=>Response.json({code:'MODEL_RECHARGE_REQUIRED'},{status:403}))
  await run([user()])
  await run([user('u2')])
  assert.equal(fetch.mock.callCount(),1)
  assert.deepEqual(requests.map(x=>x.model),['small','small'])
})
test('tool IDs and private model replay are preserved only on the pinned physical route', async t=>{
  const toolCall={type:'tool-call',id:'t1',name:'lookup',arguments:'{}'}
  const replayState={response:{native:'state'},blocks:[{native:'tool'}]}
  const output=[{type:'block-start',index:0,blockType:'tool-call'},
    {type:'tool-call-delta',index:0,id:'t1',name:'lookup',argumentsDelta:'{}'},
    {type:'block-end',index:0,block:toolCall},
    {type:'finish',reason:{kind:'tool-calls'},replayState}]
  const {run,requests,bodies}=await setup(t, config, output)
  const first=await run([user()])
  assert.deepEqual(first.slice(0,3), output.slice(0,3))
  const answer={role:'assistant',id:'a1',content:[toolCall],source:{
    kind:'model',provider:PROVIDER,model:'auto',replayState:first.at(-1).replayState,
  }}
  await run([user(),answer,tool])
  assert.deepEqual(requests[1].messages[1].source.replayState,replayState)
  assert.equal(requests[1].messages[1].source.model,'large')
  await run([user(),answer,tool,user('u2')])
  assert.equal(requests[2].model,'small')
  assert.equal(requests[2].messages[1].source.replayState,undefined)
  assert.equal(bodies.length,2)
})
test('single-tier setup skips JEV and runs its sole candidate',async t=>{
  const {run,fetch,requests}=await setup(t,{...config,c2:''})
  await run([user()])
  assert.equal(fetch.mock.callCount(),0)
  assert.equal(requests[0].model,'small')
})
test('DSH projected file handles and runtime context never enter JEV input',async t=>{
  const {run,bodies}=await setup(t)
  const u=user()
  u.content.push(block('[File "local" (123 bytes, sha256:abcd): verbatim read-only copy saved at /private/path]'))
  await run([u])
  assert.equal(bodies[0].state.current_request,'work')
})
