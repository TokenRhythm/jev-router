// Run after build-connectors with the test dependencies on NODE_PATH.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const {execFileSync} = require('node:child_process')
const {resolve} = require('node:path')
const {NodeHelpers} = require('n8n-workflow')
const {compileApp,validateApp} = require('zapier-platform-core/src/tools/schema')
const root=resolve('artifacts/connectors')
const endpoint='https://tokenrhythm.studio/v1/decision'
const key='fixture-connector'
const task='translate password=private-string '+'x'.repeat(2000)
const data={model:'NeoHorse-Jev-4B',answers:{route:{choice:'c2',probabilities:{c0:0,c1:0,c2:1,c3:0}}}}
const fixture={tier:'c2',probabilities:data.answers.route.probabilities}
let count=0, status=200
function inspect(url,body,headers) {
  assert.equal(url,endpoint)
  if (headers) assert.equal(headers.Authorization,'Bearer '+key)
  if (typeof body==='string') body=JSON.parse(body)
  assert.equal(body.model,data.model)
  assert.equal(body.state.current_request.length,1600)
  assert(!JSON.stringify(body).includes('private-string'))
  assert.deepEqual(Object.keys(body.questions.route.criteria),['c0','c1','c2','c3'])
  count++
}
const archive=src=>JSON.parse(fs.readFileSync(root+'/'+src,'utf8'))
async function run(){
  const mod=archive('n8n/package.json')
  const {Jev}=require(root+'/n8n/'+mod.n8n.nodes[0])
  const {JevApi}=require(root+'/n8n/'+mod.n8n.credentials[0])
  const node=new Jev(),cred=new JevApi()
  assert.equal(node.description.credentials[0].name,cred.name)
  assert(cred.properties[0].typeOptions.password)
  assert.equal(NodeHelpers.getNodeParametersIssues(node.description.properties,{parameters:{task}},node.description),null)
  const ctx={getCredentials:async()=>({apiKey:key}),getInputData:()=>[{},{}],getNodeParameter:()=>task,
    continueOnFail:()=>false,helpers:{httpRequest:async options=>{
      inspect(options.url,options.body,options.headers)
      assert(options.disableFollowRedirect)
      return {body:data,statusCode:status}
    }}}
  const [results]=await node.execute.call(ctx)
  assert.equal(count,2)
  assert.deepEqual(results[1],{json:fixture,pairedItem:{item:1}})
  status=403
  await assert.rejects(node.execute.call(ctx),/403/)
  assert.equal(count,3)
  console.log('PASS n8n metadata, encrypted credential field, paired outputs and stop on 403')
  const app=require(root+'/zapier')
  assert.deepEqual(validateApp(compileApp(app)),[])
  const z={request:async opt=>{
    assert.equal(opt.redirect,'manual')
    assert.equal(opt.throwForThrottlingEarly,false)
    assert.equal(opt.skipThrowForStatus,true)
    inspect(opt.url,opt.body,opt.headers)
    return {data,status}
  }}
  const input={authData:{apiKey:key},inputData:{task}}
  const perform=app.creates.route_model.operation.perform
  await assert.rejects(perform(z,input),/403/)
  status=200
  assert.deepEqual(await perform(z,input),fixture)
  assert.equal(count,5)
  console.log('PASS Zapier official schema and action')
  global.fetch=async(url,opts)=>{
    inspect(url,opts.body,opts.headers)
    assert.equal(opts.redirect,'error')
    return Response.json(data,{status})
  }
  const piece=require(root+'/activepieces').jevRouter
  const action=piece.getAction('route_model')
  const args={auth:{secret_text:key},propsValue:{task}}
  assert.equal(piece.auth.type,'SECRET_TEXT')
  assert.deepEqual(await action.run(args),fixture)
  await assert.rejects(action.run({...args,auth:{}}),/MISSING_API_KEY/)
  status=429
  await assert.rejects(action.run(args),/RATE_LIMITED/)
  assert.equal(count,7)
  console.log('PASS Activepieces framework action, missing key and rate limit')
  const commands={}
  const obj={fromProps:x=>x}
  const api={apiVersion:1,hasKey:()=>true,createKeyButton:()=>({}),
    send:async ({url,body,auth})=>{assert.equal(auth.mode,'bearer');inspect(url,body);return Response.json(data,{status})}}
  const sandbox={AbortSignal,document:{getElementById:()=>null},SillyTavern:{getContext:()=>({
    providerRequests:api, SlashCommandParser:{addCommandObject:cmd=>commands[cmd.name]=cmd},
    SlashCommand:obj,SlashCommandArgument:obj,ARGUMENT_TYPE:{STRING:'string'}})}}
  const manifest=archive('sillytavern/manifest.json')
  vm.runInNewContext(fs.readFileSync(root+'/sillytavern/'+manifest.js,'utf8'),sandbox)
  const cmd=commands['jev-tier'].callback
  await assert.rejects(cmd({},task),/429/)
  status=200
  assert.equal(await cmd({},task),'c2')
  api.hasKey=()=>false
  await assert.rejects(cmd({},task),/key/)
  assert.equal(count,9)
  console.log('PASS SillyTavern simulated command and providerRequests, no stored browser key')
  const make=archive('make-editor.json')
  // Offline checks of the JavaScript-compatible subset of Make IML.
  // Verify both stages in the Make editor before submitting the app.
  const validation=make.communication.response.valid
  assert.equal(validation,make.connection.communication.response.valid)
  assert.match(validation,/^\{\{[A-Za-z0-9._+\-<>=! &|"()]+\}\}$/)
  const accepts=(statusCode,body)=>Boolean(vm.runInNewContext(validation.slice(2,-2),
    {statusCode,body},{timeout:500,contextCodeGeneration:{strings:false,wasm:false}}))
  for(const tier of ['c0','c1','c2','c3']) {
    const ok=structuredClone(data)
    ok.answers.route.choice=tier
    assert(accepts(200,ok))
  }
  for(const invalid of [null,{}, {...data,error:true}, {...data,model:'wrong'}, {model:data.model,answers:{}},
    {model:data.model,answers:{route:{...data.answers.route,choice:'c9'}}}]) assert(!accepts(200,invalid))
  for(const n of [undefined,null,'0',false,-1,1.1]){
    const invalid=structuredClone(data)
    invalid.answers.route.probabilities.c0=n
    assert(!accepts(200,invalid))
  }
  for(const http of [301,401,402,403,429,503])assert(!accepts(http,data))
  console.log('PASS Make response checks with local equivalent expressions')
  const spec=archive('trae-openapi.json')
  const schema=spec.paths['/v1/decision'].post.requestBody.content['application/json'].schema
  assert.equal(schema.additionalProperties,false)
  assert.equal(schema.properties.state.additionalProperties,false)
  assert.deepEqual(schema.properties.state.properties.context.properties.requires_tools.enum,[false])
  assert.equal(new RegExp(schema.properties.state.properties.current_request.pattern).test('   '),false)
  const body=spec.paths['/v1/decision'].post.requestBody.content['application/json'].example
  assert.equal(spec.servers[0].url+'/v1/decision',endpoint)
  assert.deepEqual(body,make.connection.communication.body)
  assert.equal(make.communication.url,endpoint)
  assert.equal(make.communication.headers.Authorization,'Bearer {{connection.apiKey}}')
  assert.equal(make.communication.response.output.tier,'{{body.answers.route.choice}}')
  assert.equal(make.communication.body.state.current_request,'{{substring(parameters.task, 0, 1600)}}')
  assert.deepEqual(make.communication.body.questions,body.questions)
  assert.equal(spec.security[0].jevKey.length,0)
  console.log('PASS Make and TRAE request templates and field mappings')
  for (const archive of fs.readdirSync(root)) {
    if (archive.endsWith('.zip')) execFileSync('unzip',['-tq',root+'/'+archive])
    if (archive.endsWith('.tgz')) {
      const names=execFileSync('tar',['tzf',root+'/'+archive],{encoding:'utf8'}).trim().split('\n')
      assert(names.includes('package/package.json'))
      assert(!names.some(n=>n.includes('node_modules') || n.endsWith('.env') || n.includes('..')))
    }
  }
  console.log('PASS archive integrity and package contents')
}
run().catch(err=>{console.error(err);process.exitCode=1})
