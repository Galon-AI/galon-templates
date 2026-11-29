# AI chatbot template (Galon Functions + Galon AI)

**An open-source AI chatbot you can deploy by asking your AI.** A static chat page, and a small serverless API (a
Galon Function) that calls Galon AI chat completions with your key kept server-side. No framework, no dependency,
Node 20+ for the tests.

[![MIT](https://img.shields.io/badge/license-MIT-D9B65C)](LICENSE) [![Deploy on Galon](https://img.shields.io/badge/deploy%20on-Galon-1A1812)](#deploy-on-galon)

## What is inside

| Path | What it does |
|---|---|
| `function/chat.js` | the API: `POST /api/chat`, `GET /api/health`, CORS, input limits, 18 s timeout, clear error codes |
| `web/` | the chat page (`index.html`, `app.js`, `style.css`, `config.js`, `_headers` with a strict CSP) |
| `scripts/configure.mjs` | points the page at your function address |
| `test/chat.test.mjs` | tests of the API and the page (`npm test`) |

Safety built in: the user cannot send a `system` message; at most 20 messages of 4,000 characters; the request body is
capped; upstream errors are mapped to short codes and never echoed; the page writes text with `textContent` only.

## Settings (project variables)

| Name | Kind | Value |
|---|---|---|
| `AI_API_KEY` | **secret** | a Galon API key with the `ai:inference` scope. You paste it in the console (Project > Variables); never put it in code or give it to your AI |
| `AI_MODEL` | public | a model id from `list_ai_models` / `GET /v1/ai/models` |
| `ALLOWED_ORIGINS` | public | your site, e.g. `https://my-bot.galon.page,https://*.galon.page` |
| `SYSTEM_PROMPT` | public, optional | the assistant's instructions |
| `MAX_TOKENS` | public, optional | output cap per reply (default 512, at most 2048) |

A function reads its variables when it is deployed: set them first, or deploy again after a change.

**Cost**: every reply is billed per token from your project's prepaid balance (there is no free AI usage). Ask your
AI for the price of the model first (`get_pricing`), and keep a spending cap on the key.

## Deploy on Galon

### With your AI (Claude, ChatGPT, Cursor, VS Code, Codex...)

Connect Galon once (for example `claude mcp add --transport http galon https://api.galon.ai/v1/mcp`, or
[any client](https://cloud.galon.ai/cloud/docs/ai-assistants)), open this folder and ask:

```text
Deploy this chatbot on Galon: tell me the price of the model first, set AI_MODEL and ALLOWED_ORIGINS, ask me to paste
AI_API_KEY as a secret, deploy function/chat.js as the function "chatbot", configure the page with its address,
then deploy web/ to a preview and check /api/health.
```

What happens, and what you do:

1. The agent uploads `function/chat.js` and asks for the deploy: you get a **Galon approval page** and approve it.
   The agent never approves for you.
2. You create the key (console > Keys, scope `ai:inference`) and paste it as the secret `AI_API_KEY` on the page the
   agent gives you.
3. The agent runs `node scripts/configure.mjs https://<name>.fn.galon.page` and deploys `web/` to a free private preview.
4. For a public site, ask it to promote the preview to production: another approval page.

The [Galon skills](https://github.com/Galon-AI/galon-skills) (`galon-backend`, `galon-ai`, `galon-deploy`) give
your agent the limits and the approval rules.

### With the CLI

```bash
pip install galon && galon login
galon functions upload-function-source --body-file function/chat.js --content-type application/javascript
galon functions deploy-function --body '{"name":"chatbot","source_ref":"art_...","source_sha256":"...","environment":"test","compatibility_date":"2026-11-01"}' --wait
galon secrets set AI_API_KEY          # opens the console: you paste the key there
node scripts/configure.mjs https://<name>.fn.galon.page
galon deploy ./web
```

> One-click "deploy this repository" links are not available on Galon yet. Use the request or the commands above.

## Limits to know

- A Galon Function answer is cut at about 20 s and is not streamed: keep `MAX_TOKENS` moderate.
- A preview page may call `https://*.fn.galon.page` only; the production CSP comes from `web/_headers`.

## Run the tests

```bash
npm test
```

Docs: [cloud.galon.ai/cloud/docs](https://cloud.galon.ai/cloud/docs). Licence: MIT, GALON AI LTD.
