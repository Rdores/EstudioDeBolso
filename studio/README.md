# Studio project system

The studio project model is independent of any single video, duration, language, or aspect ratio.

## Project contract

Projects use `schemaVersion: 1` and store:
- `settings.width`, `settings.height`, and `settings.fps` for output geometry and timing.
- `locale` as a BCP 47 language tag (for example `pt-BR`, `en`, or `es`).
- `scenes[]` with a unique ID, a start time, a duration, and an optional source.
- `settings.durationMode: "auto"` to derive total duration from the furthest scene end, or `"fixed"` to enforce an explicit duration.

Time values at the project boundary are seconds. Convert to integer frames at render boundaries with `secondsToFrames` and `framesToSeconds`. This keeps timelines readable while making frame quantization explicit.

## Files

- `project.schema.json`: JSON Schema contract for serialized projects.
- `project.js`: runtime validation, normalization, duration calculation, and frame conversion.
- `project.example.json`: a small, platform-neutral starter project.

## Use

```js
import project from "./project.example.json" with { type: "json" };
import { assertValidProject, getProjectDuration } from "./project.js";

assertValidProject(project);
console.log(getProjectDuration(project));
```

## Design rules

1. Never bake a particular video's duration into the engine.
2. Never assume portrait output; dimensions are project settings.
3. Never assume a single language; locale belongs to the project and copy belongs to scene data.
4. Keep scene timing in one project timeline. A scene may overlap another when the design requires it.
5. Validate project data before preview or render.
6. Preserve the current HyperFrames composition as a legacy example until an adapter migrates it to this contract. Do not silently rewrite existing video timing.

## HyperFrames adapter

Generate a HyperFrames-compatible HTML composition from a project file:

```bash
npm run build:project
node scripts/build-project.mjs path/to/project.json --out output.html
```

The adapter maps dimensions, FPS, locale, derived duration, scene timing/sources, and optional audio tracks into composition markup. It writes `index.generated.html` by default and never overwrites the existing `index.html`.

Every scene must point to a project-relative composition file. Absolute URLs and parent-directory traversal are rejected.

## Current scope

This is the first foundation layer, not yet a replacement renderer. The existing `index.html` remains operational and unchanged. The next integration step is an adapter that reads this project contract and emits HyperFrames composition markup.
