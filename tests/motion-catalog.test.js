import test from "node:test";
import assert from "node:assert/strict";
import { MOTION_CATALOG, getMotionEffect, searchMotionEffects, validateMotionCatalog } from "../studio/motion-catalog.js";

test("catalog contains unique, valid effects", () => {
  assert.deepEqual(validateMotionCatalog(), []);
  assert.equal(MOTION_CATALOG.length, 12);
  assert.equal(new Set(MOTION_CATALOG.map((item) => item.id)).size, 12);
});

test("lookup returns an effect by stable id", () => {
  assert.equal(getMotionEffect("camera-shake").name, "Camera Shake");
  assert.equal(getMotionEffect("does-not-exist"), null);
});

test("search supports terms and category/kind filters", () => {
  assert.deepEqual(searchMotionEffects("flash", { category: "transitions" }).map((item) => item.id).sort(), ["editorial-flash-overlay", "flash-through-white"]);
  assert.equal(searchMotionEffects("", { kind: "component" }).length, 5);
  assert.equal(searchMotionEffects("caption").length, 2);
});

test("validator catches duplicate ids and unsafe paths", () => {
  const broken = { schemaVersion: 1, entries: [
    { ...MOTION_CATALOG[0] },
    { ...MOTION_CATALOG[1], id: MOTION_CATALOG[0].id, source: "compositions/../private.html" }
  ] };
  const errors = validateMotionCatalog(broken);
  assert.ok(errors.some((error) => error.includes("Duplicate effect id")));
  assert.ok(errors.some((error) => error.includes("safe compositions path")));
});
