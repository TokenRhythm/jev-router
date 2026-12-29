# TokenRhythm JEV for n8n

Use **Recommend Tier** to classify a task with NeoHorse-Jev-4B. The node makes one paid TokenRhythm decision request per valid input item. It returns a recommendation. You choose the downstream model and pay for any downstream calls separately.

## Installation and compatibility

The registry currently offers the Apache-2.0 preview `n8n-nodes-tokenrhythm-jev@0.3.0` for self-hosted instances. This directory contains the 0.3.1 release candidate. The credential test described below requires the new build.

On a self-hosted n8n instance where community nodes are enabled, open **Settings → Community nodes → Install** and enter `n8n-nodes-tokenrhythm-jev`. Review the source and installation risks before installing. See [n8n's installation guide](https://docs.n8n.io/integrations/community-nodes/installation/). This guide assumes self-hosting. Availability on n8n Cloud requires separate approval.

Use Node.js 22.18 or later. This package keeps the version 1 `jev` node, the `jevApi` credential and the `task` parameter from 0.3.0. The offline workflow tests use n8n-core 3.7.4 and n8n-workflow 3.7.3.

## Credentials and data handling

1. [Register with TokenRhythm](https://tokenrhythm.studio/register), check [model access and rates](https://tokenrhythm.studio/models) and create a dedicated API key.
2. Save the key in an n8n **TokenRhythm JEV API** credential. Never paste it into the workflow or task. The credential test reads the authenticated model catalog at `GET /v1/models`. It does not check your balance or guarantee JEV access.
3. Map only non-sensitive text into **Task**. The node sends up to 1,600 Unicode characters from this field, with a fixed classification prompt and tier definitions, to `https://tokenrhythm.studio/v1/decision`. Redaction is best-effort. Keep secrets, personal data, attachments and full conversation history out of the mapped text. Check n8n's execution-data retention settings.

## Example

Import [the manual example](https://github.com/TokenRhythm/jev-router/blob/main/integrations/n8n/examples/jev-manual.json) on a test instance. The workflow is inactive, has no credentials and disables automatic retries. Select your credential on the JEV node. Run it manually only if you consent to a paid decision on the sample text “Translate Monday”.

The following result illustrates a simple task.

```json
{"tier":"c0","probabilities":{"c0":0.91,"c1":0.07,"c2":0.01,"c3":0.01}}
```

Connect a **Switch** node to `{{ $json.tier }}`. Map `c0` to quick tasks, `c1` to general work, `c2` to complex tasks and `c3` to demanding reasoning. Each output links back to its corresponding input item. When replacing the manual trigger, remove the example's fallback text and map a real task.

## Errors

By default the first error stops the workflow. If you explicitly enable continuation, route items containing `error` away from any paid downstream action. On HTTP 401 check the key, on 402 check your balance, on 403 check access and on 429 wait before retrying. Review ambiguous network failures before retrying to avoid duplicate charges. The node rejects malformed responses and errors returned with HTTP 200.

## Development

Run `npm ci --ignore-scripts`, `npm run build`, `npm test` and `npm run scan` in this directory. The tests run the n8n workflow engine with a simulated trigger, credentials and transport. They never require a live key. The local scanner cannot verify npm provenance or the attested source until a release has been published.

## License

The [MIT license](LICENSE) applies only to TokenRhythm's code and accompanying files in this n8n package. Other packages in the repository retain their own licenses. n8n supplies the external `n8n-workflow` peer. Development tools and the n8n runtime are not bundled.
