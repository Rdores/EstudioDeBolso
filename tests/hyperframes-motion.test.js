import test from "node:test";
import assert from "node:assert/strict";
import { renderHyperFramesDocument } from "../studio/hyperframes-adapter.js";

const base = {
  schemaVersion: 1,
  id: "motion-test",
  name: "Motion test",
  locale: "pt-BR",
  settings: { width: 1080, height: 1920, fps: 30, durationMode: "auto" },
  scenes: [{ id: "opening", start: 2, duration: 4, source: "compositions/opening.html" }]
};

test("renders camera motion on the root timeline at the scene's global start time", () => {
  const project = structuredClone(base);
  project.scenes[0].effects = [{
    effectId: "yt-camera-move",
    start: 0.5,
    duration: 1.4,
    target: "scene",
    parameters: { zoom: 0.2, slideY: -40, tilt: 2, pan: -1 }
  }];
  const html = renderHyperFramesDocument(project);
  assert.match(html, /window\.__timelines\["main"\]\.to/);
  assert.match(html, /getElementById\("opening"\)/);
  assert.match(html, /"scale":1\.2/);
  assert.match(html, /"y":-40/);
  assert.match(html, /"rotationX":2/);
  assert.match(html, /"rotationY":-1/);
  assert.match(html, /, 2\.5\);/);
  assert.doesNotMatch(html, /window\.__timelines\["opening"\] =/);
});

test("rejects camera motion targeting nested selectors before composition mount", () => {
  const project = structuredClone(base);
  project.scenes[0].effects = [{ effectId: "yt-camera-move", target: ".hero" }];
  assert.throws(() => renderHyperFramesDocument(project), /composition host only/);
});

test("rejects effects that do not fit inside the scene", () => {
  const project = structuredClone(base);
  project.scenes[0].effects = [{ effectId: "yt-camera-move", start: 3, duration: 2 }];
  assert.throws(() => renderHyperFramesDocument(project), /fit inside scene opening/);
});

test("rejects catalog effects without a renderer implementation", () => {
  const project = structuredClone(base);
  project.scenes[0].effects = [{ effectId: "glitch" }];
  assert.throws(() => renderHyperFramesDocument(project), /unsupported render effect: glitch/);
});

test("rejects invalid camera parameters before generating HTML", () => {
  const project = structuredClone(base);
  project.scenes[0].effects = [{ effectId: "yt-camera-move", parameters: { notAParameter: 8 } }];
  assert.throws(() => renderHyperFramesDocument(project), /Unknown parameter/);
});

test("escapes script-breaking scene identifiers in generated JavaScript", () => {
  const project = structuredClone(base);
  project.scenes[0].id = "</script><script>alert(1)</script>";
  project.scenes[0].effects = [{ effectId: "yt-camera-move" }];
  const html = renderHyperFramesDocument(project);
  assert.ok(!html.includes('</script><script>alert(1)</script>'));
  assert.ok(html.includes("\\u003c/script\\u003e"));
});
