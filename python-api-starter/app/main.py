"""Python API starter: FastAPI on Galon Deploy (a server app listening on $PORT)."""
import os

from fastapi import FastAPI, HTTPException, Query, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel, Field

from .store import MemoryStore

VERSION = "1.0.0"

app = FastAPI(title="Python API starter", version=VERSION,
              description="A small REST API (notes) ready to deploy on Galon Cloud.")

origins = [o.strip() for o in os.environ.get("ALLOWED_ORIGINS", "").split(",") if o.strip()]
if origins:
    app.add_middleware(CORSMiddleware, allow_origins=origins, allow_methods=["GET", "POST", "PATCH", "DELETE"],
                       allow_headers=["Content-Type", "Authorization"])

store = MemoryStore()


class NoteIn(BaseModel):
    title: str = Field(min_length=1, max_length=200)
    body: str = Field(default="", max_length=5000)


class NotePatch(BaseModel):
    title: str | None = Field(default=None, min_length=1, max_length=200)
    body: str | None = Field(default=None, max_length=5000)


class Note(NoteIn):
    id: str
    created_at: str
    updated_at: str


class NoteList(BaseModel):
    data: list[Note]
    total: int
    limit: int
    offset: int


@app.exception_handler(OverflowError)
async def store_full(_: Request, exc: OverflowError):
    return JSONResponse(status_code=507, content={"error": {"code": "store_full", "message": str(exc)}})


@app.get("/health")
def health():
    return {"ok": True, "version": VERSION}


@app.get("/api/notes", response_model=NoteList)
def list_notes(limit: int = Query(20, ge=1, le=100), offset: int = Query(0, ge=0),
               q: str | None = Query(None, max_length=100)):
    items, total = store.list(limit, offset, q)
    return {"data": items, "total": total, "limit": limit, "offset": offset}


@app.post("/api/notes", response_model=Note, status_code=201)
def create_note(note: NoteIn):
    title = note.title.strip()
    if not title:
        raise HTTPException(status_code=422, detail={"code": "title_empty"})
    return store.create(title, note.body)


@app.get("/api/notes/{note_id}", response_model=Note)
def get_note(note_id: str):
    note = store.get(note_id)
    if note is None:
        raise HTTPException(status_code=404, detail={"code": "note_not_found"})
    return note


@app.patch("/api/notes/{note_id}", response_model=Note)
def update_note(note_id: str, patch: NotePatch):
    note = store.update(note_id, patch.model_dump())
    if note is None:
        raise HTTPException(status_code=404, detail={"code": "note_not_found"})
    return note


@app.delete("/api/notes/{note_id}", status_code=204)
def delete_note(note_id: str):
    if not store.delete(note_id):
        raise HTTPException(status_code=404, detail={"code": "note_not_found"})
