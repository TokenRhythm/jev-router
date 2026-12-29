import {build} from 'esbuild'
import {copyFile, mkdir, chmod, writeFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'

const version = '0.2.0'
const root = 'artifacts/community/'
const repository = 'https://github.com/TokenRhythm/jev-router'
const common = {version, author:'TokenRhythm', license:'Apache-2.0', repository, engines:{node:'>=22.18.0'}}
const json = (file,data)=>writeFile(file,JSON.stringify(data,null,2)+'\n')
const bundles = {
  pi: {keywords:['pi-package'],pi:{extensions:['./index.js']}},
  openclaw: {openclaw:{extensions:['./index.js'],compat:{pluginApi:'>=2026.12.21'},build:{openclawVersion:'2026.12.21'}}},
  mcp: {bin:{'jev-mcp':'index.js'},keywords:['mcp','model-context-protocol']},
  langchain: {peerDependencies:{langchain:'>=1.6.14 <2'}},
  opencode: {keywords:['opencode-plugin']},
  nodered: {version:'0.2.1',description:'Route a Node-RED text message by model tier using the paid TokenRhythm JEV API',
    keywords:['node-red','jev','model-routing'],homepage:repository+'#readme',
    'node-red':{nodes:{'jev-tier':'index.js'}}},
}
async function bundle(file,outfile,format='esm',cli=false) {
  await build({entryPoints:['community/'+file],outfile,bundle:true,format,platform:'node',target:'node22',
    external:['langchain'],banner:cli?{js:'#!/usr/bin/env node'}:{}})
  if (cli) await chmod(outfile,0o755)
}
for(const [id,fields] of Object.entries(bundles)) {
  const dir=root+id+'/'
  await mkdir(dir,{recursive:true})
  const cjs=id==='nodered'
  const name='@tokenrhythm/'+id+'-jev-router'
  const files=['index.js','README.md','LICENSE']
  await bundle(id==='mcp'?'stdio.mjs':cjs?'nodered.cjs':id+'.mjs',dir+'index.js',cjs?'cjs':'esm',id==='mcp')
  if(id==='openclaw') {
    await copyFile('community/openclaw.plugin.json',dir+'openclaw.plugin.json')
    files.push('openclaw.plugin.json')
  }
  if(cjs) {
    await copyFile('community/nodered.html',dir+'index.html')
    files.push('index.html')
  }
  await json(dir+'package.json',{...common,name,description:'TokenRhythm JEV model routing for '+id,type:cjs?'commonjs':'module',main:'./index.js',files,...fields})
  await copyFile('LICENSE',dir+'LICENSE')
  await copyFile(cjs?'community/nodered.md':'community/README.md',dir+'README.md')
  execFileSync('npm',['pack','--ignore-scripts','--silent','--pack-destination',resolve('artifacts')],{cwd:dir,stdio:'inherit'})
}
const skill='skills/jev-router/'
await bundle('skill.mjs',skill+'scripts/route.cjs','cjs')
const plugin='plugins/jev-router/'
await mkdir(plugin+skill+'scripts',{recursive:true})
for(const file of ['SKILL.md','scripts/route.cjs']) await copyFile(skill+file,plugin+skill+file)
await copyFile('LICENSE',plugin+'LICENSE')
for (const host of ['gemini','qwen']) {
  const dir=root+host+'/'
  await mkdir(dir,{recursive:true})
  for (const file of ['index.js','LICENSE','README.md']) await copyFile(root+'mcp/'+file,dir+(file==='index.js'?'server.mjs':file))
  await json(dir+host+'-extension.json',{name:'jev-router',version,mcpServers:{'jev-router':{
    command:'node',args:['${extensionPath}/server.mjs']}}})
  execFileSync('tar',['czf',resolve('artifacts/jev-router-'+host+'-'+version+'.tar.gz'),host+'-extension.json','server.mjs','LICENSE','README.md'],{cwd:dir})
}

await copyFile(root+'mcp/index.js','community/server.mjs')
