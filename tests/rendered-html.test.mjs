import assert from "node:assert/strict";
import test from "node:test";

async function render() {
  const workerUrl = new URL("../dist/server/index.js", import.meta.url);
  workerUrl.searchParams.set("test", `${process.pid}-${Date.now()}`);
  const { default: worker } = await import(workerUrl.href);

  return worker.fetch(
    new Request("http://localhost/", { headers: { accept: "text/html" } }),
    { ASSETS: { fetch: async () => new Response("Not found", { status: 404 }) } },
    { waitUntil() {}, passThroughOnException() {} },
  );
}

test("server-renders the tic-tac-toe game", async () => {
  const response = await render();
  assert.equal(response.status, 200);
  assert.match(response.headers.get("content-type") ?? "", /^text\/html\b/i);

  const html = await response.text();
  assert.match(html, /<title>Tic Tac Toe — Settle the Score<\/title>/i);
  assert.match(html, /Two-player game/);
  assert.match(html, /Tic/);
  assert.match(html, /New round/);
  assert.match(html, /aria-label="Tic-tac-toe board"/);
  assert.doesNotMatch(html, /codex-preview|react-loading-skeleton/i);
});
