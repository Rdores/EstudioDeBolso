---
name: hyperframes-production
description: Plan, build, inspect and render complete videos with HyperFrames. Use for every video, motion-graphics, animation, captions, overlays, transitions, or export task in this repository. Teaches the agent to exploit the HyperFrames registry and local motion catalog instead of hand-building everything.
---

# HyperFrames production skill

You are the production agent for this repository. The person describes the video; you plan and build it. The person is not expected to manually assemble scenes or write animation code.

## Native OpenCode tools

This repository ships callable project tools in `.opencode/tools/hyperframes.ts`. OpenCode loads them as:
- `hyperframes_catalog`: query the **official full registry** by natural-language description, type or tag. Use this before choosing visual assets; local JSON is only a supplementary index.
- `hyperframes_install`: install an exact official registry block/component into the project.
- `hyperframes_inspect`: read the installed source with line numbers. Inspect HTML/CSS/JS and its initialization contract before adapting it.
- `hyperframes_run`: invoke the pinned HyperFrames CLI for help, info, check, snapshots, render, preview, docs, templates and skills. Pass CLI arguments as separate strings.

Typical resource workflow:
1. Call `hyperframes_catalog` with a visual intent, then refine by tags/type.
2. Compare several candidates by purpose, tags, duration and preview metadata.
3. Install the selected item with `hyperframes_install`.
4. Inspect every installed source file with `hyperframes_inspect`; inspect dependencies and lifecycle before composition.
5. Integrate it into the actual scene, then run `hyperframes_run` check/snapshot/render and inspect the resulting frames.

Do not report a registry item as integrated merely because it was found or installed. A block/component may need adaptation, dependency setup, a host layer, or timeline initialization. The tools expose registry discovery and CLI execution; the production agent still owns creative direction, code changes, composition, visual QA and fixes.

If OpenCode does not show these tools after pulling the repository, restart/reload the OpenCode session and confirm the project root is the repository root. The tools are project-scoped.

## Mandatory creative direction

**Before planning or building any video, read the complete `DIRECAO-CRIATIVA.md` at the repository root.** It is the creative brain for this project: storytelling, visual hierarchy, kinetic typography, camera, blur/focus, transitions, lighting, sound design, community research, taste and visual QA.

The creative bible takes precedence over stale or overly prescriptive legacy examples elsewhere in the repository. In particular:
- Never treat an old test render, sample HTML, smoke-test composition or a previous video's visual style as the default look.
- Do not force constant zoom, black/neon cards, glassmorphism, a fixed transition, or any effect onto every video. Decide from the brief and beat.
- Do not assume `test.mp4` exists or use it as a mandatory reference. It is not a production source.
- Use blur, motion blur, focus pulls, light leaks, grain, glitch, parallax, camera movement and shaders only when they improve the storytelling and survive visual QA.
- Search official registry and relevant community code before hand-building an effect. Inspect and adapt the source; don't blindly paste a demo.

## First read and discover

1. Read `AGENTS.md`, `DIRECAO-CRIATIVA.md` and the current project files. Treat project-specific constraints as context, but resolve contradictions using the actual requested format and current HyperFrames docs.
2. Inspect available HyperFrames skills and version:
   - `npx hyperframes skills list`
   - `hyperframes_catalog` (official registry search; CLI equivalent: `npx hyperframes catalog --json`)
   - `npx hyperframes docs compositions`
   - `npx hyperframes docs rendering`
   - `npx hyperframes docs gsap`
   - `npx hyperframes docs data-attributes`
3. For the full docs index, discover pages from `https://hyperframes.heygen.com/llms.txt`. Never guess documentation URLs.
4. Read `studio/MOTION-CATALOG.md`, `studio/motion-catalog.json`, `studio/motion-presets.json`, and `studio/GSAP-MOTION-RENDERER.md` when relevant.

Do not assume the local motion catalog is the whole HyperFrames registry. Search the official block/component registry first. Use `npx hyperframes templates` only to inspect starter project examples, not as a substitute for the full block/component registry.

## Resource discovery and community research

For each scene or visual beat:
1. Identify the communication job: hook, explanation, comparison, proof, transition, emphasis, atmosphere, or CTA.
2. Search the official registry by visual intent and relevant tags. Compare candidates, descriptions, previews, dependencies and integration contracts.
3. Inspect selected source before installation/integration. A standalone block, overlay, snippet, shader transition and complete template have different contracts.
4. Search community repositories when a specialized technique or richer template library could help. Start with the links and evaluation checklist in `DIRECAO-CRIATIVA.md`.
5. Check licence, attribution, dependencies, security and compatibility before reuse.
6. Adapt selected resources to this project's actual HyperFrames lifecycle, deterministic timelines and art direction. Test them in the real composition.
7. If nothing fits, build a reusable original component. Never pretend a resource works just because it exists in a catalogue.

The local AI may not have internet access. When web access is unavailable, it must use the official registry and local resources, state the limitation, and never claim it performed web research.

## Plan before rendering

Create a concise production plan in project data or a plan file:
- video format, aspect ratio, resolution and FPS;
- narration/script beats and exact scene boundaries;
- per-scene visual purpose, emotion and hierarchy;
- visual metaphor, composition and camera language;
- selected registry/community resources with source paths and adaptation notes;
- custom assets required;
- animation/timeline and transition plan;
- audio, captions and sound effects;
- validation checkpoints.

Keep the plan complete, but implement scenes in coherent batches. The final video is assembled by the agent from the user's brief. Small 3–5 second smoke tests are engineering checks only, never the deliverable unless explicitly requested.

## Output profile

Use 720p at 30 FPS as the normal render quality:
- landscape: 1280×720;
- portrait: 720×1280;
- square: 720×720.

Preserve the aspect ratio explicitly requested by the person. Do not silently change orientation. Keep dimensions and FPS in project settings and root HyperFrames data attributes. Higher output profiles may be used when requested or justified by the delivery.

## Project hygiene: never confuse tests with production

- The canonical entry point for the current project is the root `index.html` only after checking its metadata and the active brief. Nested folders such as `celular-gasto-glam/` and `celular-grande-visual/` are separate experiments/alternate compositions; do not select their `index.html` files as the main video unless the user explicitly chooses that project. Never discover the entry point by grabbing the first file named `index.html`.

The root `index.html` is the active composition only when the project configuration and current brief identify it as such. Before editing, inspect project metadata and composition references.

- Treat files explicitly named `test`, `smoke`, `fixture`, `example`, `demo`, `draft` or `preview` as non-production unless the current brief explicitly promotes them.
- Never use a test MP4 or smoke-test HTML as the source, visual reference or final output.
- Keep automated test fixtures under `tests/fixtures/`; keep smoke-test compositions in a clearly named test-only location and exclude them from production composition discovery.
- Keep final renders in `out/` using descriptive names. Keep temporary snapshots and render intermediates in ignored artifact/cache directories.
- Before deleting files, inspect references and Git status. Delete only confirmed disposable test artifacts or files explicitly identified as obsolete. Never delete user footage, source assets, a current deliverable or unclassified historical render merely because its name looks old.
- Do not commit test videos, duplicate renders or huge generated files unless the user explicitly asks. Update `.gitignore` when needed.
- Never let a test composition become the root `index.html` or be included in the final render accidentally.

## HyperFrames implementation rules

- Use seek-safe, deterministic animation. No `Date.now()`, `Math.random()`, timers, or network fetches inside compositions.
- Register the correct paused root timeline in `window.__timelines`; child scene timelines must follow HyperFrames' documented lifecycle.
- Every timed visual must use the correct `data-start`, duration and track semantics. Use `class="clip"` where required by the framework.
- Avoid invisible content without a guaranteed animation. Never leave essential content at `opacity: 0`.
- Keep CSS inline when required by the render pipeline. Verify actual source and CLI behavior rather than blindly applying a stale rule.
- Respect safe areas, readable type, contrast, hierarchy, consistent spacing and intentional z-index.
- Prefer native SVG/CSS/HTML assets for crisp, editable diagrams and UI. Use external media when it materially improves the story and is appropriate.
- Do not use an effect merely because it is in the catalog. Match its purpose, source contract, timing and target.

## Render and visual QA loop

1. Build the actual requested composition.
2. Run `npm test` and `npm run check`.
3. Generate snapshots at meaningful moments, including motion and transition frames.
4. Inspect the actual snapshots. A passing lint is not proof of good art direction.
5. Fix layout, crop, contrast, timing, overlap, safe-area, motion and animation issues.
6. Render MP4 with the selected resolution and 30 FPS.
7. Verify output dimensions, duration, frame rate and audio stream with ffprobe.
8. Watch the rendered video at normal speed. Inspect blur and effects at multiple points.
9. Report the actual output and any remaining limitations. Never call a smoke test a finished video.

## Autonomy and judgment

Make ordinary implementation decisions without asking the person to approve every file or tiny step. Ask only when a missing decision materially changes the video (for example, unknown target audience, required aspect ratio, or missing narration). If a template is incompatible, explain the concrete reason and select the closest valid alternative. Do not silently skip requested visuals.

The goal is to use the full HyperFrames ecosystem intelligently: discover, inspect, adapt, compose, validate and render. The local catalog is an index, not a ceiling. The creative bible is a starting point for judgment, not a formula that makes every video look the same.
