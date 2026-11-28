# Static site

A plain HTML and CSS page, deployed to a private Galon preview. Works with any static build output (Astro `dist`, Next.js static export `out`, Vite `dist`).

[![Deploy to Galon](../.github/deploy-to-galon.svg)](https://cloud.galon.ai/cloud/signup)

**Ask your AI** (connected to the [Galon MCP server](https://github.com/Galon-AI/galon-mcp)):

> Deploy this folder on Galon and give me the preview link.

It calls `get_status`, `deploy_archive`, then `advance_deploy` until the preview is ready.

**Or from a terminal** (a test key with `deploy:create`):

```bash
export GALON_API_KEY="gln_test_..."
node deploy.mjs            # or: node deploy.mjs dist
```

Running it again with the same content returns the same preview. Bounds: `index.html` at the root, up to 512 files, 2 MiB per file. The preview is private: open it from the console (**Deploy › Visit**). Production on your own domain is a promotion that a person approves.
