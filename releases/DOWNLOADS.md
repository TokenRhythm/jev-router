# JEV Router downloads

[Setup and billing](../INSTALL.md) · [Connector setup](../integrations/connectors/README.md) · [Signed statement](https://github.com/TokenRhythm/jev-router/attestations/88419074) · [Verify a download](./README.md)

Download the file for your host and verify it before installation. These GitHub previews use the paid TokenRhythm API. [Register](https://tokenrhythm.studio/register), check [access and rates](https://tokenrhythm.studio/models), and use a dedicated key. Only share non-sensitive tasks. Private import may require a developer account. Editor templates require platform configuration. See the release notes for platform-specific test coverage.

## npm packages

Each version below is public on npm. We checked its registry signature, matched the downloaded tarball to the signed GitHub release, and tested it in an isolated Node.js project using simulated JEV responses. Use your host's plugin manager for extensions. A package can be available on npm while its community listing is under review.

| Host | Exact version |
| --- | --- |
| DSH | [`@tokenrhythm/dsh-jev-router@0.1.0`](https://www.npmjs.com/package/@tokenrhythm/dsh-jev-router/v/0.1.0) |
| TypeScript SDK | [`@tokenrhythm/jev-router@0.1.0`](https://www.npmjs.com/package/@tokenrhythm/jev-router/v/0.1.0) |
| MCP Server | [`@tokenrhythm/mcp-jev-router@0.2.0`](https://www.npmjs.com/package/@tokenrhythm/mcp-jev-router/v/0.2.0) |
| OpenClaw | [`@tokenrhythm/openclaw-jev-router@0.2.0`](https://www.npmjs.com/package/@tokenrhythm/openclaw-jev-router/v/0.2.0) · [ClawHub](https://clawhub.ai/tokenrhythm/plugins/openclaw-jev-router) |
| OpenCode | [`@tokenrhythm/opencode-jev-router@0.2.0`](https://www.npmjs.com/package/@tokenrhythm/opencode-jev-router/v/0.2.0) |
| Pi | [`@tokenrhythm/pi-jev-router@0.2.0`](https://www.npmjs.com/package/@tokenrhythm/pi-jev-router/v/0.2.0) |
| LangChain JS | [`@tokenrhythm/langchain-jev-router@0.2.0`](https://www.npmjs.com/package/@tokenrhythm/langchain-jev-router/v/0.2.0) |
| [Node-RED Flow Library](https://flows.nodered.org/node/@tokenrhythm/nodered-jev-router) | [`@tokenrhythm/nodered-jev-router@0.2.1`](https://www.npmjs.com/package/@tokenrhythm/nodered-jev-router/v/0.2.1) |
| n8n | [`n8n-nodes-tokenrhythm-jev@0.3.1`](https://www.npmjs.com/package/n8n-nodes-tokenrhythm-jev/v/0.3.1) · [Provenance](https://search.sigstore.dev/?logIndex=4626731302) · [Setup](../integrations/n8n/README.md) |
| Activepieces | [`@tokenrhythm/piece-jev-router@0.3.0`](https://www.npmjs.com/package/@tokenrhythm/piece-jev-router/v/0.3.0) |
| Cherry Studio | [`@tokenrhythm/cherry-plugin-jev-router@0.3.0`](https://www.npmjs.com/package/@tokenrhythm/cherry-plugin-jev-router/v/0.3.0) |

## Python package on PyPI

Install [tokenrhythm-jev-router 0.2.1](https://pypi.org/project/tokenrhythm-jev-router/0.2.1/) with the [LangChain or LLM CLI extra](../python/README.md). The PyPI wheel matches the signed GitHub file below. We verified its [publisher](https://github.com/TokenRhythm/jev-router/actions/runs/52543957245) with PyPI attestations and tested both extras in separate Python 3.12 environments with simulated API responses.

## GitHub release files

Disable the old Open WebUI 0.2.0 Pipe. It could send paid calls for requests with file or tool metadata. Use the 0.2.1 preview on a test instance.

Use the 0.3.2 Make preview for testing. Earlier Make templates accepted malformed HTTP 200 responses. Confirm routing in your Make test organization before use.

| Host | Direct download | Release notes |
| --- | --- | --- |
| DSH plugin | [tokenrhythm-dsh-jev-router-0.1.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/v0.1.0/tokenrhythm-dsh-jev-router-0.1.0.tgz) | [v0.1.0](https://github.com/TokenRhythm/jev-router/releases/tag/v0.1.0) |
| TypeScript SDK | [tokenrhythm-jev-router-0.1.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/v0.1.0/tokenrhythm-jev-router-0.1.0.tgz) | [v0.1.0](https://github.com/TokenRhythm/jev-router/releases/tag/v0.1.0) |
| MCP desktop bundle | [jev-router-0.2.0.mcpb](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/jev-router-0.2.0.mcpb) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| Gemini CLI | [jev-router-gemini-0.2.0.tar.gz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/jev-router-gemini-0.2.0.tar.gz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| Qwen Code | [jev-router-qwen-0.2.0.tar.gz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/jev-router-qwen-0.2.0.tar.gz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| Dify | [jev_router-0.2.2.difypkg](https://github.com/TokenRhythm/jev-router/releases/download/dify-v0.2.2/jev_router-0.2.2.difypkg) | [dify-v0.2.2](https://github.com/TokenRhythm/jev-router/releases/tag/dify-v0.2.2) |
| Dify (previous) | [jev_router-0.2.1.difypkg](https://github.com/TokenRhythm/jev-router/releases/download/dify-v0.2.1/jev_router-0.2.1.difypkg) | [dify-v0.2.1](https://github.com/TokenRhythm/jev-router/releases/tag/dify-v0.2.1) |
| Dify (previous) | [jev_router-0.2.0.difypkg](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/jev_router-0.2.0.difypkg) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| LangChain JS | [tokenrhythm-langchain-jev-router-0.2.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/tokenrhythm-langchain-jev-router-0.2.0.tgz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| MCP server | [tokenrhythm-mcp-jev-router-0.2.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/tokenrhythm-mcp-jev-router-0.2.0.tgz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| Node-RED | [tokenrhythm-nodered-jev-router-0.2.1.tgz](https://github.com/TokenRhythm/jev-router/releases/download/nodered-v0.2.1/tokenrhythm-nodered-jev-router-0.2.1.tgz) | [nodered-v0.2.1](https://github.com/TokenRhythm/jev-router/releases/tag/nodered-v0.2.1) |
| Node-RED (previous) | [tokenrhythm-nodered-jev-router-0.2.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/tokenrhythm-nodered-jev-router-0.2.0.tgz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| OpenClaw | [tokenrhythm-openclaw-jev-router-0.2.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/tokenrhythm-openclaw-jev-router-0.2.0.tgz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| OpenCode 1.19.5 | [tokenrhythm-opencode-jev-router-0.2.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/tokenrhythm-opencode-jev-router-0.2.0.tgz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| Pi | [tokenrhythm-pi-jev-router-0.2.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/community-v0.2.0/tokenrhythm-pi-jev-router-0.2.0.tgz) | [community-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/community-v0.2.0) |
| LangChain Python and LLM CLI | [tokenrhythm_jev_router-0.2.1-py3-none-any.whl](https://github.com/TokenRhythm/jev-router/releases/download/python-v0.2.1/tokenrhythm_jev_router-0.2.1-py3-none-any.whl) | [python-v0.2.1](https://github.com/TokenRhythm/jev-router/releases/tag/python-v0.2.1) |
| VS Code and Open VSX | [jev-router-0.2.0.vsix](https://github.com/TokenRhythm/jev-router/releases/download/integrations-v0.2.0/jev-router-0.2.0.vsix) | [integrations-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/integrations-v0.2.0) |
| ComfyUI | [jev-router-comfyui.zip](https://github.com/TokenRhythm/jev-router/releases/download/integrations-v0.2.0/jev-router-comfyui.zip) | [integrations-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/integrations-v0.2.0) |
| FastGPT | [jev-router-fastgpt-0.2.0.pkg](https://github.com/TokenRhythm/jev-router/releases/download/integrations-v0.2.0/jev-router-fastgpt-0.2.0.pkg) | [integrations-v0.2.0](https://github.com/TokenRhythm/jev-router/releases/tag/integrations-v0.2.0) |
| [Langflow](../integrations/langflow/README.md) | [Extension wheel](https://github.com/TokenRhythm/jev-router/releases/download/langflow-v0.2.1/tokenrhythm_jev_langflow-0.2.1-py3-none-any.whl) · [Custom Component](https://github.com/TokenRhythm/jev-router/releases/download/langflow-v0.2.1/jev-router-langflow-0.2.1.py) | [langflow-v0.2.1](https://github.com/TokenRhythm/jev-router/releases/tag/langflow-v0.2.1) |
| Open WebUI 0.2.1 (preview) | [Python source](https://github.com/TokenRhythm/jev-router/releases/download/openwebui-v0.2.1/jev-router-webui-0.2.1.py) · [Functions import](https://github.com/TokenRhythm/jev-router/releases/download/openwebui-v0.2.1/jev-router-webui-0.2.1.json) | [openwebui-v0.2.1](https://github.com/TokenRhythm/jev-router/releases/tag/openwebui-v0.2.1) |
| AstrBot | [astrbot_plugin_jev_router-0.3.0.zip](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/astrbot_plugin_jev_router-0.3.0.zip) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |
| Make editor template (preview) | [make-editor-0.3.2.json](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.2/make-editor-0.3.2.json) | [connectors-v0.3.2](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.2) |
| n8n | [n8n-nodes-tokenrhythm-jev-0.3.1.tgz](https://github.com/TokenRhythm/jev-router/releases/download/n8n-v0.3.1/n8n-nodes-tokenrhythm-jev-0.3.1.tgz) | [n8n-v0.3.1](https://github.com/TokenRhythm/jev-router/releases/tag/n8n-v0.3.1) |
| n8n (previous) | [n8n-nodes-tokenrhythm-jev-0.3.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/n8n-nodes-tokenrhythm-jev-0.3.0.tgz) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |
| SillyTavern | [sillytavern-0.3.0.zip](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/sillytavern-0.3.0.zip) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |
| Cherry Studio | [tokenrhythm-cherry-plugin-jev-router-0.3.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/tokenrhythm-cherry-plugin-jev-router-0.3.0.tgz) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |
| Zapier developer project | [tokenrhythm-jev-zapier-0.3.1.tgz](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.1/tokenrhythm-jev-zapier-0.3.1.tgz) | [connectors-v0.3.1](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.1) |
| Zapier developer project (previous) | [tokenrhythm-jev-zapier-0.3.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/tokenrhythm-jev-zapier-0.3.0.tgz) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |
| Activepieces | [tokenrhythm-piece-jev-router-0.3.0.tgz](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/tokenrhythm-piece-jev-router-0.3.0.tgz) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |
| TRAE Lite OpenAPI template | [trae-openapi-0.3.1.json](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.1/trae-openapi-0.3.1.json) | [connectors-v0.3.1](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.1) |
| TRAE Lite OpenAPI template (previous) | [trae-openapi.json](https://github.com/TokenRhythm/jev-router/releases/download/connectors-v0.3.0/trae-openapi.json) | [connectors-v0.3.0](https://github.com/TokenRhythm/jev-router/releases/tag/connectors-v0.3.0) |

[31 verified files](./verified-assets.json) include the packages and templates above, four checksum lists and an additional setup guide. [GitHub signed the file digests](https://github.com/TokenRhythm/jev-router/actions/runs/52131559485) under the TokenRhythm/jev-router workflow identity. The signature covers the downloaded bytes. It does not attest to marketplace review or a build process.
