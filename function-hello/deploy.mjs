#!/usr/bin/env node
// Upload index.js and deploy it as a Galon Function. Node 20+, no dependency.
// GALON_API_KEY: a key with functions:deploy and job:read (https://cloud.galon.ai/cloud/keys).
//   node deploy.mjs [function-name]
import { readFileSync } from "node:fs";
import { createHash } from "node:crypto";

const key = process.env.GALON_API_KEY;
const api = "https://api.galon.ai/v1";
const name = process.argv[2] || "hello";
if (!key) throw new Error("Set GALON_API_KEY: a key with functions:deploy and job:read.");
const source = readFileSync(new URL("./index.js", import.meta.url), "utf8");
const idem = "fn-" + name + "-" + createHash("sha256").update(source).digest("hex").slice(0, 32);

async function call(method, path, { body, type = "application/json", idemKey } = {}) {
  const res = await fetch(api + path, {
    method,
    headers: {
      Authorization: "Bearer " + key, Accept: "application/json",
      ...(body !== undefined ? { "Content-Type": type } : {}),
      ...(idemKey ? { "Idempotency-Key": idemKey } : {}),
    },
    body: body === undefined ? undefined : type === "application/json" ? JSON.stringify(body) : body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(data.detail ?? data)}`);
  return data;
}

const { environment } = await call("GET", "/tools");                 // test or live: the key's environment
const up = await call("POST", "/functions/sources", { body: source, type: "application/javascript", idemKey: idem + "-src" });
const src = up.source ?? up;
const dep = await call("POST", "/functions/deployments", {
  idemKey: idem + "-dep",
  body: { name, source_ref: src.source_ref, source_sha256: src.source_sha256, environment, compatibility_date: "2025-01-01" },
});
let job = dep.job ?? dep;
for (let i = 0; i < 30 && job?.id && !["succeeded", "failed", "done", "completed"].includes(job.status); i++) {
  await new Promise((r) => setTimeout(r, 2000));
  const j = await call("GET", `/functions/jobs/${encodeURIComponent(job.id)}`);
  job = j.job ?? j;
}
console.log(JSON.stringify({ job: job?.id, status: job?.status, url: dep.function?.url ?? job?.url ?? null }, null, 2));
