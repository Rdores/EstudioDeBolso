import { assertValidProject, getProjectDuration, normalizeProject } from "./project.js";

const esc = (value) => String(value)
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

function safePath(value, label) {
  if (typeof value !== "string" || !value.trim()) throw new Error(label + " requires a source path.");
  if (/^[a-z]+:/i.test(value) || value.startsWith("/") || value.startsWith("\\") || value.split(/[\\/]/).includes("..")) {
    throw new Error(label + " source must be a safe project-relative path.");
  }
}

export function renderHyperFramesDocument(input) {
  assertValidProject(input);
  const project = normalizeProject(input);
  const duration = getProjectDuration(project);
  const settings = project.settings;

  project.scenes.forEach((scene) => safePath(scene.source, "Scene " + scene.id));
  const audio = project.audio ?? [];
  if (!Array.isArray(audio)) throw new Error("audio must be an array.");
  audio.forEach((track, index) => {
    if (!track || typeof track.src !== "string") throw new Error("audio[" + index + "].src is required.");
    safePath(track.src, "Audio track " + index);
    if (!Number.isFinite(track.start ?? 0) || (track.start ?? 0) < 0) throw new Error("Invalid audio start at index " + index);
    if (track.duration !== undefined && (!Number.isFinite(track.duration) || track.duration <= 0)) throw new Error("Invalid audio duration at index " + index);
  });

  const scenes = project.scenes.map((scene, index) => [
    "    <div",
    '      id="' + esc(scene.id) + '" data-composition-id="' + esc(scene.id) + '"',
    '      data-composition-src="' + esc(scene.source) + '" data-track-kind="graphics"',
    '      data-start="' + scene.start + '" data-duration="' + scene.duration + '"',
    '      data-track-index="' + index + '" data-width="' + settings.width + '" data-height="' + settings.height + '"',
    "    ></div>"
  ].join("\n")).join("\n\n");

  const audioMarkup = audio.map((track, index) =>
    '    <audio id="audio-' + (index + 1) + '" data-start="' + (track.start ?? 0) + '"' +
    (track.duration === undefined ? "" : ' data-duration="' + track.duration + '"') +
    ' src="' + esc(track.src) + '" preload="metadata" style="display:none"></audio>'
  ).join("\n");

  const timelines = project.scenes.map((scene) =>
    "      window.__timelines[" + JSON.stringify(scene.id) + "] = window.__timelines[" + JSON.stringify(scene.id) + "] || gsap.timeline({ paused: true });"
  ).join("\n");

  return [
    "<!doctype html>",
    '<html lang="' + esc(project.locale) + '">',
    "  <head>",
    '    <meta charset="UTF-8" />',
    '    <meta name="viewport" content="width=' + settings.width + ', height=' + settings.height + '" />',
    "    <style>html,body,#root{margin:0;width:" + settings.width + "px;height:" + settings.height + "px;overflow:hidden;background:" + esc(settings.background ?? "#07090f") + "}#root{position:relative}</style>",
    "  </head>",
    "  <body>",
    '    <main id="root" data-composition-id="main" data-start="0" data-duration="' + duration + '" data-width="' + settings.width + '" data-height="' + settings.height + '" data-fps="' + settings.fps + '" data-has-audio="' + (audio.length > 0) + '">',
    scenes,
    "    </main>",
    audioMarkup,
    '    <script src="https://cdn.jsdelivr.net/npm/gsap@3.15.1/dist/gsap.min.js"></script>',
    '    <script>window.__timelines=window.__timelines||{};window.__timelines["main"]=window.__timelines["main"]||gsap.timeline({paused:true});',
    timelines,
    "    </script>",
    "  </body>",
    "</html>",
    ""
  ].filter((line) => line !== "").join("\n");
}
