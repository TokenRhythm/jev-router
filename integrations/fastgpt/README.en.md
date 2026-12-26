# JEV Router for FastGPT

[简体中文](./README.zh-CN.md) · [Source](https://github.com/TokenRhythm/jev-router)

Recommend a tier for a text task with the paid TokenRhythm JEV API. [Register](https://tokenrhythm.studio/register), [check pricing and eligibility](https://tokenrhythm.studio/models) and configure a dedicated API key as the encrypted apiKey field. Keep the key out of prompts and workflow exports.

Connect task to a sanitized text input. Each execution sends a clipped excerpt (up to 1,600 characters) and tier descriptions to https://tokenrhythm.studio/v1/decision with a five-second timeout. Do not send sensitive content. Route the tier output via mutually exclusive branches to physical models. Use c0 for quick tasks, c1 for balanced, c2 for deep and c3 for flagship. The tool itself does not generate an answer. Handle errors separately, and check access on 403 or throttling on 429.

Use Node 22.18+ and pnpm 10.28.2. Run pnpm install --frozen-lockfile, pnpm test, pnpm run build and pnpm run pack in this directory. The standalone client is copied from packages/sdk/src/client.ts in the source repository.
