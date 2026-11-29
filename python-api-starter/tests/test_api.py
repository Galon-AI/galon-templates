import os
import socket
import subprocess
import sys
import time
import urllib.request

import pytest
from fastapi.testclient import TestClient

from app.main import app, store

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
client = TestClient(app)


@pytest.fixture(autouse=True)
def empty_store():
    store.clear()


def test_health():
    r = client.get("/health")
    assert r.status_code == 200 and r.json()["ok"] is True


def test_crud_cycle():
    r = client.post("/api/notes", json={"title": "  First  ", "body": "hello"})
    assert r.status_code == 201
    note = r.json()
    assert note["title"] == "First" and len(note["id"]) == 32

    assert client.get(f"/api/notes/{note['id']}").json()["body"] == "hello"

    r = client.patch(f"/api/notes/{note['id']}", json={"body": "changed"})
    assert r.status_code == 200 and r.json()["body"] == "changed" and r.json()["title"] == "First"

    assert client.delete(f"/api/notes/{note['id']}").status_code == 204
    assert client.get(f"/api/notes/{note['id']}").status_code == 404
    assert client.delete(f"/api/notes/{note['id']}").status_code == 404


def test_list_pagination_and_search():
    for i in range(5):
        client.post("/api/notes", json={"title": f"note {i}", "body": "galon" if i % 2 else ""})
    r = client.get("/api/notes", params={"limit": 2, "offset": 1})
    assert r.status_code == 200 and r.json()["total"] == 5 and len(r.json()["data"]) == 2
    assert client.get("/api/notes", params={"q": "GALON"}).json()["total"] == 2


@pytest.mark.parametrize("payload", [{}, {"title": ""}, {"title": "   "}, {"title": "x" * 201},
                                     {"title": "ok", "body": "x" * 5001}])
def test_validation(payload):
    assert client.post("/api/notes", json=payload).status_code == 422


def test_limits_on_query():
    assert client.get("/api/notes", params={"limit": 0}).status_code == 422
    assert client.get("/api/notes", params={"limit": 101}).status_code == 422


def test_store_full():
    saved, store.max_items = store.max_items, 1
    try:
        assert client.post("/api/notes", json={"title": "a"}).status_code == 201
        r = client.post("/api/notes", json={"title": "b"})
        assert r.status_code == 507 and r.json()["error"]["code"] == "store_full"
    finally:
        store.max_items = saved


def test_procfile_uses_port():
    with open(os.path.join(ROOT, "Procfile")) as fh:
        assert "--port $PORT" in fh.read()


def test_server_answers_on_its_port():
    """What Galon Deploy runs: uvicorn on the port it is given."""
    with socket.socket() as s:
        s.bind(("127.0.0.1", 0))
        port = s.getsockname()[1]
    proc = subprocess.Popen([sys.executable, "-m", "uvicorn", "app.main:app", "--host", "127.0.0.1", "--port", str(port)],
                            cwd=ROOT, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    try:
        for _ in range(50):
            try:
                with urllib.request.urlopen(f"http://127.0.0.1:{port}/health", timeout=1) as res:
                    assert res.status == 200
                    return
            except OSError:
                time.sleep(0.2)
        raise AssertionError("server did not answer /health")
    finally:
        proc.terminate()
        proc.wait(timeout=10)
