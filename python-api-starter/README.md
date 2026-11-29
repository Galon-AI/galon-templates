# Python API starter (FastAPI) for Galon Cloud

**A FastAPI REST API template you can deploy by asking your AI, or with one command.** Python 3.10+, FastAPI and
Uvicorn, a notes resource with validation, pagination and search, OpenAPI docs at `/docs`, a `/health` route, CORS by
environment variable, pytest tests, and a `Procfile` that listens on `$PORT` as Galon Deploy expects.

[![MIT](https://img.shields.io/badge/license-MIT-D9B65C)](LICENSE) [![Deploy on Galon](https://img.shields.io/badge/deploy%20on-Galon-1A1812)](#deploy-on-galon)

## Run it

```bash
python3 -m venv .venv && . .venv/bin/activate
pip install -r requirements-dev.txt
uvicorn app.main:app --reload       # http://127.0.0.1:8000/docs
pytest -q
```

## Endpoints

| Method and path | What it does |
|---|---|
| `GET /health` | liveness, used by the platform |
| `GET /api/notes?limit=&offset=&q=` | list, newest first, with a text filter |
| `POST /api/notes` | create `{title, body}` (title 1 to 200 characters, body up to 5,000) |
| `GET /api/notes/{id}` | read |
| `PATCH /api/notes/{id}` | update some fields |
| `DELETE /api/notes/{id}` | delete |

Settings (environment variables): `ALLOWED_ORIGINS` (comma-separated origins allowed by CORS), `PORT` (given by the
platform). Notes live in memory (`app/store.py`): swap the store for a database to keep them across restarts, for
example Galon Backend PostgreSQL with its connection URL saved as a secret variable.

## Deploy on Galon

Galon Deploy runs this folder as a **server app**: `requirements.txt` and `Procfile` at the root, the app listening on
`PORT`. A deploy gives a private preview; production is a promotion that you approve.

Before the first server-app deploy, your Galon account email must be verified (sign in to the console with the email
link). Ask your AI what a server app costs before deploying (`get_pricing`).

### With your AI (Claude, ChatGPT, Cursor, VS Code, Codex...)

Connect Galon once (for example `claude mcp add --transport http galon https://api.galon.ai/v1/mcp`, or
[any client](https://cloud.galon.ai/cloud/docs/ai-assistants)), open this folder and ask:

```text
Deploy this FastAPI app to a Galon preview as a server app (requirements.txt, Procfile on PORT). Tell me first what it
costs, then give me the preview link and check /health.
```

The agent zips the folder (without `.venv` or tests caches), calls `deploy_archive`, then `advance_deploy` until the
preview is ready. The [Galon skills](https://github.com/Galon-AI/galon-skills) (`galon-deploy`, `galon-backend`) give
it the limits and the approval rules.

### With the CLI

```bash
pip install galon
galon login              # opens the browser: sign in, choose the project, Allow
galon deploy ./          # same as: galon deploy folder ./ (the app's root)
galon deploy list        # status of recent deploys
```

> One-click "deploy this repository" links are not available on Galon yet. Use the request or the commands above.

Docs: [cloud.galon.ai/cloud/docs](https://cloud.galon.ai/cloud/docs). Licence: MIT, GALON AI LTD.
