import { createInterface } from 'node:readline'
import { classify, safeError, tiers } from './shared.mjs'

const versions = ['2025-11-25','2025-06-18','2025-03-26','2024-11-05']
const controllers = new Map()
const tool = {
  name:'route_model', title:'Recommend a model tier',
  description:'Send a task excerpt to the paid TokenRhythm JEV API and return a tier. No generation or host model changes.',
  inputSchema:{type:'object',properties:{
    task:{type:'string',minLength:1,maxLength:8192,description:'The task without credentials, system messages or history.'},
    tiers:{type:'array',items:{type:'string',enum:tiers},minItems:2,maxItems:4,uniqueItems:true},
  }, required:['task'],additionalProperties:false},
  annotations:{readOnlyHint:true,destructiveHint:false,idempotentHint:false,openWorldHint:true},
}
function output(value) { process.stdout.write(JSON.stringify(value)+'\n') }
async function handle(line) {
  let rpc
  try {rpc = JSON.parse(line)} catch { return output({jsonrpc:'2.0',id:null,error:{code:-32700,message:'Parse error'}}) }
  const id = rpc?.id ?? null
  const send = result => output({jsonrpc:'2.0',id,result})
  const fail = (code,message) => output({jsonrpc:'2.0',id,error:{code,message}})
  if (rpc?.jsonrpc !== '2.0' || typeof rpc?.method !== 'string') return fail(-32600,'Invalid request')
  const {method,params:p} = rpc
  if (method === 'notifications/cancelled') return controllers.get(p?.requestId)?.abort()
  if (id === null) return
  if (method === 'initialize') return send({
    protocolVersion:versions.includes(p?.protocolVersion)?p.protocolVersion:versions[0],
    capabilities:{tools:{listChanged:false}},serverInfo:{name:'tokenrhythm-jev-router',version:'0.2.0'},
  })
  if (method === 'ping') return send({})
  if (method === 'tools/list') return send({tools:[tool]})
  if (method !== 'tools/call') return fail(-32601,'Method not found')
  const args = p?.arguments
  if (p?.name !== tool.name || typeof args?.task !== 'string' || !args.task.trim() ||
      args.task.length>8192 || Object.keys(args).some(k=>!['task','tiers'].includes(k)) ||
      controllers.has(id)) return fail(-32602,'Invalid tool parameters')
  const ac = new AbortController()
  controllers.set(id,ac)
  try {
    const result = await classify(args.task,args.tiers,{signal:ac.signal})
    if (!ac.signal.aborted) send({content:[{type:'text',text:JSON.stringify(result)}],structuredContent:result})
  } catch (err) {
    if (!ac.signal.aborted) send({isError:true,content:[{type:'text',text:safeError(err)}]})
  } finally { controllers.delete(id) }
}
const input=createInterface({input:process.stdin,crlfDelay:Infinity})
input.on('line',line=>{if(line.trim())void handle(line)})
process.stdout.on('error',()=>process.exit(1))
