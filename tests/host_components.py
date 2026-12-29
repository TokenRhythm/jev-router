"""Run with lfx installed after scripts/export-components.py. No network."""
import asyncio
import importlib.util
import json
from pathlib import Path
import sys
from types import SimpleNamespace
from unittest.mock import AsyncMock, Mock, patch
from zipfile import ZipFile
import tempfile


def load(name, file):
    spec = importlib.util.spec_from_file_location(name, file)
    module = importlib.util.module_from_spec(spec)
    sys.modules[name] = module
    spec.loader.exec_module(module)
    return module


def setup(module):
    request = Mock()
    response = request.return_value.getresponse.return_value
    response.status = 200
    response.read.return_value = b'{"model":"NeoHorse-Jev-4B","answers":{"route":{"choice":"c2","probabilities":{"c0":0,"c1":0,"c2":1,"c3":0}}}}'
    module.HTTPSConnection = request


flow = load("flow", "artifacts/jev-router-langflow.py")
setup(flow)
node = flow.JevRouterComponent(api_key="fixture", task="debug")
assert node.select_tier().text == "c2"
assert flow.HTTPSConnection.return_value.request.call_args.args[3]["Authorization"] == "Bearer fixture"
print("PASS Langflow component, credential and Message output")

with tempfile.TemporaryDirectory() as folder, patch.dict("os.environ", TOKENRHYTHM_API_KEY="fixture"):
    with ZipFile("artifacts/jev-router-comfyui.zip") as archive:
        archive.extractall(folder)
    comfy = load("comfy", Path(folder) / "jev_router/__init__.py")
    setup(comfy.client)
    node = comfy.NODE_CLASS_MAPPINGS["TokenRhythmJevTier"]()
    assert node.INPUT_TYPES()["required"]["task"][0] == "STRING"
    assert node.classify("hello") == ("c2",)
    print("PASS ComfyUI unpack, registration and text output")


async def check_pipe():
    artifact = Path("artifacts/jev-router-webui-0.2.1")
    item, = json.loads(Path(str(artifact) + ".json").read_text())
    assert set(item) == {"id", "name", "content", "meta"}
    assert item["id"] == "jev_router"
    assert item["content"] == Path(str(artifact) + ".py").read_text() == Path("artifacts/jev-router-webui.py").read_text()
    module = load("webui", "artifacts/jev-router-webui.py")
    pipe = module.Pipe()
    pipe.valves.FAST_MODEL = "a"
    pipe.valves.DEEP_MODEL = "b"
    user = object()
    stream = object()
    send = AsyncMock(return_value=stream)
    users = SimpleNamespace(get_user_by_id=AsyncMock(return_value=user))
    modules = {"open_webui.models.users": SimpleNamespace(Users=users),
               "open_webui.utils.chat": SimpleNamespace(generate_chat_completion=send)}
    request = SimpleNamespace(app=SimpleNamespace(state=SimpleNamespace(MODELS={"a":{"id":"a"}, "b":{"id":"b"}})))
    body = {"model":"auto","messages":[{"role":"system","content":"private"},{"role":"user","content":"hello"}],"stream":True}
    module.decide = Mock(return_value={"tier":"c2"})
    with patch.dict(sys.modules, modules):
        assert await pipe.pipe(body, {"id":"test"}, request) is stream
        send.assert_awaited_once_with(request, {**body,"model":"b"}, user)
        assert body["model"] == "auto"
        pipe.valves.FAST_MODEL = "auto"
        try:
            await pipe.pipe(body, {"id":"test"}, request)
            raise AssertionError("recursive route allowed")
        except ValueError:
            pass
        module.decide.assert_called_once_with("hello", ("c0","c2"))
        pipe.valves.FAST_MODEL = "a"
        for kwargs in ({"__files__": ["x"]}, {"__tools__": {"x": True}},
                       {"__metadata__": {"tool_ids": ["x"]}},
                       {"__metadata__": {"user_message": {"files": ["x"]}}},
                       {"__metadata__": {"features": {"web_search": True}}}):
            try:
                await pipe.pipe(body, {"id": "test"}, request, **kwargs)
                raise AssertionError("unsupported metadata allowed")
            except ValueError:
                pass
        for extra in ({"files": ["x"]}, {"tool_calls": ["x"]}, {"content": "password=fixture"}):
            msg = {**body["messages"][-1], **extra}
            try:
                await pipe.pipe({**body, "messages": [msg]}, {"id": "test"}, request)
                raise AssertionError("unsupported input allowed")
            except ValueError:
                pass
        module.decide.assert_called_once()
        with patch.object(module.asyncio, "to_thread", side_effect=asyncio.CancelledError):
            try:
                await pipe.pipe(body, {"id":"test"}, request)
                raise AssertionError("cancellation lost")
            except asyncio.CancelledError:
                pass
        assert send.await_count == 1
    print("PASS Open WebUI simulated user, stream, recursion and cancellation")


asyncio.run(check_pipe())
