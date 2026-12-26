#!/usr/bin/env node
import { decide, JevError } from './client.js'

const env = process.env
const key = env.TOKENRHYTHM_API_KEY?.trim()
const args = process.argv.slice(2)
const configured = ['c0','c1','c2','c3'].filter(t => env['JEV_' + t.toUpperCase()]?.trim())
if (args.length > 1 || (args.length && args[0] !== '--probe')) {
  console.error('Usage: jev-doctor [--probe]')
  process.exitCode = 2
} else {
  console.log('JEV Router · TokenRhythm')
  console.log('API key:', key ? 'configured' : 'missing')
  console.log('DSH environment:', env.JEV_ENABLED === '1' ? 'enabled' : 'disabled',
    '· provider:', env.JEV_PROVIDER ? 'configured' : 'missing',
    '· tiers:', configured.join(', ') || 'none',
    '· fallback:', configured.includes(env.JEV_DEFAULT_TIER ?? '') ? 'configured' : 'missing')
  if (!key) {
    console.error('Register at https://tokenrhythm.studio/register and set TOKENRHYTHM_API_KEY.')
    process.exitCode = 1
  } else if (args[0] !== '--probe') {
    console.log('Local check only. Use --probe for one real, potentially billable JEV decision.')
  } else {
    try {
      const start = performance.now()
      const result = await decide({ apiKey: key, timeoutMs: 8000 },
        { task:'Translate Monday into Chinese.', tiers:['c0','c2'] })
      console.log('JEV OK',result.choice,Math.round(performance.now()-start)+' ms',result.traceId ?? '')
    } catch (error) {
      const e = error instanceof JevError ? error : new JevError('UNEXPECTED')
      console.error('JEV failed',e.status ?? '-',e.code,e.traceId ?? '')
      if (e.code === 'MODEL_RECHARGE_REQUIRED')
        console.error('平台要求账号有充值资格，仅有赠金无法使用。A gift balance alone does not grant JEV access.')
      else if (e.status === 403) console.error('Check JEV model access and key scope.')
      else if (e.status === 401) console.error('Check TOKENRHYTHM_API_KEY.')
      else if (e.status === 402) console.error('Check your account balance.')
      process.exitCode = 1
    }
  }
}
