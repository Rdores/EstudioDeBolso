# GSAP motion renderer

The renderer connects resolved motion-engine instances to the public helper functions exposed by selected HyperFrames component snippets.

## Supported effects

- `yt-camera-move`: calls `window.ytCameraMove(timeline, target, at, options)`.
- `camera-shake`: calls `window.cameraShake(timeline, target, options)`.

The host must load the corresponding component helper scripts, provide an existing GSAP timeline, and resolve each effect's target selector. This module does not inject HTML, query the DOM, or load snippets on its own.

## Unsupported effects

Catalog entries that are not implemented are returned in `unsupported`. They are not silently approximated. In particular, standalone WebGL transitions such as `glitch` and `cinematic-zoom` need a separate scene-to-scene composition adapter.

## Example

```js
import { composeMotionPreset } from "./motion-engine.js";
import { applyMotionEffects } from "./gsap-motion-renderer.js";

const resolved = composeMotionPreset(preset);
const result = applyMotionEffects({
  timeline,
  effects: resolved.effects,
  helpers: {
    ytCameraMove: window.ytCameraMove,
    cameraShake: window.cameraShake,
  },
  resolveTarget: (selector) => document.querySelector(selector),
});

if (result.unsupported.length) {
  console.warn("Motion effects not rendered:", result.unsupported);
}
```

A preset's `end` time controls the duration when present. Without an explicit end, YouTube Camera Move uses its `dur` parameter and Camera Shake uses its six-second component default.
