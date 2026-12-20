import json
import os
import socket
import subprocess
import time
from urllib.error import HTTPError
from urllib.request import Request, urlopen

import pytest


@pytest.fixture
def api(tmp_path):
    with socket.socket() as sock:
        sock.bind(("127.0.0.1", 0))
        port = sock.getsockname()[1]
    url = f"http://127.0.0.1:{port}"
    env = dict(os.environ, PORT=str(port), DB=str(tmp_path / "test.sqlite"))
    server = subprocess.Popen(["node", "server.cjs"], env=env)

    def send(op, token="", **data):
        req = Request(
            url + "/arena",
            json.dumps(dict(data, op=op)).encode(),
            {"Content-Type": "application/json", "Authorization": "Bearer " + token},
        )
        with urlopen(req, timeout=3) as response:
            return json.load(response)

    try:
        for _ in range(100):
            try:
                with urlopen(url, timeout=1):
                    break
            except OSError:
                time.sleep(0.05)
        yield send
    finally:
        server.terminate()
        server.wait(timeout=5)


def test_two_trainers(api):
    first = api("join", name="First")
    second = api("join", name="Second")
    a, b = first["token"], second["token"]
    assert api("sync", a)["peers"][0]["name"] == "Second"
    cards = first["s"]["cards"]
    others = second["s"]["cards"]
    x = next(iter(cards.keys() - others.keys()))
    y = next(iter(others.keys() - cards.keys()))
    api("invite", a, mode="trade", to="Second", id=int(x), want=int(y))
    key = api("sync", b)["invites"][0]["key"]
    offer = {"from": "First", "key": key}
    with pytest.raises(HTTPError):
        api("accept", a, **offer)
    assert x in api("accept", b, **offer)["s"]["cards"]
    updated = api("sync", a)["s"]
    assert y in updated["cards"] and x not in updated["cards"]
    assert updated["points"] == 10
    with pytest.raises(HTTPError):
        api("accept", b, **offer)
    api("invite", b, mode="battle", to="First", id=int(x))
    key = api("sync", a)["invites"][0]["key"]
    result = api("accept", a, id=int(y), **{"from": "Second", "key": key})
    assert result["result"]["x"] == int(x)
    assert "First" in api("sync", b)["s"]["history"][0]
    api("leave", b)
    assert not api("sync", a)["peers"]


def test_quiz_and_validation(api):
    token = api("join", name="Tester")["token"]
    q = api("ask", token, kind="type")["s"]["quiz"]
    assert "correct" not in q
    api("answer", token, answer=q["choices"][0])
    with pytest.raises(HTTPError):
        api("answer", token, answer=q["choices"][0])
    with pytest.raises(HTTPError):
        api("buy", token, points=500)
    with pytest.raises(HTTPError):
        api("sync", "invalid")


def test_daily_and_shop(api):
    token = api("join", name="Shopper")["token"]
    assert api("checkin", token)["s"]["points"] == 5
    with pytest.raises(HTTPError):
        api("checkin", token, daily=0)
    with pytest.raises(HTTPError):
        api("choose", token, id=25, points=999)
    assert api("sync", token)["s"]["points"] == 5
