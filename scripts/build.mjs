import { build } from 'esbuild'
import { mkdir, copyFile, chmod } from 'node:fs/promises'
await mkdir('artifacts', { recursive: true })
for (const dir of ['packages/sdk', 'adapters/dsh']) await copyFile('LICENSE', dir + '/LICENSE')
// Embed the SDK so the DSH tarball works before the public npm release.
await build({
  entryPoints: ['adapters/dsh/src/index.ts'], outfile: 'adapters/dsh/dist/index.js',
  bundle: true, format: 'esm', platform: 'node', target: 'node22',
  external: ['@deepseek-ai/*'],
})
await build({
  entryPoints: ['packages/sdk/src/doctor.ts'], outfile: 'adapters/dsh/dist/doctor.js',
  bundle: true, format: 'esm', platform: 'node', target: 'node22',
})
for (const dir of ['packages/sdk','adapters/dsh']) await chmod(dir + '/dist/doctor.js', 0o755)
