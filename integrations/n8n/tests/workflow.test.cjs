const { test, after, mock } = require('node:test');
const { mkdtempSync, rmSync } = require('node:fs');
const { tmpdir } = require('node:os');
const { join } = require('node:path');

// Keep n8n's generated test settings isolated from the developer's instance.
const testHome = mkdtempSync(join(tmpdir(), 'jev-node-'));
process.env.N8N_USER_FOLDER = testHome;
after(() => rmSync(testHome, { recursive: true, force: true }));

mock.method(require('node:net').Socket.prototype, 'connect', () => {
  throw Error('Network blocked');
});
const { WorkflowExecute } = require('n8n-core');
const { Workflow, Expression } = require('n8n-workflow');
const assert = require('node:assert/strict');
const { Jev } = require('../dist/nodes/Jev/Jev.node.js');
const { JevApi } = require('../dist/credentials/JevApi.credentials.js');
Expression.registerLegacyEvaluator(require('@n8n/tournament').Tournament);
const sample = require('../examples/jev-manual.json');
assert.equal(sample.active, false);
assert.equal(sample.nodes[1].retryOnFail, false);
assert(!sample.nodes.some((n) => n.credentials));
assert(new JevApi().properties[0].typeOptions.password);
global.fetch = () => {
  throw Error('Network blocked');
};

async function run(label, opts = {}) {
  const {
    items = [{}],
    status = 200,
    tiers = ['c0'],
    fault = '',
    abort = false,
    missing = false,
  } = opts;
  const route = new Jev();
  const calls = [];
  const credential = new JevApi();
  const nodeRequestGuard = async (options) => {
    assert.equal(options.method, 'POST');
    assert.equal(options.json, true);
    assert.equal(options.ignoreHttpStatusErrors, true);
    assert.equal(options.returnFullResponse, true);
    assert.deepEqual(Object.keys(options.body).sort(), ['model', 'questions', 'state']);
    assert.equal(options.body.model, 'NeoHorse-Jev-4B');
    assert.deepEqual(Object.keys(options.body.questions.route.criteria), ['c0', 'c1', 'c2', 'c3']);
    assert.deepEqual(options.body.state.context, { requires_tools: false });
    const { url, headers, body, disableFollowRedirect, timeout } = options;
    assert.equal(url, 'https://tokenrhythm.studio/v1/decision');
    assert.equal(headers.Authorization, 'Bearer local-fixture');
    assert.equal(disableFollowRedirect, true);
    assert.equal(timeout, 5000);
    assert(!JSON.stringify(body).includes('local-fixture'));
    assert(!JSON.stringify(body).includes('raw-sensitive'));
    const i = calls.length;
    calls.push(body.state.current_request);
    const choice = tiers[i] || tiers[0];
    const probabilities = Object.fromEntries(
      ['c0', 'c1', 'c2', 'c3'].map((k) => [k, +(k === choice)]),
    );
    if (fault === 'network') throw Error('private upstream');
    if (fault === 'empty') return { statusCode: 200, body: null };
    if (fault === 'extra') probabilities.extra = 0;
    if (fault === 'string') probabilities.c2 = '0';
    if (fault === 'missing') delete probabilities.c2;
    if (fault === 'bad-probability') probabilities.c2 = 2;
    return {
      statusCode: status,
      body: {
        ...(fault === 'fake-success' ? { error: { message: 'private upstream' } } : {}),
        model: fault === 'bad-model' ? 'other' : 'NeoHorse-Jev-4B',
        answers: { route: { choice, probabilities } },
      },
    };
  };
  const start = {
    description: {
      displayName: 'Start',
      name: 'manualTrigger',
      group: ['trigger'],
      version: 1,
      inputs: [],
      outputs: ['main'],
      properties: [],
    },
    execute: async () => [items.map((json) => ({ json }))],
  };
  const cfg = structuredClone(sample);
  cfg.nodes[1].credentials = { jevApi: { id: 'mock-only', name: 'fixture' } };
  const lookup = (t) =>
    t === cfg.nodes[0].type ? start : t === cfg.nodes[1].type ? route : undefined;
  const workflow = new Workflow({
    ...cfg,
    id: 'example',
    nodeTypes: { getByNameAndVersion: lookup, getByName: lookup, getKnownTypes: () => ({}) },
  });
  const runner = new WorkflowExecute(
    {
      executionId: '1',
      webhookWaitingBaseUrl: 'https://example.invalid/hooks',
      formWaitingBaseUrl: 'https://example.invalid/forms',
      currentNodeExecutionIndex: 0,
      hooks: { runHook: async () => {} },
      nodeRequestGuard,
      credentialsHelper: {
        isCredentialUsableByNode: (type, nodeType) =>
          type === credential.name && credential.supportedNodes.includes(nodeType),
        getDecrypted: async (_data, _cred, type) => {
          assert.equal(type, credential.name);
          return { apiKey: missing ? '' : 'local-fixture' };
        },
        getParentTypes: () => [],
        preAuthentication: async () => undefined,
        authenticate: async (data, type, request) => {
          assert.equal(type, credential.name);
          assert.equal(request.headers.Authorization, undefined);
          return credential.authenticate(data, request);
        },
      },
    },
    'manual',
  );
  const result = await runner.run({ workflow, startNode: cfg.nodes[0] });
  const { runData, error } = result.data.resultData;
  if (abort) {
    assert.equal(calls.length, missing || abort === 'INVALID_TASK' ? 0 : 1);
    assert(error && error.message.includes(abort), error?.message);
    assert(!String(error.message).includes('private upstream'));
  } else {
    if (error) throw Error(error.message);
    assert.equal(calls.length, items.length);
    assert.deepEqual(
      runData.JEV[0].data.main[0].map((i) => [i.json.tier, i.pairedItem.item]),
      items.map((_, i) => [tiers[i], i]),
    );
    if (label === 'sample') assert.equal(calls[0], 'Translate Monday');
    if (label === 'batch') assert.equal(Array.from(calls.at(-1)).length, 1600);
  }
}

test('manual example runs on the existing v1 task-only node schema', () => run('sample'));
test('redacts and truncates mapped text, ignores other fields and preserves paired items', () =>
  run('batch', {
    items: [
      { text: 'brief', notes: 'raw-sensitive' },
      { text: 'password=raw-sensitive' },
      { text: 'dev' },
      { text: '🚀'.repeat(2000) },
    ],
    tiers: ['c0', 'c1', 'c2', 'c3'],
  }));
for (const status of [302, 401, 402, 403, 429, 503])
  test('stops on HTTP ' + status + ' without a retry', () =>
    run('http-' + status, {
      items: [{}, {}],
      status,
      abort: [302, 503].includes(status) ? 'JEV_REQUEST_FAILED' : 'JEV_HTTP_' + status,
    }),
  );
for (const fault of [
  'empty',
  'bad-model',
  'bad-probability',
  'invalid-tier',
  'extra',
  'missing',
  'string',
  'fake-success',
])
  test('rejects HTTP 200 response: ' + fault, () =>
    run(fault, {
      fault,
      tiers: [fault === 'invalid-tier' ? 'c9' : 'c0'],
      abort: 'INVALID_JEV_RESPONSE',
    }),
  );
test('redacts transport errors', () =>
  run('network', { fault: 'network', abort: 'JEV_REQUEST_FAILED' }));
test('missing key sends no requests', () =>
  run('missing-key', { missing: true, abort: 'MISSING_API_KEY' }));
test('blank task sends no requests', () =>
  run('blank', { items: [{ text: '  ' }], abort: 'INVALID_TASK' }));

test('credential check reads the model catalog and disables redirects', async () => {
  const cred = new JevApi();
  const options = await cred.authenticate({ apiKey: ' local-fixture ' }, cred.test.request);
  assert.equal(options.method, 'GET');
  assert.equal(new URL(options.url, options.baseURL).href, 'https://tokenrhythm.studio/v1/models');
  assert.equal(options.disableFollowRedirect, true);
  assert.equal(options.headers.Authorization, 'Bearer local-fixture');
  assert.equal(options.body, undefined);
  assert.equal(options.timeout, 5000);
});

test('credential rejects invalid keys, other hosts, protocol changes and other routes', async () => {
  const cred = new JevApi();
  for (const apiKey of ['', '  ', 'local fixture', 'key\nheader', undefined]) {
    await assert.rejects(cred.authenticate({ apiKey }, cred.test.request), /MISSING_API_KEY/);
  }
  for (const url of [
    'https://example.invalid/v1/models',
    'http://tokenrhythm.studio/v1/models',
    'https://tokenrhythm.studio/v1/decision',
    '//example.invalid/v1/models',
    '/v1/models?key=unexpected',
  ]) {
    await assert.rejects(
      cred.authenticate({ apiKey: 'local-fixture' }, { ...cred.test.request, url }),
      /INVALID_JEV_ENDPOINT/,
    );
  }
});

test('explicit continue-on-fail returns a safe per-item error', async () => {
  const ctx = {
    getCredentials: async () => ({ apiKey: 'local-fixture' }),
    getInputData: () => [{}, {}],
    getNodeParameter: (_, i) => (i ? 'ok' : ' '),
    continueOnFail: () => true,
    helpers: {
      httpRequestWithAuthentication: async () => {
        throw Error('private upstream');
      },
    },
  };
  assert.deepEqual(await new Jev().execute.call(ctx), [
    [
      { json: { error: 'INVALID_TASK' }, pairedItem: { item: 0 } },
      { json: { error: 'JEV_REQUEST_FAILED' }, pairedItem: { item: 1 } },
    ],
  ]);
});

test('cancellation prevents the next request', async () => {
  const signal = AbortSignal.abort();
  let count = 0;
  const ctx = {
    getCredentials: async () => ({ apiKey: 'local-fixture' }),
    getInputData: () => [{}],
    getExecutionCancelSignal: () => signal,
    helpers: {
      httpRequestWithAuthentication: async () => {
        count++;
      },
    },
  };
  await assert.rejects(new Jev().execute.call(ctx), { name: 'AbortError' });
  assert.equal(count, 0);
});
