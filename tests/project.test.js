import test from "node:test";
import assert from "node:assert/strict";
import {
  validateProject, assertValidProject, getProjectDuration,
  secondsToFrames, framesToSeconds, normalizeProject
} from "../studio/project.js";

const base = {
  schemaVersion: 1, id: "demo", name: "Demo", locale: "pt-BR",
  settings: { width: 1080, height: 1920, fps: 30, durationMode: "auto" },
  scenes: [
    { id: "intro", start: 0, duration: 2 },
    { id: "main", start: 2, duration: 5 }
  ]
};

test("validates a flexible project and derives duration from its timeline", () => {
  assert.deepEqual(validateProject(base), []);
  assert.equal(getProjectDuration(base), 7);
});

test("supports fixed duration while rejecting scenes beyond its boundary", () => {
  const fixed = { ...base, settings: { ...base.settings, durationMode: "fixed", duration: 8 } };
  assert.equal(getProjectDuration(fixed), 8);
  fixed.settings.duration = 6;
  assert.match(validateProject(fixed).join(" "), /extends beyond/);
});

test("rejects duplicate scene IDs and invalid frame rates", () => {
  const invalid = { ...base, settings: { ...base.settings, fps: 0 }, scenes: [...base.scenes, { id: "intro", start: 8, duration: 1 }] };
  const errors = validateProject(invalid).join(" ");
  assert.match(errors, /fps/);
  assert.match(errors, /duplicated/);
});

test("converts seconds and frames without assuming a particular frame rate", () => {
  assert.equal(secondsToFrames(2.5, 24), 60);
  assert.equal(framesToSeconds(60, 24), 2.5);
});

test("normalizes defaults and orders scenes by start time", () => {
  const normalized = normalizeProject({ ...base, locale: undefined, scenes: [...base.scenes].reverse() });
  assert.equal(normalized.locale, "en");
  assert.equal(normalized.settings.durationMode, "auto");
  assert.deepEqual(normalized.scenes.map(scene => scene.id), ["intro", "main"]);
});

test("assertValidProject gives a useful error for invalid input", () => {
  assert.throws(() => assertValidProject({}), /Invalid project/);
});

test("includes known audio duration in automatic project duration", () => {
  const withAudio = { ...base, audio: [{ src: "audio/music.mp3", start: 1, duration: 9 }] };
  assert.equal(getProjectDuration(withAudio), 10);
});

test("rejects invalid audio tracks and audio extending past fixed duration", () => {
  const invalid = { ...base, audio: [{ src: "", start: -1, duration: 4 }] };
  const errors = validateProject(invalid).join(" ");
  assert.match(errors, /src is required/);
  assert.match(errors, /start must be zero or greater/);
  const fixed = { ...base, settings: { ...base.settings, durationMode: "fixed", duration: 8 }, audio: [{ src: "audio/music.mp3", start: 7, duration: 2 }] };
  assert.match(validateProject(fixed).join(" "), /extends beyond/);
});
