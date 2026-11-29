// Chat page: keeps the conversation in memory and calls the function's POST /api/chat.
// Text is always written with textContent (never as HTML).
(() => {
  const base = (window.CHATBOT_CONFIG && window.CHATBOT_CONFIG.functionUrl) || "";
  const log = document.getElementById("log");
  const form = document.getElementById("form");
  const input = document.getElementById("input");
  const send = document.getElementById("send");
  const status = document.getElementById("status");
  const history = [];
  const KEEP = 20;
  const MESSAGES = {
    not_configured: "The assistant is not configured yet (AI key or model missing).",
    ai_busy: "The assistant is busy. Try again in a few seconds.",
    ai_balance: "The assistant is unavailable right now.",
    ai_timeout: "The answer took too long. Try a shorter question.",
  };

  function bubble(role, text) {
    const li = document.createElement("li");
    li.className = role;
    li.textContent = text;
    log.appendChild(li);
    li.scrollIntoView({ block: "end" });
  }

  if (!base) status.textContent = "Run: node scripts/configure.mjs https://<name>.fn.galon.page";

  form.addEventListener("submit", async (event) => {
    event.preventDefault();
    const text = input.value.trim().slice(0, 4000);
    if (!text || !base) return;
    history.push({ role: "user", content: text });
    bubble("user", text);
    input.value = "";
    send.disabled = true;
    status.textContent = "Thinking...";
    try {
      const res = await fetch(base + "/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: history.slice(-KEEP) }),
      });
      const data = await res.json().catch(() => ({}));
      if (res.ok && typeof data.reply === "string") {
        history.push({ role: "assistant", content: data.reply.slice(0, 4000) });
        bubble("assistant", data.reply);
        status.textContent = "";
      } else {
        history.pop();
        const code = data && data.error && data.error.code;
        status.textContent = MESSAGES[code] || "Something went wrong (" + (code || res.status) + ").";
      }
    } catch {
      history.pop();
      status.textContent = "Network error. Check your connection and try again.";
    } finally {
      send.disabled = false;
      input.focus();
    }
  });
})();
