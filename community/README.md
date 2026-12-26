# TokenRhythm JEV Router

Use a supported Node.js runtime (22.18 or newer). Get your host's archive from [GitHub Releases](https://github.com/TokenRhythm/jev-router/releases). Inspect it and verify its checksum before installation. No npm login is required for GitHub downloads.

[Register](https://tokenrhythm.studio/register) and check [model eligibility and billing](https://tokenrhythm.studio/models). Supply TOKENRHYTHM_API_KEY to the host via a secret store. Promotional credit alone may not enable the model. Each decision sends a clipped task to the paid JEV API. Redaction is best effort. Never share secrets, private files or system instructions. Host prompts can include added context, especially in OpenClaw. Limit automatic routing to trusted text-only sessions. Restart the host after changing settings.

## Automatic adapters

Set JEV_ENABLED=1, JEV_PROVIDER (one existing physical provider), JEV_C0 (fast model ID), JEV_C2 (deep model ID), JEV_DEFAULT_TIER=c0. Optional JEV_C1 and JEV_C3 add balanced and flagship models. Configure only models with compatible tools, context limits and permissions. Your normal provider handles generation separately. Remove JEV_ENABLED to disable.

- Pi 1.12 — unpack the pi tarball and run `pi -e /absolute/path/package/index.js`. Select jev-router/auto. A routing failure uses the configured fallback. Text only.
- OpenClaw — install the openclaw archive with `openclaw plugins install /absolute/path/to/archive.tgz`, enable tokenrhythm-jev-router and grant the hook access to the prompt. Identifiable runs use before_model_resolve. Errors leave the current model unchanged.
- OpenCode — copy the opencode index.js as jev-router.js into your trusted plugins directory. Set JEV_ENTRY_MODEL to the physical model ID whose new text tasks may be routed. Other models and explicit variants pass through. Requires a host honoring changes to chat.message.

## Tools and middleware

- MCP — install the mcp tarball with `npm install -g --ignore-scripts ./tokenrhythm-mcp-jev-router-0.2.0.tgz` or unpack it and run Node on index.js. Configure stdio command jev-mcp, passing the API key through the host's secure environment. Call route_model with task and optional tiers such as ["c0","c2"]. It returns a recommendation only.
- Gemini CLI / Qwen Code — unpack the matching .tar.gz in a trusted directory, run `gemini extensions link /absolute/path` or `qwen extensions link /absolute/path`. Restart the client. Ensure the MCP process receives the key. Use route_model explicitly.
- LangChain JS — install the langchain tarball into a project with langchain 1.6.14+. Import jevRouter from @tokenrhythm/langchain-jev-router. Supply jevRouter({c0:fastModel,c2:deepModel}) as agent middleware with preauthorized chat models.
- Node-RED — install the nodered tarball in your user directory and restart. Connect a string input to JEV tier and a Switch on msg.jev.tier. Connect Catch for errors.

Never retry chargeable requests blindly. If access fails, check credentials (401), balance (402), model eligibility (403) and rate (429). [Source and support](https://github.com/TokenRhythm/jev-router).
