# Send an email

One transactional email through the Galon Mail API.

[![Deploy to Galon](../.github/deploy-to-galon.svg)](https://cloud.galon.ai/cloud/signup)

**Before you start:** add your sending domain in the console (**Mail › Sending domains**), create the DNS records it shows, and wait until it is `verified`. Real sending needs a **live** key with `mail:send`.

**Ask your AI:**

> Send a test email with Galon from hello@my-domain.com to me@example.com, then show me its status.

It calls `send_email` with an `idempotency_key`, then `get_email`.

**Or from a terminal:**

```bash
export GALON_API_KEY="gln_live_..."
export GALON_MAIL_FROM="hello@my-domain.com"
node send.mjs me@example.com
```

`202` means accepted for sending, not yet delivered: read the status with `GET /v1/emails/{id}`. Reuse the same `IDEMPOTENCY_KEY` when you retry: the email is never sent twice. Any SMTP client can also send through Galon (host `smtp.galon.ai`).
