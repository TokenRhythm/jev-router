"""Exercise the installed Langflow bundle in isolation without network access."""
from importlib.metadata import distribution
import json
from unittest.mock import patch

from lfx.extension.loader import load_installed_extensions

import jev_router


def check():
    dist = distribution("tokenrhythm-jev-langflow")
    result, = load_installed_extensions([dist])
    assert not result.errors and not result.warnings
    entry, = result.components
    assert entry.extension_version == dist.version
    assert entry.bundle == "tokenrhythm" and entry.class_name == "JevRouterComponent"
    with patch.object(jev_router, "HTTPSConnection") as connect:
        node = entry.klass(api_key="fixture", task="debug password=confidential")
        conn = connect.return_value
        response = conn.getresponse.return_value
        response.status = 200
        payload = {"model": jev_router.MODEL, "answers": {"route": {
            "choice": "c2", "probabilities": {"c0": 0, "c1": 0, "c2": 1, "c3": 0}
        }}}
        response.read.return_value = json.dumps(payload).encode()
        assert node.select_tier().text == "c2"
        method, url, body, headers = conn.request.call_args.args
        assert (method, url) == ("POST", "/v1/decision")
        assert headers["Authorization"] == "Bearer fixture"
        assert b"confidential" not in body
        response.read.return_value = json.dumps({**payload, "error": {"message": "failed"}}).encode()
        try:
            node.select_tier()
        except jev_router.JevError as exc:
            assert str(exc) == "INVALID_RESPONSE"
        else:
            raise AssertionError("The component accepted a failed decision")
        assert conn.request.call_count == 2
    print("PASS Langflow discovery, redaction, tier selection and error rejection")


if __name__ == "__main__":
    check()
