// AI chatbot API: a Galon Function (ES module) that calls Galon AI chat completions.
//
// Project variables (Galon console > Project > Variables), read at deploy time:
//   AI_API_KEY       SECRET: a Galon API key with the ai:inference scope (a person pastes it; never in code)
//   AI_MODEL         a model id from GET /v1/ai/models (list_ai_models)
//   ALLOWED_ORIGINS  comma-separated origins of your site, e.g. https://my-bot.galon.page,https://*.galon.page
//   SYSTEM_PROMPT    optional: the assistant's instructions
//   MAX_TOKENS       optional: output cap per reply (default 512, at most 2048)
//
// Galon Function answers are buffered and cut at about 20 s: the model call has an 18 s timeout and
// a bounded max_tokens. Every reply is billed per token from the project's prepaid balance.

const AI_BASE = "https://api.galon.ai/v1";
const MAX_BODY = 32 * 1024;
const MAX_MESSAGES = 20;
const MAX_CONTENT = 4000;
const TIMEOUT_MS = 18000;
const DEFAULT_SYSTEM = "You are a helpful, concise assistant. Answer in the user's language.";

function allowedOrigin(origin, env) {
  if (!origin) return null;
  for (const raw of String(env.ALLOWED_ORIGINS || "").split(",")) {
    const rule = raw.trim();
    if (!rule) continue;
    if (rule === origin) return origin;
    const m = /^https:\/\/\*\.([a-z0-9.-]+)$/.exec(rule);
    if (m && origin.startsWith("https://") && origin.endsWith("." + m[1])) {
      const label = origin.slice("https://".length, origin.length - m[1].length - 1);
      if (/^[a-z0-9](?:[a-z0-9-]*[a-z0-9])?$/.test(label)) return origin; // one level only
    }
  }
  return null;
}

function json(status, body, origin, extra = {}) {
  const headers = { "Content-Type": "application/json", "Cache-Control": "no-store", ...extra };
  if (origin) {
    headers["Access-Control-Allow-Origin"] = origin;
    headers["Vary"] = "Origin";
  }
  return new Response(JSON.stringify(body), { status, headers });
}

const fail = (status, code, origin, extra) => json(status, { error: { code } }, origin, extra);

export function validateMessages(body) {
  if (!body || !Array.isArray(body.messages)) return "messages_required";
  const msgs = body.messages;
  if (msgs.length < 1 || msgs.length > MAX_MESSAGES) return "messages_count";
  for (const m of msgs) {
    if (!m || (m.role !== "user" && m.role !== "assistant")) return "message_role";
    if (typeof m.content !== "string" || !m.content.trim() || m.content.length > MAX_CONTENT) return "message_content";
  }
  if (msgs[msgs.length - 1].role !== "user") return "last_message_not_user";
  return null;
}

async function chat(request, env, origin) {
  if (!env.AI_API_KEY || !env.AI_MODEL) return fail(503, "not_configured", origin);
  const type = request.headers.get("Content-Type") || "";
  if (!type.toLowerCase().startsWith("application/json")) return fail(415, "json_required", origin);
  const raw = await request.text();
  if (raw.length > MAX_BODY) return fail(413, "body_too_large", origin);
  let body;
  try {
    body = JSON.parse(raw);
  } catch {
    return fail(400, "json_invalid", origin);
  }
  const invalid = validateMessages(body);
  if (invalid) return fail(422, invalid, origin);

  const maxTokens = Math.min(Math.max(parseInt(env.MAX_TOKENS || "512", 10) || 512, 16), 2048);
  const payload = {
    model: env.AI_MODEL,
    max_tokens: maxTokens,
    messages: [{ role: "system", content: env.SYSTEM_PROMPT || DEFAULT_SYSTEM },
      ...body.messages.map((m) => ({ role: m.role, content: m.content }))],
  };
  let res;
  try {
    res = await fetch((env.AI_API_BASE || AI_BASE) + "/ai/chat/completions", {
      method: "POST",
      headers: {
        Authorization: "Bearer " + env.AI_API_KEY,
        "Content-Type": "application/json",
        "Idempotency-Key": "chat-" + crypto.randomUUID(),
      },
      body: JSON.stringify(payload),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch (err) {
    const timeout = err && (err.name === "TimeoutError" || err.name === "AbortError");
    return fail(timeout ? 504 : 502, timeout ? "ai_timeout" : "ai_unreachable", origin);
  }
  if (res.status === 429) return fail(429, "ai_busy", origin, { "Retry-After": "5" });
  if (res.status === 402) return fail(503, "ai_balance", origin); // the project balance or cap is used up
  if (!res.ok) return fail(502, "ai_error", origin);
  let data;
  try {
    data = await res.json();
  } catch {
    return fail(502, "ai_error", origin);
  }
  const reply = data && data.choices && data.choices[0] && data.choices[0].message && data.choices[0].message.content;
  if (typeof reply !== "string") return fail(502, "ai_empty", origin);
  return json(200, { reply, usage: data.usage || null }, origin);
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    const origin = allowedOrigin(request.headers.get("Origin"), env);
    if (request.method === "OPTIONS") {
      if (!origin) return new Response(null, { status: 204 });
      return new Response(null, {
        status: 204,
        headers: {
          "Access-Control-Allow-Origin": origin,
          "Access-Control-Allow-Methods": "GET, POST, OPTIONS",
          "Access-Control-Allow-Headers": "Content-Type",
          "Access-Control-Max-Age": "600",
          Vary: "Origin",
        },
      });
    }
    if (url.pathname === "/api/health" && request.method === "GET") {
      return json(200, { ok: true, configured: Boolean(env.AI_API_KEY && env.AI_MODEL) }, origin);
    }
    if (url.pathname === "/api/chat") {
      if (request.method !== "POST") return fail(405, "method_not_allowed", origin, { Allow: "POST" });
      return chat(request, env, origin);
    }
    return fail(404, "not_found", origin);
  },
};
