#!/usr/bin/env node
// Create a Galon Search index, add documents, then search it. Node 20+, no dependency.
// GALON_API_KEY: a key with search:write and search:query (https://cloud.galon.ai/cloud/keys).
//   node search.mjs "blue shoes"
import { readFileSync } from "node:fs";

const key = process.env.GALON_API_KEY;
const api = "https://api.galon.ai/v1";
const index = "products";
const q = process.argv[2] || "blue shoes";
if (!key) throw new Error("Set GALON_API_KEY: a key with search:write and search:query.");

async function call(method, path, body, idemKey) {
  const res = await fetch(api + path, {
    method,
    headers: {
      Authorization: "Bearer " + key, Accept: "application/json", "Content-Type": "application/json",
      ...(idemKey ? { "Idempotency-Key": idemKey } : {}),
    },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
  const data = await res.json().catch(() => ({}));
  return { ok: res.ok, status: res.status, data };
}

// 1. The index (created once; the same Idempotency-Key and fields replay the same answer).
const created = await call("POST", "/search/indexes", {
  name: index,
  language: "en",
  fields: [
    { name: "title", type: "text", weight: 2 },
    { name: "description", type: "text" },
    { name: "category", type: "keyword", filterable: true, facetable: true },
  ],
}, "create-index-products-v1");
if (!created.ok && created.status !== 409) throw new Error(`create index: ${created.status} ${JSON.stringify(created.data)}`);

// 2. The documents (up to 1,000 per call; an existing id is replaced).
const documents = JSON.parse(readFileSync(new URL("./products.json", import.meta.url), "utf8"));
const added = await call("POST", `/search/indexes/${index}/documents`, { documents }, "add-products-v1");
if (!added.ok) throw new Error(`add documents: ${added.status} ${JSON.stringify(added.data)}`);

// 3. The query.
const found = await call("POST", `/search/indexes/${index}/query`, { q, facets: ["category"] });
if (!found.ok) throw new Error(`query: ${found.status} ${JSON.stringify(found.data)}`);
console.log(JSON.stringify(found.data, null, 2));
