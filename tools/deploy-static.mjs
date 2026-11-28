#!/usr/bin/env node
// Deploy a static folder (index.html at its root) to a private Galon preview.
// Zero dependencies: Node 20+ and the `tar` command. The key comes from GALON_API_KEY (test key with deploy:create).
// It lives OUTSIDE the site folder on purpose: a static site publishes only web files (HTML, CSS, JS, images...).
//   node tools/deploy-static.mjs static-site   # from the root of this repository
//   node tools/deploy-static.mjs dist          # ./dist (Astro, Vite) or ./out (Next.js static export)
import { execFileSync } from "node:child_process";
import { createHash } from "node:crypto";
import { existsSync } from "node:fs";
import { join } from "node:path";

const dir = process.argv[2] || ".";
const key = process.env.GALON_API_KEY;
const api = "https://api.galon.ai/v1";
if (!key) throw new Error("Set GALON_API_KEY: a test key with deploy:create from https://cloud.galon.ai/cloud/keys");
if (!existsSync(join(dir, "index.html"))) throw new Error(`${dir}/index.html not found: build the site first.`);

const archive = execFileSync("tar", ["--exclude=./README*", "--exclude=./*.md", "-czf", "-", "-C", dir, "."],
  { maxBuffer: 26 * 1024 * 1024 });
// Same content, same key: running this script again never creates a second preview.
const idem = "site-" + createHash("sha256").update(archive).digest("hex").slice(0, 40);

async function call(method, path, idemKey, body, contentType) {
  const res = await fetch(api + path, {
    method,
    headers: {
      Authorization: "Bearer " + key, Accept: "application/json", "Idempotency-Key": idemKey, Prefer: "wait=20",
      ...(contentType ? { "Content-Type": contentType } : {}),
    },
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`${method} ${path}: ${res.status} ${JSON.stringify(data.detail ?? data)}`);
  return data;
}

let { journey } = await call("POST", "/deploy/archives", idem, archive, "application/gzip");
for (let i = 0; i < 20 && journey && !["ready", "failed"].includes(journey.status); i++) {
  const next = await call("POST", `/deploy/journeys/${encodeURIComponent(journey.id)}/resume`, `${idem}-step-${i}`);
  journey = next.journey ?? next;
}
console.log(JSON.stringify({ id: journey?.id, status: journey?.status, preview: journey?.preview?.url ?? null }, null, 2));
console.log("The preview is private: open it from the Galon console (Deploy, Visit) or make a share link there.");
