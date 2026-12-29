# Install JEV Router

Browse the [npm packages](./releases/DOWNLOADS.md#npm-packages), [Python package on PyPI](./python/README.md) or GitHub distributions below. Install only one copy of a plugin in each profile.

[Download the community preview](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) · [Host configuration](./community/README.md) · [DSH 0.1.0](./adapters/dsh/README.md)
[Workflow components and VS Code](./integrations/README.md) · [MCP Registry](https://registry.modelcontextprotocol.io/v0/servers/io.github.TokenRhythm%2Fjev-router/versions/0.2.0)


The default license is Apache-2.0. Only the [standalone n8n package](./integrations/n8n/LICENSE) uses MIT starting with 0.3.1. JEV runs on TokenRhythm's paid API. [Register](https://tokenrhythm.studio/register), check [model access and price](https://tokenrhythm.studio/models) and supply a dedicated TOKENRHYTHM_API_KEY via a trusted secret store. Promotional credit alone may not grant access. Physical inference is billed separately. Omit secrets and sensitive data. An excerpt of up to 1,600 characters, tier criteria and a tools flag are sent to TokenRhythm. No local JEV weights or bundled credentials.

## GitHub plugin catalogs

Use Node.js 22.18+ with the key available to the skill process. These skills recommend a tier only. Ask the skill to recommend a tier for a task you explicitly consent to share. A model switch remains your decision.

```sh
# Claude Code
claude plugin marketplace add TokenRhythm/jev-router
claude plugin install jev-router@tokenrhythm

# Codex
codex plugin marketplace add TokenRhythm/jev-router
codex plugin add jev-router@tokenrhythm

# GitHub Copilot
copilot plugin marketplace add TokenRhythm/jev-router
copilot plugin install jev-router@tokenrhythm

# Compatible Agent Skills hosts
npx skills add TokenRhythm/jev-router --skill jev-router

# Cursor skill
npx skills add TokenRhythm/jev-router --skill jev-router -a cursor
```

## MCP, Cline, Gemini CLI and Qwen Code

Clone the repository and check out `community-v0.2.0`. Configure an MCP server with stdio command `node` and a single argument pointing to the absolute path of `community/server.mjs`. No npm dependencies, build, HTTP listener or API key in the config file. Pass the key from the host's secure environment. If the host filters environment variables, explicitly allow the variable or use a local secret-manager launcher. Never put a key in a chat or commit it.

For Cline add this entry under MCP servers, replacing the path with your own. Start the server, check that route_model appears, then authorize one call for a non-sensitive sample task.

```json
{"mcpServers":{"jev-router":{"command":"node","args":["/absolute/path/to/jev-router/community/server.mjs"],"disabled":false,"autoApprove":[]}}}
```

For Gemini CLI or Qwen Code use the matching extension archive and the [link instructions](./community/README.md). The server offers one tool, route_model. Example arguments are `{"task":"Translate Monday","tiers":["c0","c2"]}`. The response contains a tier and probabilities. On access or billing errors, stop and check the account. To uninstall, remove the MCP entry or unlink the extension and revoke the dedicated key.

## Model routing and workflows

See [connector setup and paid call boundaries](./integrations/connectors/README.md) for n8n, Activepieces, Zapier, AstrBot, SillyTavern, Cherry Studio, Make and TRAE Lite. Editor templates require manual field mapping and in-host testing. The GitHub preview has no marketplace approval attached.

| Host | Integration | Setup |
| --- | --- | --- |
| DSH | Selectable virtual model | [DSH](./adapters/dsh/README.md) |
| Pi | Selectable virtual model | [Pi archive](./community/README.md) |
| OpenClaw | Opt-in model resolution hook | [ClawHub](https://clawhub.ai/tokenrhythm/plugins/openclaw-jev-router) · [npm 0.2.0](https://www.npmjs.com/package/@tokenrhythm/openclaw-jev-router/v/0.2.0) · [Hook configuration](./community/README.md) |
| OpenCode | Opt-in text message hook | [Entry model](./community/README.md) |
| Dify | Tool and IF/ELSE branch | [Dify](./adapters/dify/README.md) |
| Hermes | Native, profile-scoped decision tool | [Hermes](./adapters/hermes/README.md) |
| n8n | Self-hosted classification and Switch | [npm 0.3.1](https://www.npmjs.com/package/n8n-nodes-tokenrhythm-jev/v/0.3.1) · [Setup and credentials](./integrations/n8n/README.md) · [Inactive example](./integrations/n8n/examples/jev-manual.json) |
| Node-RED | Tier and Switch node | [Flow Library](https://flows.nodered.org/node/@tokenrhythm/nodered-jev-router) · [Setup](./community/nodered.md) |
| LangChain | Model router middleware | [Python](./python/README.md) · [JavaScript](./community/README.md) |
| Langflow | Model tier and conditional routing | [Extension setup](./integrations/langflow/README.md) · [0.2.1 downloads](https://github.com/TokenRhythm/jev-router/releases/tag/langflow-v0.2.1) |
| LLM CLI | Text-only virtual model | [LLM CLI](./python/README.md) |

### OpenClaw from ClawHub

Run `openclaw plugins install '@tokenrhythm/openclaw-jev-router@0.2.0'`. Review the conversation access request before approving it. The configuration key is `tokenrhythm-jev-router`. Only enable routing for tasks you can share with TokenRhythm. See the [hook settings and billing notes](./community/README.md).

## Reproduce validation

For n8n 0.3.1, build the SDK from the root and run `npm ci --ignore-scripts`, `npm run build`, `npm test` and `npm run scan` in `integrations/n8n`. Run `node --test tests/host_n8n.mjs` from the root to compare the request and all four result tiers with the SDK. The connector preview builder keeps the original 0.3.0 adapter for regression tests.

Run `npm ci --ignore-scripts` followed by `npm test`. This builds the Node bundles, runs offline tests, and refreshes generated skill and MCP scripts. For Python use a clean Python 3.12 environment with `pip install build "langchain==1.7.1" "llm==0.38" "dify_plugin==0.11.2"`. Run `python -m build --wheel --outdir artifacts python`, install the wheel and run `python tests/host_python.py`.

Run `python scripts/package-dify.py /path/to/dify` with the Dify plugin CLI and execute `python ../../../tests/host_dify.py` from artifacts/community/dify. Run `python scripts/sync-hosts.py` and `hermes plugins validate adapters/hermes --require-sdk --install-deps` for Hermes. For tests/host_js.mjs install the LangChain JS tarball, langchain, @langchain/core and @modelcontextprotocol/sdk in a separate test project. Copy that test there and execute it from the repository root.

The preview includes host-specific tests and simulations. Actual availability and model dispatch depend on host versions, credentials and settings. GitHub distribution does not imply approval by external marketplaces.
