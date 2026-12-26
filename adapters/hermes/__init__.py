from hermes_sdk import Plugin, ToolCall, ToolError
from .client import JevError, decide

plugin = Plugin()


@plugin.tool(requires_env=("TOKENRHYTHM_API_KEY",))
def tokenrhythm_jev_route(ctx: ToolCall, task: str):
    """Recommend a tier only when asked. Sends a task excerpt to the paid TokenRhythm API. Omit secrets."""
    key = ctx.services.secrets.get("TOKENRHYTHM_API_KEY")
    if not key:
        return ToolError("Configure TOKENRHYTHM_API_KEY for the active profile.")
    try:
        return decide(task, api_key=key)
    except JevError as exc:
        return ToolError(str(exc))
