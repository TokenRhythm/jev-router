"""Run with python -m tests.host_hermes from a clean Hermes v1.1.0 SDK environment."""
import json
import os
from types import SimpleNamespace
from unittest.mock import Mock, patch

from ruamel.yaml import YAML
from hermes_sdk import ToolError

from adapters import hermes
from adapters.hermes import client


def check():
    profile = Mock()
    context = SimpleNamespace(services=SimpleNamespace(secrets=profile))
    with open("adapters/hermes/plugin.yaml", encoding="utf-8") as stream:
        manifest = YAML(typ="safe").load(stream)
    assert manifest["requires_hermes"] == ">=1.1.0"
    assert manifest["provides_tools"] == ["tokenrhythm_jev_route"]
    with patch.dict(os.environ, TOKENRHYTHM_API_KEY="outside-profile"), patch.object(client, "HTTPSConnection") as connect:
        profile.get.return_value = None
        assert isinstance(hermes.tokenrhythm_jev_route(context, "hello"), ToolError)
        connect.assert_not_called()
        profile.get.return_value = "test-profile"
        conn = connect.return_value
        resp = conn.getresponse.return_value
        resp.status = 200
        resp.read.return_value = json.dumps({"model": client.MODEL, "answers": {"route": {
            "choice": "c2", "probabilities": {"c0": 0, "c1": 0, "c2": 1, "c3": 0}}}}).encode()
        assert hermes.tokenrhythm_jev_route(context, "secret=hidden " + "x"*2000)["tier"] == "c2"
        connect.assert_called_once_with("tokenrhythm.studio", timeout=5)
        method, url, body, headers = conn.request.call_args.args
        assert (method, url) == ("POST", "/v1/decision")
        assert headers["Authorization"] == "Bearer test-profile"
        assert b"hidden" not in body and len(json.loads(body)["state"]["current_request"]) <= 1600
        resp.read.return_value = json.dumps({
            **json.loads(resp.read.return_value), "error": {"message": "upstream failure"}
        }).encode()
        assert isinstance(hermes.tokenrhythm_jev_route(context, "hello"), ToolError)
        assert conn.request.call_count == 2
        resp.status = 403
        assert isinstance(hermes.tokenrhythm_jev_route(context, "hello"), ToolError)
        assert conn.request.call_count == 3
    print("PASS Hermes active profile, four tiers, clipping, redaction, HTTP 200 error and 403 without retry")


if __name__ == "__main__":
    check()
