import { assertValidProject, getProjectDuration, normalizeProject } from "./project.js";
import { resolveEffectConfig } from "./motion-engine.js";

const scriptJson = (value) => JSON.stringify(value).replaceAll("<", "\\u003c").replaceAll(">", "\\u003e").replaceAll("&", "\\u0026");\n\nconst esc = (value) => String(value)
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

function buildSceneMotion(scene) {
  const effects = scene.effects ?? [];
  if (!Array.isArray(effects)) throw new TypeError("Scene " + scene.id + " effects must be an array.");
  const lines = [];

  for (const [index, item] of effects.entries()) {
    if (!item || typeof item !== "object" || Array.isArray(item) || typeof item.effectId !== "string") {
      throw new TypeError("Scene " + scene.id + " effect[" + index + "] requires an effectId.");
    }
    if (item.effectId !== "yt-camera-move") {
      throw new Error("Scene " + scene.id + " uses unsupported render effect: " + item.effectId + ".");
    }
    const start = item.start ?? 0;
    if (!Number.isFinite(start) || start < 0) throw new TypeError("Invalid start for " + item.effectId + " in scene " + scene.id + ".");
    const config = resolveEffectConfig(item.effectId, item.parameters ?? {});
    const duration = item.duration ?? config.values.dur;
    if (!Number.isFinite(duration) || duration <= 0 || start + duration > scene.duration + 1e-9) {
      throw new RangeError("Effect " + item.effectId + " must have a positive duration and fit inside scene " + scene.id + ".");
    }
    const target = item.target ?? "scene";
    if (typeof target !== "string" || !target.trim()) throw new TypeError("Effect target must be a non-empty selector.");
    const vars = {
      scale: 1 + config.values.zoom,
      x: 0,
      y: config.values.slideY,
      rotationX: config.values.tilt,
      rotationY: config.values.pan,
      duration,
      ease: "power2.inOut",
      transformPerspective: 1200,
      transformOrigin: "50% 50%",
    };
    lines.push(
      "      { const scene = document.getElementById(" + scriptJson(scene.id) + ");",
      "        const target = " + scriptJson(target) + " === \"scene\" ? scene : scene && scene.querySelector(" + scriptJson(target) + ");",
      "        if (!target) throw new Error(" + JSON.stringify("Motion target not found in scene " + scene.id + ": " + target) + ");",
      "        window.__timelines[" + scriptJson(scene.id) + "].to(target, " + scriptJson(vars) + ", " + start + "); }"
    );
  }
  return lines;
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
    "      window.__timelines[" + scriptJson(scene.id) + "] = window.__timelines[" + scriptJson(scene.id) + "] || gsap.timeline({ paused: true });"
  ).join("\n");
  const motion = project.scenes.flatMap(buildSceneMotion).join("\n");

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
    motion,
    "    </script>",
    "  </body>",
    "</html>",
    ""
  ].filter((line) => line !== "").join("\n");
}
