import {createServer} from 'node:http'
import {spawn} from 'node:child_process'
import {readFileSync,writeFileSync,mkdirSync,mkdtempSync,cpSync} from 'node:fs'
import assert from 'node:assert/strict'
import {resolve} from 'node:path'
// Run after npm test, using OpenCode 1.19.5 and its matching @opencode-ai/plugin.
const dir=mkdtempSync(resolve('artifacts/oc-integration-'))
const cwd=dir+'/project', home=dir+'/home'
const prepared=process.argv[2]
assert(prepared,'Pass the directory where @opencode-ai/plugin@1.19.5 was installed')
for (const target of [home+'/config/opencode',cwd+'/.opencode']) {
  mkdirSync(target,{recursive:true})
  for (const file of ['package.json','package-lock.json','node_modules'])
    cpSync(resolve(prepared,file),target+'/'+file,{recursive:true})
}
mkdirSync(cwd+'/.opencode/plugins')
const seen=[]
const s=createServer(async(req,res)=>{
  let buf=''
  for await (const chunk of req)buf+=chunk
  const obj=JSON.parse(buf)
  seen.push(obj.model)
  const data={id:"chatcmpl-test",object:"chat.completion.chunk",created:10,model:obj.model,choices:[{index:0,delta:{role:'assistant',content:'PASS'},finish_reason:null}]}
  if(!obj.stream){res.writeHead(200,{'Content-Type':'application/json'});res.end(JSON.stringify({...data,choices:[{index:0,message:{role:'assistant',content:'ok'},finish_reason:'stop'}]}));return}
  res.writeHead(200,{'Content-Type':'text/event-stream'})
  res.write('data: '+JSON.stringify(data)+'\n\n')
  data.choices=[{index:0,delta:{},finish_reason:'stop'}]
  res.end('data: '+JSON.stringify(data)+'\n\ndata: [DONE]\n\n')
})
await new Promise(r=>s.listen(0,'127.0.0.1',r))
const url='http://127.0.0.1:'+s.address().port+'/v1'
writeFileSync(cwd+'/opencode.json', JSON.stringify({enabled_providers:['localtest'],autoupdate:false,share:'disabled',model:'localtest/entry',small_model:'localtest/fast',provider:{localtest:{npm:'@ai-sdk/openai-compatible',name:'offline',options:{baseURL:url,apiKey:'fixture'},models:{entry:{name:'entry'},fast:{name:'fast'},deep:{name:'deep'}}}}}))
let src=readFileSync('artifacts/community/opencode/index.js','utf8')
const stub=`const fetch=async(url,opts)=>{if(url!=="https://tokenrhythm.studio/v1/decision")throw Error("BAD_URL");return Response.json({model:"NeoHorse-Jev-4B",answers:{route:{choice:"c2",probabilities:{c0:0,c2:1}}}})};\n`
writeFileSync(cwd+'/.opencode/plugins/jev-router.js',stub+src)
const env={HOME:home,XDG_CONFIG_HOME:home+'/config',XDG_CACHE_HOME:home+'/cache',XDG_DATA_HOME:home+'/data',PATH:process.env.PATH,
npm_config_registry:'http://127.0.0.1:1',BUN_CONFIG_REGISTRY:'http://127.0.0.1:1',OPENCODE_DISABLE_MODELS_FETCH:'1',OPENCODE_DISABLE_AUTOUPDATE:'1',OPENCODE_DISABLE_DEFAULT_PLUGINS:'1',OPENCODE_DISABLE_LSP_DOWNLOAD:'1',
JEV_ENABLED:'1',JEV_ENTRY_MODEL:'entry',JEV_PROVIDER:'localtest',JEV_C0:'fast',JEV_C2:'deep',JEV_DEFAULT_TIER:'c0',TOKENRHYTHM_API_KEY:'fixture'}
const child=spawn('opencode',['run','--print-logs','--format','json','--title','offline','-m','localtest/entry','test route'],{cwd,env,killSignal:'SIGKILL',stdio:['ignore','pipe','pipe'],timeout:60000})
let out=''
for (const stream of [child.stdout,child.stderr]) stream.on('data',x=>out+=x.toString())
await new Promise(r=>child.on('close',r))
s.close()
if (child.exitCode!==0) throw Error(out.slice(-450))
console.log('OpenCode downstream model IDs',seen)
assert(seen.includes('deep')&&!seen.includes('entry'))
