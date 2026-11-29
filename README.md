# Galon templates

[![License: MIT](https://img.shields.io/badge/license-MIT-D9B65C)](LICENSE) [![Works with Claude | ChatGPT | Cursor | VS Code](https://img.shields.io/badge/works%20with-Claude%20%7C%20ChatGPT%20%7C%20Cursor%20%7C%20VS%20Code-1A1812)](https://cloud.galon.ai/mcp) [![MCP](https://img.shields.io/badge/MCP-server-D9B65C)](https://cloud.galon.ai/mcp.md) [![Start free](https://img.shields.io/badge/start-free-1A1812)](https://cloud.galon.ai/cloud/signup)

**Your AI deploys for you.** Small templates that an AI assistant (Claude, ChatGPT, Cursor, VS Code…) deploys on Galon Cloud in one request, through the [Galon MCP server](https://github.com/Galon-AI/galon-mcp). Each one also deploys from a terminal with a short Node script.

[![Deploy to Galon](.github/deploy-to-galon.svg)](https://cloud.galon.ai/cloud/signup)

| Template | What it shows | Ask your AI |
|---|---|---|
| [`static-site`](static-site) | A static site as a private preview | "Deploy this folder on Galon and give me the preview link." |
| [`function-hello`](function-hello) | A JavaScript function at its own HTTPS address | "Deploy index.js as a Galon function called hello." |
| [`send-email`](send-email) | One email through the Galon Mail API | "Send a test email with Galon from hello@my-domain.com." |
| [`search-index`](search-index) | A full-text search index of your own records | "Index products.json in Galon Search and find 'blue shoes'." |
| [`react-starter`](react-starter) | A React 19 + Vite app with tests and a strict security policy | "Build this React app and deploy it on Galon." |
| [`python-api-starter`](python-api-starter) | A FastAPI REST API with tests, ready for a server app | "Deploy this FastAPI API on Galon and give me its address." |
| [`ai-chatbot`](ai-chatbot) | A chat page and a Galon Function that calls Galon AI | "Deploy this chatbot on Galon with a spending cap." |
| [`django-coming-soon`](django-coming-soon) | Python apps (Django, FastAPI, Flask) | Coming soon |

## Get started

1. Create a Galon account: **[cloud.galon.ai/cloud/signup](https://cloud.galon.ai/cloud/signup)**.
2. Connect your AI once ([setup for every client](https://cloud.galon.ai/mcp)), for example in Claude Code:

   ```bash
   claude mcp add --transport http galon https://api.galon.ai/v1/mcp
   ```

3. Open a template folder in your AI and paste the request from the table.

Prefer the terminal? Each template has a script that reads a key from `GALON_API_KEY` (create a **test** key at [cloud.galon.ai/cloud/keys](https://cloud.galon.ai/cloud/keys)). Node 20 or later, no dependency.

## From GitHub

You can also connect a GitHub repository in the console (**Deploy › Import from GitHub**): each commit then builds a private preview.

> About the button: it opens the Galon sign-up page. A one-click "deploy this repository" link is not available yet.

## Good to know

- Previews are private: open them from the console (**Visit**) or with a share link made there.
- Going to production, publishing a function, making files public and deleting things wait for a person's approval when your AI is connected by sign-in.
- Never put a key in a prompt, an issue or a commit.

Docs: [cloud.galon.ai/cloud/docs](https://cloud.galon.ai/cloud/docs) · For language models: [cloud.galon.ai/llms.txt](https://cloud.galon.ai/llms.txt) · Licence: MIT
