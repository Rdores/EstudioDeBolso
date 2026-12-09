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

## First read and discover

1. Read the repository `AGENTS.md` and the current project files. Treat project-specific constraints as context, but resolve contradictions using the actual requested format and current HyperFrames docs.
2. Inspect available HyperFrames skills and version:
   - `npx hyperframes skills list`
   - `hyperframes_catalog` (official registry search; CLI equivalent: `npx hyperframes catalog --json`)
   - `npx hyperframes docs compositions`
   - `npx hyperframes docs rendering`
   - `npx hyperframes docs gsap`
   - `npx hyperframes docs data-attributes`
3. For the full docs index, discover pages from `https://hyperframes.heygen.com/llms.txt`. Never guess documentation URLs.
4. Read `studio/MOTION-CATALOG.md`, `studio/motion-catalog.json`, `studio/motion-presets.json`, and `studio/GSAP-MOTION-RENDERER.md` when relevant.

Do not assume the local 12-entry catalog is the whole HyperFrames registry. The official block/component registry is much larger. Search it first and inspect the source of any candidate item before using it. Use `npx hyperframes templates` only to inspect starter project examples, not as a substitute for the full block/component registry.

## How to choose visual resources

For every scene or visual beat:

1. Identify its communication job: hook, explanation, comparison, proof, transition, emphasis, atmosphere, or CTA.
2. Search the official HyperFrames templates/components before creating a custom visual. Prefer the closest high-quality source and adapt its editable HTML/CSS/JS.
3. Search the local catalog by ID, name, tags, category, summary, and intended use. Inspect the referenced source file, not just its description.
4. Reuse presets only when their effect IDs, targets, parameters, and renderer integration are valid for this composition.
5. Combine resources intentionally: e.g. chart + callout + camera emphasis + subtle texture. Do not stack effects just because they exist.
6. If no suitable resource exists, create a reusable composition/component, not a one-off pile of CSS.

The registry contains blocks and components with different integration contracts:
- Standalone blocks may be complete demo compositions and need their demo content replaced.
- Overlays must be placed on the correct visual layer.
- Components/snippets may need to be copied into a host composition and initialized with a timeline.
- WebGL transitions require two real visual states and WebGL support.
- Some items are documented but not yet integrated into the project's project-level renderer. Do not pretend they render automatically.

## Plan before rendering

Create a concise production plan in project data or a plan file:
- video format, aspect ratio, resolution and FPS;
- narration/script beats and exact scene boundaries;
- per-scene visual purpose and hierarchy;
- selected registry/catalog resources with source paths;
- custom assets required;
- animation/timeline plan and transitions;
- audio, captions and sound effects;
- validation checkpoints.

Keep the plan complete, but implement scenes in coherent batches. The final video is assembled by the agent from the user's brief. Small 3–5 second smoke tests are engineering checks only, never the deliverable unless explicitly requested.

## Output profile

Use 720p at 30 FPS as the normal render quality to keep render times practical:
- landscape: 1280×720;
- portrait: 720×1280.

Preserve the aspect ratio explicitly requested by the person. Do not silently change landscape to portrait or vice versa. Keep dimensions and FPS in the project settings and root HyperFrames data attributes. Higher output profiles may be offered when requested.

## HyperFrames implementation rules

- Use seek-safe, deterministic animation. No `Date.now()`, `Math.random()`, timers, or network fetches inside compositions.
- Register the correct paused root timeline in `window.__timelines`; child scene timelines must follow HyperFrames' documented lifecycle.
- Every timed visual must use the correct `data-start`, duration and track semantics. Use `class="clip"` where required by the framework.
- Avoid invisible content without a guaranteed animation. Never leave essential content at `opacity: 0`.
- Keep CSS inline when required by the render pipeline. Verify actual source and CLI behavior rather than blindly applying a stale rule.
- Respect safe areas, readable type, contrast, hierarchy, consistent spacing and intentional z-index.
- Prefer native SVG/CSS/HTML assets for crisp, editable diagrams and UI. Use external media only when it materially improves the story and is appropriate.
- Do not use an effect merely because it is in the catalog. Match its purpose, source contract, timing and target.

## Render and visual QA loop

1. Build the project.
2. Run `npm test` and `npm run check`.
3. Generate snapshots at meaningful moments, not just the beginning.
4. Inspect the actual snapshots. A passing lint is not proof of good art direction.
5. Fix layout, crop, contrast, timing, overlap, safe-area and animation issues.
6. Render MP4 with the selected resolution and 30 FPS.
7. Verify output dimensions, duration, frame rate and audio stream with ffprobe.
8. Report the actual output and any remaining limitations. Never call a smoke test a finished video.

## Autonomy and judgment

Make ordinary implementation decisions without asking the person to approve every file or tiny step. Ask only when a missing decision materially changes the video (for example, unknown target audience, required aspect ratio, or missing narration). If a template is incompatible, explain the concrete reason and select the closest valid alternative. Do not silently skip requested visuals.

The goal is to use the full HyperFrames ecosystem intelligently: discover, inspect, adapt, compose, validate and render. The local catalog is an index, not a ceiling.
