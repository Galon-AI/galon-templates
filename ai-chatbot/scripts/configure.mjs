#!/usr/bin/env node
// Point the page at your function:  node scripts/configure.mjs https://<name>.fn.galon.page
// Writes web/config.js. Only a Galon Function address (https://*.fn.galon.page) or a local address is accepted.
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";

export function functionUrl(input) {
  const u = new URL(String(input));
  const local = u.protocol === "http:" && (u.hostname === "127.0.0.1" || u.hostname === "localhost");
  const galon = u.protocol === "https:" && /^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?\.fn\.galon\.page$/.test(u.hostname);
  if (!local && !galon) throw new Error("expected https://<name>.fn.galon.page or http://127.0.0.1:<port>");
  return u.origin;
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  try {
    const origin = functionUrl(process.argv[2] || "");
    const target = new URL("../web/config.js", import.meta.url);
    writeFileSync(target, `window.CHATBOT_CONFIG = { functionUrl: ${JSON.stringify(origin)} };\n`);
    console.log("web/config.js now points to " + origin);
  } catch (err) {
    console.error("configure: " + err.message);
    process.exit(2);
  }
}
