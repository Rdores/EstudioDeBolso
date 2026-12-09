# Motion engine

The motion engine resolves effect defaults, validates parameter overrides and composes reusable preset recipes.

## Resolve a single effect

```js
import { resolveEffectConfig } from "./motion-engine.js";
const config = resolveEffectConfig("camera-shake", { shakeIntensity: 1.4 });
```

## Compose a preset

```js
import presets from "./motion-presets.json" with { type: "json" };
import { composeMotionPreset } from "./motion-engine.js";
const preset = presets.presets.find((item) => item.id === "tech-impact");
const timelineRecipe = composeMotionPreset(preset, { "camera-punch": { zoom: 0.18 } });
```

Each preset effect has a stable instance ID, start/end time, target selector and validated parameter values. Overrides are keyed by instance ID.

## Important integration boundary

This engine produces a validated, renderer-neutral recipe. It does not yet inject CSS variables, rewrite HTML, or bind each recipe to a live GSAP/HyperFrames timeline. Some catalog entries are standalone demo compositions or snippets, so a later renderer adapter must implement effect-specific mounting and timing. Do not treat a resolved recipe as a rendered effect.

## Tests

Run `npm run test:engine` or `npm test`.
