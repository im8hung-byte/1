/** Render calls GET /healthz before it will mark the service live. */
export default function healthz(event: { url: URL }, next: () => unknown) {
  if (event.url.pathname !== "/healthz") return next();
  return new Response(JSON.stringify({ ok: true, version: "5.0.0", db: "browser" }), {
    status: 200,
    headers: {
      "content-type": "application/json; charset=utf-8",
      "cache-control": "no-store",
    },
  });
}
