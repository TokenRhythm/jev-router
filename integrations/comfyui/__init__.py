"""Text classification only. The server operator supplies the secret."""
from .client import decide


class JevTier:
    CATEGORY = "TokenRhythm"
    FUNCTION = "classify"
    RETURN_TYPES = ("STRING",)
    RETURN_NAMES = ("tier",)
    DESCRIPTION = "Send a task excerpt to the paid TokenRhythm API and return a tier."

    @classmethod
    def INPUT_TYPES(cls):
        return {"required": {"task": ("STRING", {"multiline": True})}}

    def classify(self, task):
        return (decide(task)["tier"],)


NODE_CLASS_MAPPINGS = {"TokenRhythmJevTier": JevTier}
NODE_DISPLAY_NAME_MAPPINGS = {"TokenRhythmJevTier": "JEV Router (paid API)"}
