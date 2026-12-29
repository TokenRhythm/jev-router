// Build the SDK and the standalone n8n package first. No API access required.
import assert from 'node:assert/strict'
import test from 'node:test'
import { criteria, decide, ENDPOINT, MODEL } from '@tokenrhythm/jev-router'
import { decisionBody, decisionResult } from '../integrations/n8n/dist/nodes/Jev/decision.js'

const tiers = Object.keys(criteria)
const tasks = [
  'Translate Monday',
  '  检查这次任务的路由  ',
  'password="fixture text" Bearer demo-only authorization=example',
  '🧠'.repeat(1700),
]
for (const [i, task] of tasks.entries()) {
  test('standalone n8n node matches the SDK wire format for ' + tiers[i], async t => {
    const choice = tiers[i]
    const probabilities = Object.fromEntries(tiers.map(k => [k, Number(k === choice)]))
    const result = { model: MODEL, answers: { route: { choice, probabilities } } }
    const request = t.mock.method(globalThis, 'fetch', async (url, init) => {
      assert.equal(url, ENDPOINT)
      assert.deepEqual(decisionBody(task), JSON.parse(init.body))
      return Response.json(result)
    })
    const sdk = await decide({ apiKey: 'fixture' }, { task, tiers })
    assert.equal(request.mock.callCount(), 1)
    assert.deepEqual(decisionResult(200, result), { tier: sdk.choice, probabilities: sdk.probabilities })
  })
}
