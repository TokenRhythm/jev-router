"""
title: JEV Router
author: TokenRhythm
version: 0.2.0
description: Opt-in routing between two administrator-configured physical text models via a paid API.
"""
import asyncio
from pydantic import BaseModel


class Pipe:
    class Valves(BaseModel):
        FAST_MODEL: str = ""
        DEEP_MODEL: str = ""

    def __init__(self):
        self.valves = self.Valves()

    async def pipe(self, body: dict, __user__: dict, __request__, __task__=None):
        from open_webui.models.users import Users
        from open_webui.utils.chat import generate_chat_completion

        if __task__ or body.get("tools") or body.get("files"):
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
            if not model or target == body.get("model") or "pipe" in model or model.get("owned_by") in ("arena", "pipe"):
                raise ValueError("Only registered physical models are supported.")
        messages = body.get("messages", [])
        if not messages or messages[-1].get("role") != "user" or not all(
                isinstance(m.get("content"), str) and m.get("role") in ("system", "user", "assistant")
                for m in messages):
            raise ValueError("Expected text ending with a user message.")
        result = await asyncio.to_thread(decide, messages[-1]["content"], ("c0", "c2"))
        return await generate_chat_completion(__request__, {**body, "model": targets[result["tier"]]}, user)
