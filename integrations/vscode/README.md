# JEV Router for VS Code Chat

Install the VSIX in VS Code 1.104 or later. Use a trusted workspace and enable MCP. [Register](https://tokenrhythm.studio/register) and [check eligibility and pricing](https://tokenrhythm.studio/models).

Use the command **JEV Router: Configure TokenRhythm Key**. The extension uses VS Code SecretStorage and provides a bundled stdio tool. Allow the server in VS Code and explicitly ask Chat to use route_model. Only provide tasks you can share with TokenRhythm. The API receives a clipped task and can charge per decision. The tool recommends a tier and leaves your selected model unchanged.

Use **JEV Router: Remove TokenRhythm Key** to clear the credential, then stop the server and revoke the dedicated key. [Source and support](https://github.com/TokenRhythm/jev-router).
