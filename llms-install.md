# Install JEV Router in Cline

Use Node.js 22.18+ and Cline CLI. Inspect the source before installation. The plugin sends a task excerpt to the paid TokenRhythm JEV API only on tool calls. Obtain the user's approval to share a task before invoking the tool.

Clone https://github.com/TokenRhythm/jev-router.git at tag community-v0.2.0 and run this command in the checkout root.

```sh
cline mcp add jev-router --transport stdio --yes --json -- node "$PWD/community/server.mjs"
```

Expect installed status. The absolute path must remain available. The server is bundled. No additional dependencies or build step are needed. For the Cline extension see the [manual MCP configuration](./INSTALL.md#mcp-cline-gemini-cli-and-qwen-code). Leave automatic approvals disabled.

The user supplies TOKENRHYTHM_API_KEY through the MCP process environment. Do not look up secrets, put them in a file or ask for them in chat. When missing, direct the user to [register](https://tokenrhythm.studio/register) and review [model access and pricing](https://tokenrhythm.studio/models). Do not use API keys from another service.

Verify the tool list contains route_model. With permission, call it with a non-sensitive task and tiers c0 and c2. Report the recommended tier without claiming that Cline switched models. On any error, stop and check credentials, model eligibility or balance. Remove the server using `cline mcp remove jev-router`.
