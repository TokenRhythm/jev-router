# TokenRhythm JEV for Node-RED

The **JEV tier** node sends an excerpt of a text task to the [TokenRhythm JEV API](https://tokenrhythm.studio/models). It adds a model tier to the message. Use a Switch node to select a downstream model. Each decision can incur a fee, and downstream models are billed separately.

## Install

Use Node.js 22.18 or later. From your Node-RED user directory, run the following command.

```sh
npm install @tokenrhythm/nodered-jev-router@0.2.1
```

[Register](https://tokenrhythm.studio/register), confirm model access and pricing, then set `TOKENRHYTHM_API_KEY` in the Node-RED process environment and restart Node-RED. Keep keys out of messages, flow exports and logs.

## Configure a flow

1. Connect an Inject node to **JEV tier**. Set `msg.payload` to a non-empty string such as `Translate Monday`. Only send tasks you may share. Up to 1,600 characters are sent after best-effort redaction.
2. Connect **JEV tier** to a Switch node. Test `msg.jev.tier` against `c0`, `c1`, `c2` and `c3` to select one of four paths. The original payload is preserved. `msg.jev.probabilities` contains the classifier's scores.
3. Attach a Catch node to **JEV tier** for missing credentials, rejected requests or network failures. The node stops on error. Check access and balance before retrying.

Try a Debug node showing only `msg.jev` on the first run. The routing node does not generate a reply.
