#!/usr/bin/env node
// Send one email with Galon Mail. Node 20+, no dependency.
// GALON_API_KEY: a LIVE key with mail:send. GALON_MAIL_FROM: an address on a domain verified in the console.
//   node send.mjs you@example.com
import { randomUUID } from "node:crypto";

const key = process.env.GALON_API_KEY;
const from = process.env.GALON_MAIL_FROM;
const to = process.argv[2];
if (!key || !from || !to) throw new Error("Set GALON_API_KEY and GALON_MAIL_FROM, then: node send.mjs <recipient>");

const res = await fetch("https://api.galon.ai/v1/emails", {
  method: "POST",
  headers: {
    Authorization: "Bearer " + key,
    "Content-Type": "application/json",
    "Idempotency-Key": process.env.IDEMPOTENCY_KEY || randomUUID(),   // reuse the same value if you retry
  },
  body: JSON.stringify({
    from_email: from,
    to: [to],
    subject: "Hello from Galon",
    text: "It works. This email was sent with the Galon Mail API.",
    html: "<p>It works. This email was sent with the <b>Galon Mail API</b>.</p>",
  }),
});
const data = await res.json().catch(() => ({}));
if (!res.ok) throw new Error(`${res.status} ${JSON.stringify(data.detail ?? data)}`);
console.log(JSON.stringify(data, null, 2));   // 202: accepted for sending (not yet delivered)
