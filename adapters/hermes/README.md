# JEV Router for Hermes

A native Hermes SDK tool. Ask for a recommendation using tokenrhythm_jev_route. It returns c0 (quick), c1 (balanced), c2 (deep) or c3 (flagship) and probabilities. It does not switch your conversation's model.

Use Hermes v1.1.0 or later. The plugin imports the native `hermes_sdk` package introduced in v1.1.0. [Register](https://tokenrhythm.studio/register), confirm [access and rates](https://tokenrhythm.studio/models), then configure TOKENRHYTHM_API_KEY as a secret in the active Hermes profile. Install this directory with Hermes plugins and enable tokenrhythm-jev-router. Example request — "Use tokenrhythm_jev_route to recommend a tier for translating Monday."

Each call sends up to 1,600 characters from the supplied task and tier criteria to https://tokenrhythm.studio/v1/decision with the profile's API key. It can incur a charge. Never submit private data. The plugin does not store secrets, run commands, start background tasks, read files outside the plugin, or collect telemetry. Remove the secret or disable the plugin to stop access. No external Python dependencies.

[Source and support](https://github.com/TokenRhythm/jev-router)
