import test from "node:test";
import assert from "node:assert/strict";
import { renderHyperFramesDocument } from "../studio/hyperframes-adapter.js";

const project = {
  schemaVersion: 1, id: "test", name: "Test", locale: "pt-BR",
  settings: { width: 1920, height: 1080, fps: 60, durationMode: "auto", background: "#101010" },
  scenes: [
    { id: "intro", start: 0, duration: 3, source: "scenes/intro.html" },
    { id: "end", start: 3, duration: 2, source: "scenes/end.html" }
  ],
  audio: [{ src: "assets/music.mp3", start: 0 }]
};

test("exports settings and derives root duration", () => {
  const html = renderHyperFramesDocument(project);
  assert.match(html, /lang="pt-BR"/);
  assert.match(html, /data-width="1920"/);
  assert.match(html, /data-height="1080"/);
  assert.match(html, /data-fps="60"/);
  assert.match(html, /data-duration="5"/);
  assert.match(html, /data-has-audio="true"/);
});
test("exports scene timing and audio", () => {
  const html = renderHyperFramesDocument(project);
  assert.match(html, /class="clip" id="intro"/);\n  assert.match(html, /data-composition-src="scenes\/intro.html"/);
  assert.match(html, /data-start="3"/);
  assert.match(html, /src="assets\/music.mp3"/);
});
test("rejects paths outside the project", () => {
  const unsafe = { ...project, scenes: [{ ...project.scenes[0], source: "../secret.html" }] };
  assert.throws(() => renderHyperFramesDocument(unsafe), /safe project-relative path/);
});
test("requires a composition source for each scene", () => {
  const missing = { ...project, scenes: [{ id: "empty", start: 0, duration: 1 }] };
  assert.throws(() => renderHyperFramesDocument(missing), /requires a source path/);
});
