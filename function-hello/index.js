// A Galon Function: a JavaScript ES module with a default export.
// It answers at its own HTTPS address (<name>-<project>.fn.galon.page, or the address you choose).
export default {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    const name = url.searchParams.get("name") || "world";
    return new Response(JSON.stringify({ hello: name, at: new Date().toISOString() }), {
      headers: {
        "content-type": "application/json; charset=utf-8",
        "access-control-allow-origin": "*",
      },
    });
  },
};
