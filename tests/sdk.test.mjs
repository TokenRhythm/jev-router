import { test } from 'node:test'
import assert from 'node:assert/strict'
import { decide, JevRouter, ENDPOINT, MODEL, taskExcerpt } from '@tokenrhythm/jev-router'

const options = { apiKey: 'fixture' }
const input = { session: 's', turn: '1', task: 'translate', defaultTier: 'c0',
  candidates: [{ model: 'A', tier: 'c0' }, { model: 'B', tier: 'c2' }] }
const response = (choice = 'c2', probabilities = { c0: 0.25, c2: 0.75 }) =>
  Response.json({ model: MODEL, answers: { route: { choice, probabilities } } })
const mock = (t, handler) => t.mock.method(globalThis, 'fetch', handler)

test('native protocol, allowlisted tiers, no session or credentials in payload', async t => {
  mock(t, async (url, init) => {
    assert.equal(url, ENDPOINT)
    assert.equal(init.headers.Authorization, 'Bearer fixture')
    assert.equal(init.redirect, 'error')
    const payload = JSON.parse(init.body)
    assert.equal(payload.model, MODEL)
    assert.deepEqual(Object.keys(payload.questions.route.criteria), ['c0', 'c2'])
    assert.doesNotMatch(init.body, /super-secret|fixture|my-session|physical-id/)
    return response()
  })
  const result = await new JevRouter(options).route({ ...input, session: 'my-session',
    task: 'password=super-secret', candidates: [{model:'physical-id',tier:'c0'}, input.candidates[1]] })
  assert.equal(result.model, 'B')
  assert.equal(result.status, 'selected')
})

test('excerpt removes common credential patterns and respects Unicode cap', () => {
  assert.doesNotMatch(taskExcerpt('token: "safety check" Bearer private HTTPS sk_test_example'),
    /safety|private|example/)
  assert.equal(Array.from(taskExcerpt('🧠'.repeat(2000))).length, 1600)
})

test('one decision for concurrent uses and retries, new turn/session reclassifies', async t => {
  const f = mock(t, async () => response())
  const router = new JevRouter(options)
  const results = await Promise.all(Array.from({length: 10}, () => router.route(input)))
  results[0].model = 'tamper'
  assert.equal((await router.route({...input, continuation: true})).model, 'B')
  await router.route({...input, session:'other'})
  await router.route({...input, turn:'2'})
  assert.equal(f.mock.callCount(), 3)
})

test('capabilities, empty input, and missing IDs never cause a billable classification', async t => {
  const f = mock(t, async () => response())
  const r = new JevRouter(options)
  const res = await r.route({...input, needsTools:true, candidates:[{...input.candidates[0], tools:false}, input.candidates[1]]})
  assert.equal(res.model,'B')
  assert.equal(res.status,'skipped')
  assert.equal((await r.route({...input,turn:'2',task:' '})).reason,'EMPTY_TASK')
  await assert.rejects(r.route({...input, minContext: 8192}),{code:'NO_ELIGIBLE_MODEL'})
  await assert.rejects(r.route({...input, turn:''}),{code:'INVALID_CONFIGURATION'})
  await assert.rejects(r.route({...input, turn:'other', continuation:true}),{code:'TURN_STATE_MISSING'})
  await assert.rejects(r.route({...input, candidates:[input.candidates[0]]}),{code:'TARGET_NO_LONGER_ALLOWED'})
  assert.equal(f.mock.callCount(), 0)
})

for (const [status, code] of [[401,'UNAUTHORIZED'],[402,'INSUFFICIENT_BALANCE'],[403,'MODEL_RECHARGE_REQUIRED'],[429,'RATE_LIMITED']]) {
  test('HTTP '+status+' informs caller, falls back, avoids repeated billing and resumes', async t => {
    const f = mock(t, async () => Response.json({code,traceId:'t-demo'}, {status,headers:{'Retry-After':'10'}}))
    const router = new JevRouter(options)
    const first = await router.route(input)
    assert.equal(first.reason,code)
    assert.equal(first.traceId,'t-demo')
    assert.equal(first.status,'fallback')
    assert.equal(first.model,'A')
    await router.route({...input,turn:'2'})
    assert.equal(f.mock.callCount(),1)
    router.resume()
    await router.route({...input,turn:'3'})
    assert.equal(f.mock.callCount(),2)
  })
}
test('no fallback to an ineligible target', async t => {
  mock(t, async () => response('c3'))
  const router = new JevRouter(options)
  await assert.rejects(router.route({...input,needsTools:true,candidates:[
    {...input.candidates[0],tools:false}, input.candidates[1],{model:'third',tier:'c1'},
  ]}),{code:'NO_SAFE_FALLBACK'})
})
test('reject malformed, missing, and foreign options without replaying', async t => {
  const outputs=[response('c3'), response('c0',{c0:1}), response('c0',{c0:-1,c2:2}), new Response('<html>')]
  const f = mock(t,async()=>outputs.shift())
  for(let i=0;i<4;i++) await assert.rejects(decide(options,{task:'x',tiers:['c0','c2']}),{code:'INVALID_RESPONSE'})
  assert.equal(f.mock.callCount(),4)
})
test('cancellation propagates, deadline falls back, neither automatically retries', async t => {
  const f = mock(t, async (_, {signal}) => new Promise((_, reject) => {
    const timer = setTimeout(()=>reject(Error('missing timeout')),1000)
    signal.addEventListener('abort',()=>{clearTimeout(timer);reject(signal.reason)}, {once:true})
  }))
  const router = new JevRouter({...options,timeoutMs:25})
  const ac = new AbortController()
  const pending = router.route({...input,signal:ac.signal})
  ac.abort()
  await assert.rejects(pending,{name:'AbortError'})
  const timeout = {...input,turn:'2'}
  assert.equal((await router.route(timeout)).reason,'TIMEOUT')
  await router.route(timeout)
  assert.equal(f.mock.callCount(),2)
})
