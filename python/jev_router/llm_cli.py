"""Explicit, text-only virtual model for Simon Willison's LLM CLI."""
import os
import llm
from . import CRITERIA, JevError, decide


class Auto(llm.Model):
    model_id = "jev-auto"
    can_stream = True

    def execute(self, prompt, stream, response, conversation):
        if conversation is not None and conversation.responses:
            raise llm.ModelError("Use a new single-turn conversation with jev-auto.")
        targets = {t: os.environ["JEV_" + t.upper()] for t in CRITERIA if os.environ.get("JEV_" + t.upper())}
        if not targets or len(set(targets.values())) != len(targets):
            raise llm.ModelError("Set distinct JEV_C0 and JEV_C2 model IDs.")
        models = {t: llm.get_model(model) for t, model in targets.items()}
        if any(m.model_id == self.model_id for m in models.values()):
            raise llm.ModelError("Nested JEV routing is disabled.")
        try:
            tier = next(iter(targets)) if len(targets) == 1 else decide(prompt.prompt, targets)["tier"]
        except JevError as exc:
            raise llm.ModelError(str(exc)) from None
        model = models[tier]
        result = model.prompt(prompt.prompt, system=prompt.system, stream=bool(stream and model.can_stream))
        yield from result
        usage = result.usage()
        if usage.input is not None and usage.output is not None:
            response.set_usage(input=usage.input, output=usage.output, details=usage.details)


@llm.hookimpl
def register_models(register):
    register(Auto())
