# TokenRhythm JEV for Python

Requires Python 3.10+. Set TOKENRHYTHM_API_KEY using the host's secret store. A current-task excerpt is sent to the paid TokenRhythm JEV API. Never pass sensitive content. See [terms and pricing](https://tokenrhythm.studio/models).

## Install from PyPI

Choose the command for your host in its Python environment. Both extras use the same [version 0.2.0 wheel](https://pypi.org/project/tokenrhythm-jev-router/0.2.0/).

| Host | Command |
| --- | --- |
| Python SDK only | `python -m pip install "tokenrhythm-jev-router==0.2.0"` |
| LangChain | `python -m pip install "tokenrhythm-jev-router[langchain]==0.2.0"` |
| LLM CLI | `python -m pip install "tokenrhythm-jev-router[cli]==0.2.0"` |

For a routing decision, use `from jev_router import decide` and call `decide("Translate Monday", ["c0", "c2"])`. The returned probabilities describe the classifier's prediction. They do not measure accuracy.

## LangChain

Import `from jev_router.langchain import jev_router`. Pass `middleware=[jev_router({"c0": fast_model, "c2": deep_model})]` to `create_agent` with two configured chat models. Their credentials remain in your host. LangChain 1.7.1 marks its model router middleware as beta.

## LLM CLI

Run `llm models` and check for `jev-auto`. Set `JEV_C0` and `JEV_C2` to two distinct installed model IDs, then run `llm -m jev-auto "Translate Monday"`. The plugin supports one text turn per invocation. Selecting a physical model directly skips JEV. Both decisions and generations may incur charges.
