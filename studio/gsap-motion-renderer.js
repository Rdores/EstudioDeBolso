const SUPPORTED_EFFECTS = new Set(["yt-camera-move", "camera-shake"]);

function requireFunction(value, name) {
  if (typeof value !== "function") throw new TypeError(`Motion helper "${name}" is not available.`);
  return value;
}

/**
 * Apply resolved motion-engine effects to an existing GSAP timeline.
 * Helpers are the public functions exported by the corresponding HyperFrames
 * component snippets. The renderer deliberately does not evaluate HTML files
 * or create DOM nodes: the host owns loading snippets and resolving targets.
 *
 * @param {{ timeline: object, effects: Array, helpers: object, resolveTarget: (target: string) => any }} options
 * @returns {{ applied: string[], unsupported: string[] }}
 */
export function applyMotionEffects({ timeline, effects, helpers = {}, resolveTarget }) {
  if (!timeline || typeof timeline.to !== "function") {
    throw new TypeError("A GSAP-compatible timeline is required.");
  }
  if (!Array.isArray(effects)) throw new TypeError("Resolved effects must be an array.");
  if (typeof resolveTarget !== "function") {
    throw new TypeError("resolveTarget must be a function.");
  }

  const applied = [];
  const unsupported = [];

  for (const effect of effects) {
    if (!effect || typeof effect.instanceId !== "string" || !effect.config?.effectId) {
      throw new TypeError("Each effect must be a resolved motion-engine instance.");
    }

    const effectId = effect.config.effectId;
    if (!SUPPORTED_EFFECTS.has(effectId)) {
      unsupported.push(effectId);
      continue;
    }

    const target = resolveTarget(effect.target);
    if (!target) throw new Error(`Target "${effect.target}" for ${effect.instanceId} was not found.`);

    const values = effect.config.values;
    const duration = effect.end === null
      ? (effectId === "yt-camera-move" ? values.dur : 6)
      : effect.end - effect.start;

    if (!(duration > 0) || !Number.isFinite(duration)) {
      throw new RangeError(`Effect "${effect.instanceId}" has an invalid render duration.`);
    }

    if (effectId === "yt-camera-move") {
      const move = requireFunction(helpers.ytCameraMove, "ytCameraMove");
      move(timeline, target, effect.start, {
        zoom: values.zoom,
        slideY: values.slideY,
        tilt: values.tilt,
        pan: values.pan,
        dur: duration,
      });
    } else if (effectId === "camera-shake") {
      const shake = requireFunction(helpers.cameraShake, "cameraShake");
      shake(timeline, target, {
        profile: values.shakeProfile,
        intensity: values.shakeIntensity,
        frequency: values.shakeFrequency,
        rotation: values.shakeRotation,
        duration,
        at: effect.start,
      });
    }

    applied.push(effect.instanceId);
  }

  return Object.freeze({
    applied: Object.freeze(applied),
    unsupported: Object.freeze(unsupported),
  });
}

export function getSupportedMotionEffects() {
  return Object.freeze([...SUPPORTED_EFFECTS]);
}
