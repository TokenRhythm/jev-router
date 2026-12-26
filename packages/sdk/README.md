# @tokenrhythm/jev-router

TypeScript SDK for the [TokenRhythm](https://tokenrhythm.studio/models) native decision protocol. Node.js 22.18+. No runtime dependencies.

Build the [repository](https://github.com/TokenRhythm/jev-router) with `npm ci --ignore-scripts && npm run pack`, then install the generated SDK tarball in your application with `npm install /path/to/tokenrhythm-jev-router-0.1.0.tgz`.

```ts
import { JevRouter } from '@tokenrhythm/jev-router'

const router = new JevRouter({
  apiKey: process.env.TOKENRHYTHM_API_KEY!,
  timeoutMs: 2000,
})

const result = await router.route({
  session: 'demo-session',
  turn: 'message-1',
  task: 'Investigate a race in an idempotent checkout flow',
  defaultTier: 'c0',
  candidates: [
    { tier: 'c0', model: 'fast', tools: true },
    { tier: 'c2', model: 'reasoning', tools: true },
  ],
  needsTools: true,
})
console.log(result.status, result.model, result.reason)
```

This sends a real decision request when multiple eligible models exist. No generation request is made by the SDK. Pass an `AbortSignal` via `signal`. Never reuse session and turn IDs across users or branches. Create one router per credential and trusted model policy. Pass `continuation: true` for follow-up steps to prevent a new classification after a cache miss.

- `selected` means the service selected an allowed tier. `skipped` means ambiguity was absent or the task was empty. `fallback` carries the service or transport reason and a previously authorized target.
- Use `minContext` with known `contextWindow` sizes to filter candidates. Exclude untrusted models before calling. Set `tools: false` on any model without tool support.
- No eligible candidate, revoked target, missing continuation state, or unsafe fallback raises a `JevError`. Cancellations propagate. There is no automatic HTTP retry.
- `resume()` clears the local failure pause. It never resets a prior turn. Recreate the router when changing credentials.
- For a one-off native decision call `decide({apiKey}, {task, tiers:['c0','c2']})`. It returns `choice`, `probabilities` and optional `traceId`. Probabilities are not a guarantee of correctness.
- `jev-doctor` prints environment presence only. `jev-doctor --probe` makes one real decision. Promotional balance and access are separate. Fees follow platform terms.

Current task excerpts go to the [official API](https://tokenrhythm.studio). Never pass secrets or whole message histories. See the repository security notes. Apache-2.0.
