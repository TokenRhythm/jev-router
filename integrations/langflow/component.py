"""Append the shared client for a single-file import using scripts/export-components.py."""
from lfx.custom import Component
from lfx.io import MultilineInput, Output, SecretStrInput
from lfx.schema.message import Message


class JevRouterComponent(Component):
    display_name = "JEV Router"
    name = "JevRouter"
    description = "Send a task excerpt to the paid TokenRhythm JEV API. Returns a tier for routing."
    icon = "Route"
    inputs = [
        SecretStrInput(name="api_key", display_name="TokenRhythm API key", required=True),
        MultilineInput(name="task", display_name="Task without sensitive data", required=True),
    ]
    outputs = [Output(name="tier", display_name="Selected tier", method="select_tier")]

    def select_tier(self) -> Message:
        key = self.api_key
        if hasattr(key, "get_secret_value"):
            key = key.get_secret_value()
        result = decide(self.task, api_key=key or "")
        self.status = result["tier"]
        return Message(text=result["tier"])
