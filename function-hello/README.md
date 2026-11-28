# Function: hello

A Galon Function is a JavaScript ES module with a default `fetch` handler. It answers at its own HTTPS address on `fn.galon.page`.

[![Deploy to Galon](../.github/deploy-to-galon.svg)](https://cloud.galon.ai/cloud/signup)

**Ask your AI:**

> Deploy index.js as a Galon function called hello and give me its URL.

It calls `upload_function_source`, then `deploy_function`. When your AI is connected by sign-in, the deploy waits for your approval in the console (`request_approval`).

**Or from a terminal** (a key with `functions:deploy` and `job:read`):

```bash
export GALON_API_KEY="gln_test_..."
node deploy.mjs hello
curl "https://<the url printed>/?name=Ana"
```

Outbound calls from a function go to public HTTPS sites only. Variables and secrets are set by a person in the console (**Project › Variables**) and reach the function as `env.NAME`; never write a secret in the source.
