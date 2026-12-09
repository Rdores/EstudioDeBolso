import test from "node:test";
import assert from "node:assert/strict";
import { applyMotionEffects, getSupportedMotionEffects } from "../studio/gsap-motion-renderer.js";
import { resolveEffectConfig } from "../studio/motion-engine.js";

function instance(effectId, instanceId, target, start = 0, end = null, overrides = {}) {
  return { instanceId, target, start, end, config: resolveEffectConfig(effectId, overrides) };
}

test("renderer delegates camera move to the HyperFrames helper with timing and config", () => {
  const calls = [];
  const timeline = { to() {} };
  const target = { id: "hero" };
  const result = applyMotionEffects({
    timeline,
    effects: [instance("yt-camera-move", "punch", "#hero", 2, 3.5, { zoom: 0.2 })],
    helpers: { ytCameraMove: (...args) => calls.push(args) },
    resolveTarget: (selector) => selector === "#hero" ? target : null,
  });
  assert.deepEqual(result.applied, ["punch"]);
  assert.equal(calls.length, 1);
  assert.equal(calls[0][0], timeline);
  assert.equal(calls[0][1], target);
  assert.equal(calls[0][2], 2);
  assert.equal(calls[0][3].zoom, 0.2);
  assert.equal(calls[0][3].dur, 1.5);
});

test("renderer delegates camera shake with timeline offset and bounded settings", () => {
  const calls = [];
  const timeline = { to() {} };
  const target = { id: "rig" };
  const result = applyMotionEffects({
    timeline,
    effects: [instance("camera-shake", "shake", "#rig", 1, 4, { shakeIntensity: 1.4, shakeRotation: false })],
    helpers: { cameraShake: (...args) => calls.push(args) },
    resolveTarget: () => target,
  });
  assert.deepEqual(result.applied, ["shake"]);
  assert.equal(calls[0][0], timeline);
  assert.equal(calls[0][1], target);
  assert.equal(calls[0][2].at, 1);
  assert.equal(calls[0][2].duration, 3);
  assert.equal(calls[0][2].intensity, 1.4);
  assert.equal(calls[0][2].rotation, false);
});

test("unsupported catalog effects are reported, not falsely rendered", () => {
  const result = applyMotionEffects({
    timeline: { to() {} },
    effects: [instance("glitch", "glitch", "#scene")],
    helpers: {},
    resolveTarget: () => ({})
  });
  assert.deepEqual(result.applied, []);
  assert.deepEqual(result.unsupported, ["glitch"]);
});

test("renderer fails clearly when a target or required helper is missing", () => {
  assert.throws(() => applyMotionEffects({
    timeline: { to() {} },
    effects: [instance("yt-camera-move", "move", "#missing")],
    helpers: { ytCameraMove() {} },
    resolveTarget: () => null
  }), /was not found/);

  assert.throws(() => applyMotionEffects({
    timeline: { to() {} },
    effects: [instance("camera-shake", "shake", "#rig")],
    helpers: {},
    resolveTarget: () => ({})
  }), /cameraShake.*not available/);
});

test("supported effects are explicit", () => {
  assert.deepEqual(getSupportedMotionEffects(), ["yt-camera-move", "camera-shake"]);
});
