# TokenRhythm JEV for Langflow

Install the extension wheel into the same environment as Langflow with `python -m pip install ./tokenrhythm_jev_langflow-0.2.1-py3-none-any.whl`. Check `lfx extension list --format json` for `tokenrhythm-jev-langflow`, restart Langflow and add **JEV Router**. Use one installation method per flow. The existing single-file component remains available for manual imports.

[Register](https://tokenrhythm.studio/register) and check [model access and pricing](https://tokenrhythm.studio/models). Set the API key with a secret variable. The component sends up to 1,600 characters of task text to the paid TokenRhythm API. Keep secrets and personal data out of the task. Connect **Selected tier** to a conditional router for c0, c1, c2 and c3. Configure and pay for any downstream models separately.

For a source build run `uv build --wheel integrations/langflow` from the repository root. Run `lfx extension validate integrations/langflow/src/tokenrhythm_jev_langflow --execute-imports` with dependencies installed. Run `python tests/host_langflow.py` against the installed wheel to check discovery, credentials and error handling without calling the service.
