# JEV Router

Ask for a tier recommendation for a task you can share with TokenRhythm. The skill invokes a bundled Node.js script or an existing route_model MCP server. It will not change the active model. Node.js 22.18+ is required.

[Register](https://tokenrhythm.studio/register), check [JEV access and pricing](https://tokenrhythm.studio/models) and set TOKENRHYTHM_API_KEY in the host's secret environment. Never paste credentials into chat or project files. Promotional credit alone may not grant access.

Example request — “Use JEV Router to recommend c0 or c2 for this task: translate Monday.” The API receives a clipped task excerpt, criteria and the key for authentication. It can charge for each call. Do not share sensitive text. Disable the plugin or remove the key to stop using it.

## Privacy and billing

The skill is free. On an explicit request, the bundled script sends up to 1,600 Unicode characters of task text, tier criteria, a model ID and a tool requirement flag to the paid TokenRhythm JEV API over HTTPS. Your key authenticates that request. Share only non-sensitive text. Review any configured MCP server separately, since it may receive the tool arguments before clipping. Your host may keep prompts, tool arguments and results in its logs.

Read the user agreement and privacy policy on the [registration page](https://tokenrhythm.studio/register) or in the [current legal documents](https://tokenrhythm.studio/api/legal-documents/current). For support, contact [TokenRhythm](mailto:service@tokenrhythm.ai) without including credentials or task content.

[Source](https://github.com/TokenRhythm/jev-router) · [Apache-2.0](https://github.com/TokenRhythm/jev-router/blob/main/LICENSE)

For Claude Code use `/plugin install jev-router --marketplace TokenRhythm/jev-router`.
