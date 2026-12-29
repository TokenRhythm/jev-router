"""
title: JEV Router
author: TokenRhythm
version: 0.2.1
description: Opt-in routing between two administrator-configured physical text models via a paid API.
"""
import asyncio
from pydantic import BaseModel


def _unsupported(data):
    if not isinstance(data, dict):
        return True
    fields = ("task", "files", "attachments", "images", "media_file_ids", "folder_knowledge",
              "tools", "tool_ids", "tool_servers", "tool_calls", "function_call", "functions",
              "skill_ids", "machine_id", "tool_approval_resume", "subagent", "automation_id")
    features = data.get("features") or {}
    return (any(data.get(key) for key in fields) or not isinstance(features, dict)
            or any(features.get(key) for key in ("voice", "web_search", "image_generation", "code_interpreter")))


class Pipe:
    class Valves(BaseModel):
        FAST_MODEL: str = ""
        DEEP_MODEL: str = ""

    def __init__(self):
        self.valves = self.Valves()

    async def pipe(self, body: dict, __user__: dict, __request__, __task__=None,
                   __files__=None, __tools__=None, __metadata__=None):
        from open_webui.models.users import Users
        from open_webui.utils.chat import generate_chat_completion

        # The host removes metadata from body before injecting named pipe arguments.
        metadata = (__metadata__, body.get("metadata"), getattr(getattr(__request__, "state", None), "metadata", None))
        if (__task__ or __files__ or __tools__ or _unsupported(body)
                or any(_unsupported(d) or _unsupported(d.get("user_message") or {})
                       for d in metadata if d is not None)):
            raise ValueError("JEV Router supports direct text requests only.")
        user = await Users.get_user_by_id(__user__["id"])
        if user is None:
            raise ValueError("A signed-in user is required.")
        targets = {"c0": self.valves.FAST_MODEL.strip(), "c2": self.valves.DEEP_MODEL.strip()}
        if not all(targets.values()) or len(set(targets.values())) != 2:
            raise ValueError("Configure two distinct physical model IDs.")
        catalog = __request__.app.state.MODELS
        for target in targets.values():
            model = catalog.get(target)
            if (not model or target == body.get("model") or "pipe" in model or model.get("preset")
                    or model.get("router") or model.get("owned_by") in ("arena", "pipe", "router")):
                raise ValueError("Only registered physical models are supported.")
            if getattr(user, "role", None) == "user":
                from open_webui.utils.models import check_model_access
                await check_model_access(user, model)
        messages = body.get("messages", [])
        if (not isinstance(messages, list) or not messages or any(
                _unsupported(m) or not isinstance(m.get("content"), str)
                or m.get("role") not in ("system", "user", "assistant")
                for m in messages) or messages[-1].get("role") != "user"):
            raise ValueError("Expected text ending with a user message.")
        task = messages[-1]["content"]
        if excerpt(task) != task.strip()[:1600]:
            raise ValueError("Remove credentials from the task before routing.")
        result = await asyncio.to_thread(decide, task, ("c0", "c2"))
        return await generate_chat_completion(__request__, {**body, "model": targets[result["tier"]]}, user)
