import {mkdtemp,copyFile} from 'node:fs/promises'
import {execFileSync} from 'node:child_process'
import {resolve} from 'node:path'
const cwd=await mkdtemp('artifacts/vsix-')
for(const file of ['extension.cjs','package.json','README.md']) await copyFile('integrations/vscode/'+file,cwd+'/'+file)
for(const file of ['logo.png','server.mjs']) await copyFile('community/'+file,cwd+'/'+file)
await copyFile('LICENSE',cwd+'/LICENSE')
execFileSync('vsce',['package','--no-dependencies','-o',resolve('artifacts/jev-router-0.2.0.vsix')],{cwd,stdio:'inherit'})
