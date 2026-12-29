# Workflow components

[Register](https://tokenrhythm.studio/register) and [check JEV access and rates](https://tokenrhythm.studio/models). Each execution sends an excerpt of the current task to the paid JEV API. Never send secrets. For shared servers, restrict access to trusted users who may use the operator's funds. No credentials belong in source, workflows or prompts.

From the repository root run `python scripts/export-components.py` to generate the following files under artifacts. These are preview import files. Review and test them in a separate workspace.

- Langflow — [install the 0.2.1 extension](./langflow/README.md) or create a Custom Component, replace its source with jev-router-langflow-0.2.1.py and use a secret variable for api_key. Wire Chat Input to Task. Connect the tier output to a conditional router. Compare against c0 (quick), c1 (balanced), c2 (deep) and c3 (flagship). Use mutually exclusive LLM branches. Test using a translation task before connecting any generation node.
- ComfyUI — extract jev-router-comfyui.zip into custom_nodes and restart a trusted local server with TOKENRHYTHM_API_KEY. Connect a string to JEV Router (paid API) and inspect the tier with a text preview. This classification node does not execute a model. Repeated unchanged inputs may be cached by ComfyUI.
- Open WebUI — use the 0.2.1 Pipe. Disable the 0.2.0 preview before upgrading. It could send a paid decision and start generation for requests containing attachment or tool metadata. Review the Python code, then import the JSON in Admin Panel → Functions on a trusted test instance. Keep the function private. Configure TOKENRHYTHM_API_KEY on the server, set FAST_MODEL and DEEP_MODEL to two different physical text models and check access to both before enabling it. Leave global activation off. Use direct text requests only. Open WebUI's model helper skips model-specific filters, knowledge and tools. A decision already in flight may still be billed after cancellation.
- [FastGPT](./fastgpt/README.en.md) — build the independent package in fastgpt and configure the encrypted provider field.

## VS Code and MCPB

Run `node scripts/package-vscode.mjs` with vsce on PATH to produce a VSIX. Run `node tests/host_vscode.mjs` to check the provider with a simulated host. See [VS Code instructions](./vscode/README.md). For the MCPB bundle copy community/mcpb/manifest.json, community/server.mjs, community/logo.png and LICENSE into a clean folder, then run mcpb validate and mcpb pack on that folder.
