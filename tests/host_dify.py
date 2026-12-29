"""Test the packaged tool with the official SDK in a clean working directory."""
import sys
import json
from pathlib import Path
from unittest.mock import patch

sys.path.insert(0, str(Path.cwd()))
import main
import jev_router
from tools.jev_router import JevRouterTool
from provider.jev_router import JevRouterProvider
from dify_plugin.errors.tool import ToolProviderCredentialValidationError

assert main.plugin
key = 'sk_' + 'fixture-only'
provider = JevRouterProvider()
provider.validate_credentials({"api_key": key})
try:
    provider.validate_credentials({"api_key": " "})
    raise AssertionError("empty credentials accepted")
except ToolProviderCredentialValidationError:
    pass
tool = JevRouterTool.from_credentials({"api_key": key})
with patch.object(jev_router, "HTTPSConnection") as connect:
    conn = connect.return_value
    response = conn.getresponse.return_value
    response.status = 200
    response.read.return_value = json.dumps({"model": jev_router.MODEL, "answers": {"route": {
        "choice": "c2", "probabilities": {"c0": .1, "c2": .9}}}}).encode()
    params = {"task": "debug a race password=private", "tiers": "c0,c2"}
    messages = list(tool.invoke(params))
    assert len(messages) == 2 and messages[0].message.text == "c2"
    assert messages[1].message.json_object["tier"] == "c2"
    connect.assert_called_once_with("tokenrhythm.studio", timeout=5)
    method, path, body, headers = conn.request.call_args.args
    assert method == "POST" and path == "/v1/decision"
    assert headers["Authorization"] == "Bearer " + key and b"private" not in body
    mixed = json.loads(response.read.return_value)
    mixed["error"] = {"message": "private"}
    response.read.return_value = json.dumps(mixed).encode()
    try:
        list(tool.invoke(params))
        raise AssertionError("HTTP 200 with an error selected a model")
    except ValueError as e:
        assert "INVALID_RESPONSE" in str(e) and "private" not in str(e)
    for status in (401, 402, 403, 429, 503):
        response.status = status
        response.read.return_value = b'MODEL_RECHARGE_REQUIRED private'
        try:
            list(tool.invoke(params))
            raise AssertionError("HTTP error treated as success")
        except ValueError as e:
            assert "private" not in str(e) and key not in str(e)
            assert ("MODEL_RECHARGE_REQUIRED" if status == 403 else str(status)) in str(e)
    assert conn.request.call_count == 7
print("PASS Dify manifest, credentials, outputs, redaction, mixed HTTP 200 and five HTTP errors")
