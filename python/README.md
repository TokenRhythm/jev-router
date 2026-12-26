# TokenRhythm JEV for Python

Requires Python 3.10+. Set TOKENRHYTHM_API_KEY using the host's secret store. A current-task excerpt is sent to the paid TokenRhythm JEV API. Never pass sensitive content. See [terms and pricing](https://tokenrhythm.studio/models).

Install with `pip install ./python` from this repository. Use `from jev_router import decide` and `decide("Translate Monday", ["c0","c2"])`.
Install the langchain extra to use `from jev_router.langchain import jev_router`. Pass `jev_router({"c0": fast_model, "c2": deep_model})` as middleware to create_agent. Models and credentials remain in your host. Confidence is the selected option's probability, not measured accuracy.

To use LLM CLI install the package in its own environment with `llm install ./python`, set JEV_C0 and JEV_C2 to installed physical model IDs, then run `llm -m jev-auto "Translate Monday"`. Text only, one turn per invocation. Selecting a physical model skips JEV. Both decisions and generations may incur charges.
