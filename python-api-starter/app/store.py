"""Notes storage. The in-memory store keeps the starter dependency-free; replace it with a database
(for example Galon Backend PostgreSQL, reading DATABASE_URL from the environment) behind the same methods."""
import threading
import uuid
from datetime import datetime, timezone


class MemoryStore:
    def __init__(self, max_items=10_000):
        self._items = {}
        self._lock = threading.Lock()
        self.max_items = max_items

    def clear(self):
        with self._lock:
            self._items.clear()

    def list(self, limit, offset, q=None):
        with self._lock:
            items = sorted(self._items.values(), key=lambda n: n["created_at"], reverse=True)
        if q:
            ql = q.lower()
            items = [n for n in items if ql in n["title"].lower() or ql in n["body"].lower()]
        return items[offset:offset + limit], len(items)

    def get(self, note_id):
        with self._lock:
            return self._items.get(note_id)

    def create(self, title, body):
        now = datetime.now(timezone.utc).isoformat()
        note = {"id": uuid.uuid4().hex, "title": title, "body": body, "created_at": now, "updated_at": now}
        with self._lock:
            if len(self._items) >= self.max_items:
                raise OverflowError("store is full")
            self._items[note["id"]] = note
        return dict(note)

    def update(self, note_id, fields):
        with self._lock:
            note = self._items.get(note_id)
            if note is None:
                return None
            note.update({k: v for k, v in fields.items() if v is not None})
            note["updated_at"] = datetime.now(timezone.utc).isoformat()
            return dict(note)

    def delete(self, note_id):
        with self._lock:
            return self._items.pop(note_id, None) is not None
