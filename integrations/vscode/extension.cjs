const vscode = require('vscode')
const secret = 'tokenrhythm.jev.apiKey'

exports.activate = context => {
  const changed = new vscode.EventEmitter()
  context.subscriptions.push(changed)
  context.subscriptions.push(vscode.commands.registerCommand('jevRouter.configure', async () => {
    const key = await vscode.window.showInputBox({
      title: 'JEV Router — configure a paid TokenRhythm API key',
      prompt: 'Each tool call shares a task excerpt with TokenRhythm. Use a dedicated key.',
      password: true, ignoreFocusOut: true, validateInput: s => /^\S+$/.test(s) ? undefined : 'Enter a key without whitespace.',
    })
    if (!key) return
    await context.secrets.store(secret,key)
    changed.fire()
  }))
  context.subscriptions.push(vscode.commands.registerCommand('jevRouter.remove', async () => {
    await context.secrets.delete(secret)
    changed.fire()
    await vscode.window.showInformationMessage('Key removed. Stop any running JEV MCP server and revoke its key at TokenRhythm.')
  }))
  context.subscriptions.push(vscode.lm.registerMcpServerDefinitionProvider('tokenrhythm.jev',{
    onDidChangeMcpServerDefinitions:changed.event,
    async provideMcpServerDefinitions() {
      if (!vscode.workspace.isTrusted || !await context.secrets.get(secret)) return []
      return [new vscode.McpStdioServerDefinition('JEV Router',process.execPath,
        [context.asAbsolutePath('server.mjs')],{ELECTRON_RUN_AS_NODE:'1'},'0.2.0')]
    },
    async resolveMcpServerDefinition(definition) {
      if (!vscode.workspace.isTrusted) return
      const key = await context.secrets.get(secret)
      if (!key) return
      definition.env.TOKENRHYTHM_API_KEY=key
      return definition
    },
  }))
}
