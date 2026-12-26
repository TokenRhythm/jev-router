// Run from a test project with @modelcontextprotocol/sdk and langchain installed.
import assert from 'node:assert/strict'
import { Client } from '@modelcontextprotocol/sdk/client/index.js'
import { StdioClientTransport } from '@modelcontextprotocol/sdk/client/stdio.js'
import { HumanMessage } from '@langchain/core/messages'
import { jevRouter } from '@tokenrhythm/langchain-jev-router'
import { resolve } from 'node:path'
await import(resolve('tests/fixture.cjs'))
process.env.TOKENRHYTHM_API_KEY='fixture'
const router = jevRouter({c0:{id:'fast'},c2:{id:'deep'}})
const state=await router.beforeAgent({messages:[new HumanMessage('debug')]},{})
assert.equal(state.modelRoute.choice,'c2')
assert.equal(await router.wrapModelCall({state},async req=>req.model.id),'deep')
console.log('PASS LangChain JS')
for (const server of ['mcp/index.js','qwen/server.mjs','gemini/server.mjs']){
  const client = new Client({name:'test-client',version:'1.0.0'})
  const transport = new StdioClientTransport({command:process.execPath,args:['--require',resolve('tests/fixture.cjs'),resolve('artifacts/community',server)],env:{TOKENRHYTHM_API_KEY:'fixture'}})
  await client.connect(transport)
  try {
    const {tools}=await client.listTools()
    assert.deepEqual(tools.map(t=>t.name),['route_model'])
    const res=await client.callTool({name:'route_model',arguments:{task:'debug',tiers:['c0','c2']}})
    assert.equal(res.structuredContent.tier,'c2')
    console.log('PASS MCP client',server)
  } finally {await client.close()}
}
