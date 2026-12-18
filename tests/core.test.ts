import { test } from "node:test";
import assert from "node:assert/strict";
import { organize, demoAnalysis } from "../src/core.ts";

test("demo trip groups days/places and flags unbacked photos", () => {
  const d = demoAnalysis();
  assert.equal(d.totalPhotos, 342);
  assert.equal(d.days.length, 4);
  assert.equal(d.places.length, 4);
  assert.equal(d.unbacked, 96);
  assert.equal(d.risk, "high");
  assert.equal(d.bestDay, "2026-12-12");
  assert.ok(d.backupMinutes > 0);
  assert.equal(d.chart.length, 4);
});
test("fully backed batch is low risk", () => {
  const d = organize([{ file: "a.jpg", day: "2026-01-01", place: "X", mb: 5, backedUp: true }]);
  assert.equal(d.risk, "low"); assert.equal(d.unbacked, 0); assert.equal(d.backupMinutes, 0);
});
test("empty list is handled", () => {
  const d = organize([]);
  assert.equal(d.totalPhotos, 0); assert.equal(d.bestDay, null);
});
test("invalid entries throw", () => {
  assert.throws(() => organize([{ file: "a", day: "d", place: "p", mb: -1, backedUp: false }]));
  assert.throws(() => organize(null as never));
});
