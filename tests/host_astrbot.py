"""Run from the repository root after build-connectors with AstrBot installed."""
import asyncio
from types import SimpleNamespace
from unittest.mock import Mock, patch
from pathlib import Path
import sys

sys.path.insert(0, str(Path("artifacts/connectors").resolve()))
from astrbot_plugin_jev_router import main


async def test():
    handler = main.JevRouter(Mock())
    event = SimpleNamespace(plain_result=lambda s:s, message_str="/jev hello", is_admin=lambda:False)
    with patch.object(main, "decide",return_value={"tier":"c1"}) as mock:
        assert await anext(handler.recommend(event), None) is None
        event.is_admin = lambda:True
        event.message_str = "/jev"
        assert "用法" in (await anext(handler.recommend(event)))
        mock.assert_not_called()
        event.message_str="/jev translate a sentence"
        assert "c1" in (await anext(handler.recommend(event)))
        mock.assert_called_once_with("translate a sentence")
        mock.side_effect = main.JevError("JEV_HTTP_403")
        assert "403" in (await anext(handler.recommend(event)))
    print("PASS AstrBot handler registration, no empty call, task extraction and error path")


asyncio.run(test())
