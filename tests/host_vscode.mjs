import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'
const commands={},data=new Map(),out={}
let provider
const vscode={
  EventEmitter:class { fire(){} },
  commands:{registerCommand:(k,v)=>commands[k]=v},
  lm:{registerMcpServerDefinitionProvider:(id,p)=>{assert.equal(id,'tokenrhythm.jev');provider=p}},
  McpStdioServerDefinition:class {constructor(label,command,args,env){Object.assign(this,{label,command,args,env})}},
  window:{showInputBox:async options=>{assert(options.password);return 'fixture'},showInformationMessage(){}},
  workspace:{isTrusted:true},
}
const source=readFileSync('integrations/vscode/extension.cjs','utf8')
runInNewContext(source,{exports:out,process:{execPath:process.execPath},require:k=>{assert.equal(k,'vscode');return vscode}})
out.activate({subscriptions:[],secrets:{get:k=>data.get(k),store:(k,v)=>data.set(k,v),delete:k=>data.delete(k)},asAbsolutePath:f=>'/trusted/'+f})
assert.equal((await provider.provideMcpServerDefinitions()).length,0)
await commands['jevRouter.configure']()
const [def]=await provider.provideMcpServerDefinitions()
assert(!JSON.stringify(def).includes('fixture'))
assert.equal((await provider.resolveMcpServerDefinition(def)).env.TOKENRHYTHM_API_KEY,'fixture')
vscode.workspace.isTrusted=false
assert.equal(await provider.resolveMcpServerDefinition(def),undefined)
await commands['jevRouter.remove']()
assert.equal(data.size,0)
console.log('PASS VS Code simulated provider, credential lifecycle and trust')
