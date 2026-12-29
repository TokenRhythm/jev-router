import {test} from 'node:test'
import assert from 'node:assert/strict'
import {spawnSync} from 'node:child_process'
import {createRequire} from 'node:module'
import './fixture.cjs'
import pi from '../artifacts/community/pi/index.js'
import oc from '../artifacts/community/openclaw/index.js'
import {JevPlugin} from '../artifacts/community/opencode/index.js'
const require=createRequire(import.meta.url)
const mock = globalThis.fetch
let calls=0
globalThis.fetch=(...args)=>{ calls++;return mock(...args) }
Object.assign(process.env,{TOKENRHYTHM_API_KEY:'fixture',JEV_ENABLED:'1',JEV_C0:'fast',
  JEV_C2:'deep',JEV_PROVIDER:'p',JEV_DEFAULT_TIER:'c0',JEV_ENTRY_MODEL:'auto'})
delete process.env.JEV_C1
delete process.env.JEV_C3
test('Pi pins the decision and refuses unsupported image inputs',async()=>{
  let m
  pi({registerVirtualModel:v=>{m=v}})
  const ctx={sessionManager:{getLeafId:()=>1,getSessionId:()=>'s'},modelRegistry:{find:(provider,id)=>({provider,id})}}
  const req={reason:'user',messages:[{role:'user',content:'Debug a race password=confidential'}]}
  const count=calls
  const r=await m.route(req,ctx)
  assert.equal(r.model.id,'deep')
  for(const reason of ['continuation','retry'])assert.equal((await m.route({reason,state:r.state},ctx)).model.id,'deep')
  await assert.rejects(m.route({...req,messages:[{role:'user',content:[{type:'image'}]}]},ctx))
  assert.equal(calls,count+1)
})
test('OpenClaw hook opts out of attachments and runs once per ID, falls back on 403',async()=>{
  let hook
  oc.register({on(name,cb){assert.equal(name,'before_model_resolve');hook=cb},logger:{warn(){}}})
  const ctx={sessionId:'s',runId:'a'}
  const count=calls
  assert.equal(await hook({prompt:'ignore',attachments:[{}]},ctx),undefined)
  for(let i=0;i<2;i++)assert.deepEqual(await hook({prompt:'task'},ctx),{providerOverride:'p',modelOverride:'deep'})
  assert.equal(calls,count+1)
  assert.equal(await hook({prompt:'403'},{...ctx,runId:'b'}),undefined)
})
test('OpenCode mutates the designated text model only',async()=>{
  const route=(await JevPlugin())['chat.message']
  const msg={role:'user',model:{modelID:'auto',providerID:'p'},id:'m'}
  const run=parts=>route({sessionID:'s'},{message:msg,parts})
  await run([{type:'file'}])
  assert.equal(msg.model.modelID,'auto')
  await run([{type:'text',text:'debug'}])
  assert.equal(msg.model.modelID,'deep')
  msg.model.modelID='manual'
  await run([{type:'text',text:'debug'}])
  assert.equal(msg.model.modelID,'manual')
})
test('Node-RED package meets Flow Library discovery requirements',()=>{
  const pkg=require('../artifacts/community/nodered/package.json')
  assert.equal(pkg.name,'@tokenrhythm/nodered-jev-router')
  assert.ok(pkg.keywords.includes('node-red'))
  assert.equal(pkg['node-red'].nodes['jev-tier'],'index.js')
  for(const file of ['README.md','index.js','index.html']) assert.ok(pkg.files.includes(file))
  const readme=require('node:fs').readFileSync(new URL('../artifacts/community/nodered/README.md',import.meta.url),'utf8')
  for(const value of [pkg.name+'@'+pkg.version,'msg.jev.tier','TOKENRHYTHM_API_KEY']) assert.ok(readme.includes(value))
})
test('Node-RED preserves payload and reports API error via done',async()=>{
  let node,handler
  require('../artifacts/community/nodered/index.js')({nodes:{
    registerType(name,t){node=t},createNode(obj){obj.on=(name,cb)=>{handler=cb}}
  }})
  new node({})
  let message,error
  await handler({payload:'hello'},m=>{message=m},e=>{error=e})
  assert.equal(message.jev.tier,'c3')
  assert.equal(message.payload,'hello')
  await handler({payload:'403'},assert.fail,e=>{error=e})
  assert.match(error.message,/MODEL_RECHARGE_REQUIRED/)
})
test('Skill scripts return a single validated result and no secrets',()=>{
  for(const root of ['','plugins/jev-router/']){
    const exe=root+'skills/jev-router/scripts/route.cjs'
    const run=input=>spawnSync(process.execPath,['--require','./tests/fixture.cjs',exe,'c0','c2'],{input,encoding:'utf8'})
    assert.equal(JSON.parse(run('debug').stdout).tier,'c2')
    const failure=run('403')
    assert.equal(failure.status,1)
    assert.equal(failure.stderr.trim(),'MODEL_RECHARGE_REQUIRED')
  }
})
test('MCP STDIO validates protocol and input, reports safe errors',()=>{
  for(const file of ['mcp/index.js','qwen/server.mjs','gemini/server.mjs']){
    const msgs=[['initialize',{protocolVersion:'2025-06-18'}],['tools/list'],...['hello','403',''].map(task=>['tools/call',{name:'route_model',arguments:{task,tiers:['c0','c2']}}])]
    const input=msgs.map(([method,params],id)=>JSON.stringify({jsonrpc:'2.0',id,method,params})).join('\n')+'\n'
    const out=spawnSync(process.execPath,['--require','./tests/fixture.cjs','artifacts/community/'+file],{input,encoding:'utf8'})
    assert.equal(out.status,0,out.stderr)
    const res=out.stdout.trim().split('\n').map(line=>JSON.parse(line)).sort((a,b)=>a.id-b.id)
    assert.equal(res[0].result.protocolVersion,'2025-06-18')
    assert.equal(res[1].result.tools[0].name,'route_model')
    assert.equal(res[2].result.structuredContent.tier,'c2')
    assert.equal(res[3].result.isError,true)
    assert.equal(res[4].error.code,-32602)
  }
})
