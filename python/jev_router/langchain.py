"""LangChain uses its own request-local model pin across tool calls."""
from langchain.agents.middleware import ModelChoice, ModelRouterMiddleware
from langchain_core.decisions import BaseDecisionModel, ClassifierResponse
from . import CRITERIA, MODEL, JevError, decide


class JevClassifier(BaseDecisionModel):
    model: str = MODEL

    @property
    def _provider(self):
        return "tokenrhythm"

    def _classify(self, state, questions):
        if list(questions) != ["model_route"]:
            raise JevError("INVALID_QUESTION")
        content = getattr(state, "content", state)
        if isinstance(content, list):
            content = "\n".join(b.get("text", "") for b in content if isinstance(b, dict) and b.get("type") == "text")
        result = decide(content, questions["model_route"].criteria)
        tier = result["tier"]
        return ClassifierResponse.model_validate({"model": MODEL, "answers": {
            "model_route": {"type": "choice", "choice": tier, "probabilities": result["probabilities"],
                            "confidence": result["probabilities"][tier]}}})


def jev_router(models):
    """Pass two to four already authorized chat models keyed by tier."""
    if len(models) < 2 or not set(models) <= set(CRITERIA):
        raise JevError("INVALID_TIERS")
    return ModelRouterMiddleware(
        choices={tier: ModelChoice(model=model, criteria=CRITERIA[tier]) for tier, model in models.items()},
        classifier=JevClassifier(), instructions="Choose a sufficient model tier for the task.")
