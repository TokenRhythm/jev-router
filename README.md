# JEV Router

[Signed downloads by host](./releases/DOWNLOADS.md) · [Installation](./INSTALL.md) · [MCP setup](./INSTALL.md#mcp-cline-gemini-cli-and-qwen-code)

[Connector previews](./integrations/connectors/README.md) cover n8n, Activepieces, Zapier, AstrBot, SillyTavern and Cherry Studio. Make and TRAE Lite have editor templates. Review each host's requirements and test in a private workspace before enabling a paid workflow.

**Choose a model per user turn with TokenRhythm NeoHorse-Jev-4B.** Your harness keeps its existing generation provider, tools and credentials. The router sends a short task excerpt to the [TokenRhythm API](https://tokenrhythm.studio/models) and maps the returned tier to a physical model you authorize.

[中文使用说明](./README.zh-CN.md) · [DSH configuration](./adapters/dsh/README.md) · [TypeScript SDK](./packages/sdk/README.md) · [Data and security](./SECURITY.md)

| Package | What it does |
| --- | --- |
| `@tokenrhythm/jev-router` | Node.js SDK with task filtering, turn deduplication, strict choice validation and failure handling |
| `@tokenrhythm/dsh-jev-router` | DeepSeek Harness bundle adding the `jev-router/auto` virtual model. Tested with DSH 0.3.0-rc.4 |

### Install from npm

See [all npm packages and exact versions](./releases/DOWNLOADS.md#npm-packages). For DSH, choose one installation method per profile. The npm plugin includes the routing SDK.

```sh
dsh plugin --profile headless add @tokenrhythm/dsh-jev-router@0.1.0
```

For a standalone Node.js project, run `npm install @tokenrhythm/jev-router@0.1.0`.

### DSH Git installation

The repository root provides the DSH 0.1.0 Git bundle, with the same runtime as the [DSH archive](https://github.com/TokenRhythm/jev-router/releases/tag/v0.1.0). Install a single copy per profile. Use the Node.js versions supported by DSH 0.3.0-rc.4 (24.22.3 or newer on the 24.x line, or at least 26.13.1).

```sh
dsh plugin --profile headless add github:TokenRhythm/jev-router
```

Use the [headless configuration](./adapters/dsh/README.md) and select JEV Auto. In the isolated test, two tasks selected c0 and c2 respectively. Only the current task excerpt is sent to the paid decision endpoint. Your configured provider handles generation. Category: model routing.

本项目授权 [DSH Plugin](https://dsh-plugin.org/) 收录本仓库，并在该站展示插件信息。

### Build and test

Use Node.js 22.18+ and npm. Tests are offline and do not use your credentials.

```sh
git clone https://github.com/TokenRhythm/jev-router.git
cd jev-router
npm ci --ignore-scripts
npm test
npm run pack
```

Install the DSH archive in the desired profile. Replace `tui` with your own profile. The SDK is embedded in the bundle.

```sh
dsh plugin --profile tui add "$PWD/artifacts/tokenrhythm-dsh-jev-router-0.1.0.tgz"
```

[Register](https://tokenrhythm.studio/register) or use an existing TokenRhythm account. Set `TOKENRHYTHM_API_KEY` with your secret manager. Verify JEV access **before** using auto mode. The service may require a prior recharge even if your account has promotional credit. Decisions and generation are separately billable.

```sh
# Use IDs from one configured physical DSH provider.
export JEV_PROVIDER='your-provider'
export JEV_C0='your-fast-model'
export JEV_C2='your-reasoning-model'
export JEV_DEFAULT_TIER='c0'
# Opt in to sending task excerpts to the TokenRhythm API.
export JEV_ENABLED=1
node packages/sdk/dist/doctor.js
dsh --profile tui
```

Select **JEV Auto** in the model picker. Switch back to a physical model to bypass routing. The doctor checks environment presence locally. Add `--probe` for one real, potentially billable test. No network call is made by the doctor without this flag.

### Behavior

1. Use the latest durable user message in the active session. Exclude tools, system messages and background requests from classification.
2. Send one choice question to `https://tokenrhythm.studio/v1/decision` for the available tiers. The SDK checks that the response points to a configured candidate.
3. Pin the target for tool continuations and retries. If JEV fails, use only the authorized fallback. A 401, 402 or 403 pauses further classification until the router is resumed or reloaded. The fallback can itself incur generation costs.
4. Forward the original conversation to the selected physical adapter. Preserve the native stream and separate model-specific replay state.

The initial DSH release supports text and tools with one physical provider. Use compatible models with the capabilities you need. Image sessions, federation between providers and automatic discovery of third-party credentials are outside this release. The SDK retains up to 512 turn records per instance in memory. No cross-process exactly-once guarantee is provided.

### Contributing

Add new hosts behind the shared SDK and test selection, continuation, errors, cancellation, and an actual clean install. Keep provider credentials and test records out of pull requests.

The repository uses [Apache-2.0](./LICENSE). Only the standalone [n8n node](./integrations/n8n) uses [MIT](./integrations/n8n/LICENSE) from version 0.3.1. The published 0.3.0 preview retains its original license.
