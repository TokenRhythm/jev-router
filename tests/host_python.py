import json
import os
from unittest.mock import patch
import llm
from langchain_core.messages import HumanMessage
from langchain_core.language_models.fake_chat_models import FakeListChatModel
import jev_router
from jev_router.langchain import jev_router as router

os.environ.update(TOKENRHYTHM_API_KEY="fixture", JEV_C0="fast", JEV_C2="deep")
for key in ("JEV_C1", "JEV_C3"):
    os.environ.pop(key, None)
with patch.object(jev_router, "HTTPSConnection") as connect:
    conn = connect.return_value
    response = conn.getresponse.return_value
    response.status = 200
    response.read.return_value = json.dumps({"model": jev_router.MODEL, "answers": {"route": {
        "choice": "c2", "probabilities": {"c0": .1, "c2": .9}}}}).encode()
    middleware = router({k: FakeListChatModel(responses=[k]) for k in ("c0", "c2")})
    state = middleware.before_agent({"messages": [HumanMessage("debug password=confidential")]}, None)
    assert state["model_route"].choice == "c2"
    assert b"confidential" not in conn.request.call_args.args[2]
    print("PASS LangChain Python model router")
    class Physical(llm.Model):
        def __init__(self, key):
            self.model_id = key
        def execute(self, prompt, stream, response, conversation):
            yield self.model_id + ":" + prompt.prompt
    virtual = llm.get_model("jev-auto")
    with patch("llm.get_model", side_effect=Physical):
        assert virtual.prompt("debug").text() == "deep:debug"
    assert conn.request.call_count == 2
    print("PASS LLM CLI model registration and dispatch")
    response.read.return_value = json.dumps({
        **json.loads(response.read.return_value), "error": {"message": "upstream failure"}
    }).encode()
    try:
        jev_router.decide("debug", ("c0", "c2"))
    except jev_router.JevError as exc:
        assert str(exc) == "INVALID_RESPONSE"
    else:
        raise AssertionError("HTTP 200 error must stop model selection")
    print("PASS error envelope on HTTP 200")
