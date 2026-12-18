import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { createApp } from "../src/servidor.ts";

let base = "";
const server = createApp();
before(async () => {
  await new Promise<void>(r => server.listen(0, "127.0.0.1", r));
  const addr = server.address() as { port: number };
  base = `http://127.0.0.1:${addr.port}`;
});
after(() => server.close());

test("health, demo and page respond", async () => {
  const h = await (await fetch(base + "/api/health")).json();
  assert.deepEqual(h, { ok: true, agente: "ara1885", porta: 18850 });
  const d = await (await fetch(base + "/api/demo")).json();
  assert.ok(Array.isArray(d.chart) && d.chart.length > 0);
  const html = await (await fetch(base + "/")).text();
  assert.ok(html.includes('data-lang="pt"') && html.includes('data-lang="es"'));
});
test("POST /api/organize analyzes and rejects bad input", async () => {
  const ok = await fetch(base + "/api/organize", { method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({"photos": [{"file": "IMG_0001.jpg", "day": "2026-12-10", "place": "Lisbon", "mb": 6.2, "backedUp": true}, {"file": "IMG_0002.jpg", "day": "2026-12-10", "place": "Lisbon", "mb": 5.8, "backedUp": false}, {"file": "IMG_0003.jpg", "day": "2026-12-11", "place": "Sintra", "mb": 7.1, "backedUp": false}]}) });
  assert.equal(ok.status, 200);
  const bad = await fetch(base + "/api/organize", { method: "POST",
    headers: { "Content-Type": "application/json" }, body: "{\"nope\":1}" });
  assert.equal(bad.status, 400);
});
