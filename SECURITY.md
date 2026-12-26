# Data flow and reporting

- Enable only in trusted profiles. Other plugins or subprocesses with access to the same process environment may read environment variables. Prefer a dedicated, restricted TokenRhythm API key and a process-scoped secret manager.
- The official JEV endpoint receives a maximum of 1,600 Unicode characters of the current task, tier descriptions and a tool requirement flag. The SDK uses HTTPS and refuses redirects. It does not send session IDs or candidate model IDs. The service applies its own logging and retention policies.
- Common credential patterns are redacted on a best-effort basis. Text typed or pasted into the task can contain source code, PII and secrets. Switch to a physical model before working with sensitive material.
- The physical provider receives its normal request through DSH, including context needed for generation. The plugin does not read that provider's credentials. The harness may persist sessions according to its settings.
- Diagnostics may include model IDs, timing, outcome codes and a trace identifier. Do not attach credentials, private prompts or raw request dumps to public issues. Report sensitive defects to the maintainers through a private channel.
- Explicit tests with `--probe` can incur fees. Aborting a network request does not prove that the platform has not processed it.
