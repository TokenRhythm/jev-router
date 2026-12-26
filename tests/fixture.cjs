const assert = require('node:assert/strict')
globalThis.fetch = async (url,init) => {
  assert.equal(url,'https://tokenrhythm.studio/v1/decision')
  assert.equal(init.headers.Authorization,'Bearer fixture')
  assert.equal(init.redirect,'error')
  const data = JSON.parse(init.body)
  assert(!init.body.includes('confidential'))
  const keys = Object.keys(data.questions.route.criteria)
  const choice = keys.at(-1)
  const probabilities=Object.fromEntries(keys.map(k=>[k,Number(k===choice)]))
  if (data.state.current_request === '403') return Response.json({code:'MODEL_RECHARGE_REQUIRED'},{status:403})
  return Response.json({model:data.model,answers:{route:{choice,probabilities}}})
}
