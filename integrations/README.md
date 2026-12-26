# Workflow components

[Register](https://tokenrhythm.studio/register) and [check JEV access and rates](https://tokenrhythm.studio/models). Each execution sends an excerpt of the current task to the paid JEV API. Never send secrets. For shared servers, restrict access to trusted users who may use the operator's funds. No credentials belong in source, workflows or prompts.

From the repository root run `python scripts/export-components.py` to generate the following files under artifacts. These are preview import files. Review and test them in a separate workspace.

- Langflow — create a Custom Component, replace its source with jev-router-langflow.py and use a secret variable for api_key. Wire Chat Input to Task. Connect the tier output to a conditional router. Compare against c0 (quick), c1 (balanced), c2 (deep) and c3 (flagship). Use mutually exclusive LLM branches. Test using a translation task before connecting any generation node.
- ComfyUI — extract jev-router-comfyui.zip into custom_nodes and restart a trusted local server with TOKENRHYTHM_API_KEY. Connect a string to JEV Router (paid API) and inspect the tier with a text preview. This classification node does not execute a model. Repeated unchanged inputs may be cached by ComfyUI.
- Open WebUI — set TOKENRHYTHM_API_KEY on a trusted instance, import jev-router-webui.py as a Pipe and restrict access. Set FAST_MODEL and DEEP_MODEL to existing physical model IDs. Select the Pipe explicitly for text tasks. Only use targets that do not depend on their own filters, knowledge or tools. Open WebUI's direct model helper skips those features. Keep host access control enabled. No task jobs or file inputs. Cancellation stops dispatch, but a decision already in flight may still be billed.
- [FastGPT](./fastgpt/README.en.md) — build the independent package in fastgpt and configure the encrypted provider field.

## VS Code and MCPB

Run `node scripts/package-vscode.mjs` with vsce on PATH to produce a VSIX. Run `node tests/host_vscode.mjs` to check the provider with a simulated host. See [VS Code instructions](./vscode/README.md). For the MCPB bundle copy community/mcpb/manifest.json, community/server.mjs, community/logo.png and LICENSE into a clean folder, then run mcpb validate and mcpb pack on that folder.
