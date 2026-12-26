# JEV Auto for DeepSeek Harness

A selectable virtual model for DSH **0.3.0-rc.4**. It routes new text tasks via TokenRhythm and dispatches through an existing physical provider. The npm bundle includes the routing SDK.

[Source and build](https://github.com/TokenRhythm/jev-router) · [中文](https://github.com/TokenRhythm/jev-router/blob/main/README.zh-CN.md) · [Register](https://tokenrhythm.studio/register) · [Access and pricing](https://tokenrhythm.studio/models)

```sh
dsh plugin --profile tui add /path/to/tokenrhythm-dsh-jev-router-0.1.0.tgz
dsh plugin --profile tui exec jev-doctor
```

Configure the environment of the process launching DSH. The plugin does not read files from the current project.

| Variable | Purpose |
| --- | --- |
| `TOKENRHYTHM_API_KEY` | User-owned TokenRhythm API key, supplied through a secret manager |
| `JEV_PROVIDER` | An existing physical provider ID. Do not use another automatic router |
| `JEV_C0` … `JEV_C3` | Unique model IDs in that provider. Usually start with c0 and c2 |
| `JEV_DEFAULT_TIER` | Required authorized fallback, for example `c0` |
| `JEV_ENABLED=1` | Explicit opt-in to sending a clipped current user task to TokenRhythm |

Select **JEV Auto** in your model picker. A config overlay can also set `enabled`, `provider`, `c0` through `c3`, `defaultTier` and `timeoutMs` (1–60000, default 2000). Keep the key out of overlays. Only use profiles and plugins you trust.

For a one-off headless run, install the archive into the headless profile, set the variables above, and use this overlay in `auto.yml`:

```yaml
- id: agent-default-model
  config:
    provider: jev-router
    model: auto
```

```sh
dsh --profile headless --patch ./auto.yml "Translate Monday into Chinese"
```

**Diagnostics.** Select physical models that share required tools and text capabilities. The default model handles auxiliary requests, unidentifiable one-shot inputs and JEV failures. Image sessions require a physical model. Unavailable physical models surface their normal DSH error. Tool results and private replay metadata are never sent to JEV. One request per identified user turn in the running instance, subject to the bounded 512-turn cache.

`dsh plugin --profile tui exec jev-doctor --probe` issues one actual JEV request. A successful probe does not validate the physical provider. If the service requires a recharge, having a gift balance alone cannot unlock JEV. Both the decision and the chosen generation may cost money. For persistent auth or balance errors reload the plugin after correcting access.

To uninstall, switch to a physical model first, then run `dsh plugin --profile tui remove @tokenrhythm/dsh-jev-router`. Apache-2.0.
