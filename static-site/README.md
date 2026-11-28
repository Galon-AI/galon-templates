# Static site

A plain HTML and CSS page, deployed to a private Galon preview. Works with any static build output (Astro `dist`, Next.js static export `out`, Vite `dist`).

[![Deploy to Galon](../.github/deploy-to-galon.svg)](https://cloud.galon.ai/cloud/signup)

**Ask your AI** (connected to the [Galon MCP server](https://github.com/Galon-AI/galon-mcp)):

> Deploy this folder on Galon and give me the preview link.

It calls `get_status`, `deploy_archive`, then `advance_deploy` until the preview is ready.

**Or from a terminal**, with the Galon CLI (sign in once in the browser, no key to copy):

```bash
pip install galon
galon login
galon init static-site ./site && galon deploy ./site
```

Or with Node 20+ and a test key with `deploy:create`, from the root of this repository:

```bash
export GALON_API_KEY="gln_test_..."
node tools/deploy-static.mjs static-site
```

Running it again with the same content returns the same preview. Bounds: `index.html` at the root, up to 512 files, 2 MiB per file. The preview is private: open it from the console (**Deploy › Visit**). Production on your own domain is a promotion that a person approves.
