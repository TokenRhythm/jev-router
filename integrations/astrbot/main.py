"""Admin-only tier recommendation. Never process ordinary messages or chat history."""
import asyncio

from astrbot.api.event import AstrMessageEvent, filter
from astrbot.api.star import Context, Star

from .client import JevError, decide


class JevRouter(Star):
    def __init__(self, context: Context):
        super().__init__(context)
        self._lock = asyncio.Lock()

    @filter.permission_type(filter.PermissionType.ADMIN)
    @filter.command("jev")
    async def recommend(self, event: AstrMessageEvent):
        """Use /jev <non-sensitive task> to call the paid TokenRhythm JEV API."""
        if not event.is_admin():
            return
        parts = event.message_str.strip().split(maxsplit=1)
        if len(parts) != 2 or parts[0].lstrip("/") != "jev":
            yield event.plain_result("用法 /jev 任务内容。将调用基元律动付费 JEV 接口，请勿输入隐私信息。")
            return
        if self._lock.locked():
            yield event.plain_result("JEV 正在处理上一项请求。")
            return
        try:
            async with self._lock:
                result = await asyncio.to_thread(decide, parts[1])
            yield event.plain_result("JEV 推荐档位 " + result["tier"])
        except JevError as exc:
            yield event.plain_result("JEV 调用失败 " + str(exc))
