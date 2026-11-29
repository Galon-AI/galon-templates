# React starter (Vite) for Galon Cloud

**A React + Vite starter you can deploy in one command, or by asking your AI.** React 19, Vite 6, Vitest and Testing
Library, a small task app with filters and local persistence, a strict `_headers` security policy for production, and
nothing else to remove.

[![MIT](https://img.shields.io/badge/license-MIT-D9B65C)](LICENSE) [![Deploy on Galon](https://img.shields.io/badge/deploy%20on-Galon-1A1812)](#deploy-on-galon)

## Run it

```bash
npm install
npm run dev      # http://localhost:5173
npm test         # Vitest + Testing Library (jsdom)
npm run build    # static files in dist/
```

Node 20 or later.

## What is inside

| Path | What it does |
|---|---|
| `src/App.jsx` | the app: add, complete, filter and remove tasks |
| `src/storage.js` | local persistence (swap it for your API) |
| `src/App.test.jsx` | behaviour tests |
| `public/_headers` | production security headers (CSP, nosniff, frame denial) |
| `vite.config.js` | build to `dist/`, tests in jsdom |

## Deploy on Galon

A preview deploy is free and private. Production (a public address) is a promotion that you approve.

### With your AI (Claude, ChatGPT, Cursor, VS Code, Codex...)

Connect Galon once (for example `claude mcp add --transport http galon https://api.galon.ai/v1/mcp`, or
[any client](https://cloud.galon.ai/cloud/docs/ai-assistants)), open this folder and ask:

```text
Build this React app (npm run build) and deploy the dist folder to a Galon preview. Give me the preview link.
```

The agent calls `get_status`, then `deploy_archive` with the built files, then `advance_deploy` until it is ready.
For the AI side of the work, the [Galon skills](https://github.com/Galon-AI/galon-skills) (`galon-deploy`) tell it the
limits and the approval rules.

### With the CLI

```bash
pip install galon
galon login               # opens the browser: sign in, choose the project, Allow
npm run build
galon deploy ./dist       # prints the private preview address
```

### Open the preview

The preview is private: open it from the console (**Deploy > Visit**) or with the link your agent gives you. To make
it public, ask your AI "promote this preview to production" (live project): it sends you a Galon approval page, you
approve, and the site answers at `https://<name>.galon.page`.

> One-click "deploy this repository" links are not available on Galon yet. Use the request or the two commands above.

## Next steps

- Add an API: a Galon Function at `https://<name>.fn.galon.page` (the production CSP in `public/_headers` already
  allows `https://*.fn.galon.page`).
- Add accounts and data: Galon Backend (PostgreSQL, sign-in, row level security).
- Put large media in Galon Storage rather than in `public/`.

Docs: [cloud.galon.ai/cloud/docs](https://cloud.galon.ai/cloud/docs). Licence: MIT, GALON AI LTD.
