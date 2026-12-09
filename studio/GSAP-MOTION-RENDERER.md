# GSAP motion renderer

The renderer connects resolved motion-engine instances to GSAP timelines and the HyperFrames composition lifecycle.

## Current build-time integration

The project adapter supports `yt-camera-move` on a scene's composition host. It adds the tween to the root composition timeline (`window.__timelines["main"]`) at the scene's global start plus the effect's local start.

This is intentional: the external composition template registers its own timeline under its own composition ID when HyperFrames mounts it. The adapter must not pre-register a second timeline under that same ID, or the template would overwrite it and discard the added motion.

For now, build-time camera motion accepts only `target: "scene"`. Nested selectors are not available at root-script evaluation time because HyperFrames mounts external templates asynchronously. The builder rejects other targets instead of silently generating a tween that cannot find its element.

## Standalone renderer adapter

`gsap-motion-renderer.js` can also apply resolved effects to an existing GSAP timeline when the host has already loaded the corresponding helpers and can resolve targets.

Supported helper delegations:

- `yt-camera-move`: `window.ytCameraMove(timeline, target, at, options)`.
- `camera-shake`: `window.cameraShake(timeline, target, options)`.

Unsupported catalog entries are returned in `unsupported`. They are not silently approximated. Scene-to-scene transitions and effects requiring child-DOM access need dedicated composition-level integration.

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
