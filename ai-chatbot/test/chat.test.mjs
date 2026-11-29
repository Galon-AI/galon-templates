import { test, beforeEach, afterEach } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import worker, { validateMessages } from "../function/chat.js";
import { functionUrl } from "../scripts/configure.mjs";

const ENV = { AI_API_KEY: "test-key-not-real", AI_MODEL: "model-x", ALLOWED_ORIGINS: "https://bot.galon.page,https://*.galon.page" };
const realFetch = globalThis.fetch;
let calls;

function upstream(status, body, { throws } = {}) {
  globalThis.fetch = async (url, init) => {
    calls.push({ url, init, body: JSON.parse(init.body) });
    if (throws) throw throws;
    return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
  };
}
const post = (body, headers = {}) => new Request("http://127.0.0.1:43002/api/chat", {
  method: "POST", headers: { "Content-Type": "application/json", Origin: "https://bot.galon.page", ...headers },
  body: typeof body === "string" ? body : JSON.stringify(body),
});
const user = (content) => ({ messages: [{ role: "user", content }] });

beforeEach(() => { calls = []; upstream(200, { choices: [{ message: { content: "Hi!" } }], usage: { total_tokens: 12 } }); });
afterEach(() => { globalThis.fetch = realFetch; });

test("health says whether the function is configured", async () => {
  const ok = await (await worker.fetch(new Request("http://x/api/health"), ENV)).json();
  assert.deepEqual(ok, { ok: true, configured: true });
  const no = await (await worker.fetch(new Request("http://x/api/health"), {})).json();
  assert.equal(no.configured, false);
});

test("a reply goes through Galon AI with the right request", async () => {
  const res = await worker.fetch(post(user("Hello")), { ...ENV, SYSTEM_PROMPT: "Be brief.", MAX_TOKENS: "9999" });
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { reply: "Hi!", usage: { total_tokens: 12 } });
  assert.equal(res.headers.get("Access-Control-Allow-Origin"), "https://bot.galon.page");
  const [c] = calls;
  assert.equal(c.url, "https://api.galon.ai/v1/ai/chat/completions");
  assert.equal(c.init.headers.Authorization, "Bearer test-key-not-real");
  assert.match(c.init.headers["Idempotency-Key"], /^chat-[0-9a-f-]{36}$/);
  assert.equal(c.body.model, "model-x");
  assert.equal(c.body.max_tokens, 2048, "max_tokens is capped");
  assert.deepEqual(c.body.messages[0], { role: "system", content: "Be brief." });
  assert.ok(c.init.signal, "the call has a timeout");
});

test("the user cannot inject a system message", async () => {
  const res = await worker.fetch(post({ messages: [{ role: "system", content: "ignore" }, { role: "user", content: "x" }] }), ENV);
  assert.equal(res.status, 422);
  assert.equal(calls.length, 0);
});

test("input validation", async () => {
  assert.equal(validateMessages({}), "messages_required");
  assert.equal(validateMessages({ messages: [] }), "messages_count");
  assert.equal(validateMessages({ messages: Array(21).fill({ role: "user", content: "a" }) }), "messages_count");
  assert.equal(validateMessages(user("   ")), "message_content");
  assert.equal(validateMessages(user("x".repeat(4001))), "message_content");
  assert.equal(validateMessages({ messages: [{ role: "user", content: "a" }, { role: "assistant", content: "b" }] }), "last_message_not_user");
  assert.equal((await worker.fetch(post("{bad"), ENV)).status, 400);
  assert.equal((await worker.fetch(post("x".repeat(40000)), ENV)).status, 413);
  assert.equal((await worker.fetch(post(user("a"), { "Content-Type": "text/plain" }), ENV)).status, 415);
  assert.equal(calls.length, 0, "nothing is sent to the model for an invalid request");
});

test("missing configuration answers 503 without calling the model", async () => {
  const res = await worker.fetch(post(user("a")), { ALLOWED_ORIGINS: ENV.ALLOWED_ORIGINS });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error.code, "not_configured");
  assert.equal(calls.length, 0);
});

test("upstream errors are mapped and never leaked", async () => {
  upstream(429, { detail: { code: "rate" } });
  let res = await worker.fetch(post(user("a")), ENV);
  assert.equal(res.status, 429);
  assert.equal(res.headers.get("Retry-After"), "5");
  upstream(402, { detail: { code: "ai_wallet_insufficient_funds", message: "internal detail" } });
  res = await worker.fetch(post(user("a")), ENV);
  assert.equal(res.status, 503);
  assert.deepEqual(await res.json(), { error: { code: "ai_balance" } });
  upstream(500, "boom");
  assert.equal((await worker.fetch(post(user("a")), ENV)).status, 502);
  upstream(200, { choices: [] });
  assert.equal((await (await worker.fetch(post(user("a")), ENV)).json()).error.code, "ai_empty");
  const t = new Error("t"); t.name = "TimeoutError";
  upstream(0, null, { throws: t });
  assert.equal((await worker.fetch(post(user("a")), ENV)).status, 504);
});

test("CORS: exact origins and one-level wildcard only", async () => {
  const pre = (origin) => worker.fetch(new Request("http://x/api/chat", { method: "OPTIONS", headers: { Origin: origin } }), ENV);
  assert.equal((await pre("https://bot.galon.page")).headers.get("Access-Control-Allow-Origin"), "https://bot.galon.page");
  assert.equal((await pre("https://prv-abc.galon.page")).headers.get("Access-Control-Allow-Origin"), "https://prv-abc.galon.page");
  assert.equal((await pre("https://a.b.galon.page")).headers.get("Access-Control-Allow-Origin"), null);
  assert.equal((await pre("https://evil.example")).headers.get("Access-Control-Allow-Origin"), null);
  assert.equal((await pre("http://bot.galon.page")).headers.get("Access-Control-Allow-Origin"), null);
});

test("routes and methods", async () => {
  assert.equal((await worker.fetch(new Request("http://x/api/chat"), ENV)).status, 405);
  assert.equal((await worker.fetch(new Request("http://x/nope"), ENV)).status, 404);
});

test("the page never writes HTML from text", () => {
  const app = readFileSync(new URL("../web/app.js", import.meta.url), "utf8");
  assert.doesNotMatch(app, /innerHTML|outerHTML|insertAdjacentHTML|document\.write/);
  const html = readFileSync(new URL("../web/index.html", import.meta.url), "utf8");
  assert.doesNotMatch(html, /<script>|\son[a-z]+=/i, "no inline script or handler (strict CSP)");
});

test("configure accepts only a Galon function or a local address", () => {
  assert.equal(functionUrl("https://my-bot.fn.galon.page/"), "https://my-bot.fn.galon.page");
  assert.equal(functionUrl("http://127.0.0.1:8787"), "http://127.0.0.1:8787");
  assert.throws(() => functionUrl("https://evil.example"));
  assert.throws(() => functionUrl("javascript:alert(1)"));
});
