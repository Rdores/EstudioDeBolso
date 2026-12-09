import { getMotionEffect } from "./motion-catalog.js";

function isPlainObject(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateValue(parameter, value, path) {
  const errors = [];
  switch (parameter.type) {
    case "number":
      if (typeof value !== "number" || !Number.isFinite(value)) errors.push(`${path} must be a finite number.`);
      else {
        if (Number.isFinite(parameter.min) && value < parameter.min) errors.push(`${path} must be >= ${parameter.min}.`);
        if (Number.isFinite(parameter.max) && value > parameter.max) errors.push(`${path} must be <= ${parameter.max}.`);
      }
      break;
    case "boolean":
      if (typeof value !== "boolean") errors.push(`${path} must be boolean.`);
      break;
    case "text":
      if (typeof value !== "string") errors.push(`${path} must be text.`);
      break;
    case "enum":
      if (!parameter.options?.includes(value)) errors.push(`${path} must be one of: ${(parameter.options ?? []).join(", ")}.`);
      break;
    case "array":
      if (!Array.isArray(value)) errors.push(`${path} must be an array.`);
      break;
    case "css-color-triplet":
      if (typeof value !== "string" || !/^\\d{1,3}\\s+\\d{1,3}\\s+\\d{1,3}$/.test(value) || value.split(/\\s+/).some((part) => Number(part) > 255)) errors.push(`${path} must be three CSS RGB channel integers from 0 to 255.`);
      break;
    default:
      errors.push(`${path} uses unsupported parameter type: ${parameter.type}.`);
  }
  return errors;
}

export function resolveEffectConfig(effectId, overrides = {}) {
  const effect = getMotionEffect(effectId);
  if (!effect) throw new Error(`Unknown motion effect: ${effectId}`);
  if (!isPlainObject(overrides)) throw new TypeError("Effect overrides must be an object.");
  const definitions = new Map(effect.parameters.map((parameter) => [parameter.id, parameter]));
  const unknown = Object.keys(overrides).filter((key) => !definitions.has(key));
  if (unknown.length) throw new Error(`Unknown parameter(s) for ${effectId}: ${unknown.join(", ")}`);
  const values = {};
  for (const parameter of effect.parameters) {
    if (Object.hasOwn(parameter, "default")) values[parameter.id] = structuredClone(parameter.default);
  }
  Object.assign(values, overrides);
  const errors = [];
  for (const [key, value] of Object.entries(values)) errors.push(...validateValue(definitions.get(key), value, key));
  if (errors.length) throw new TypeError(errors.join("\\n"));
  return Object.freeze({ effectId, source: effect.source, kind: effect.kind, category: effect.category, values: Object.freeze(values) });
}

export function composeMotionPreset(preset, overrides = {}) {
  if (!isPlainObject(preset) || typeof preset.id !== "string" || !Array.isArray(preset.effects)) throw new TypeError("Preset must have an id and an effects array.");
  if (!isPlainObject(overrides)) throw new TypeError("Preset overrides must be an object keyed by effect instance id.");
  const instanceIds = new Set();
  const effects = preset.effects.map((item, index) => {
    if (!isPlainObject(item) || typeof item.effectId !== "string") throw new TypeError(`Preset effect at index ${index} is invalid.`);
    const instanceId = item.instanceId ?? `${item.effectId}-${index + 1}`;
    if (instanceIds.has(instanceId)) throw new Error(`Duplicate preset instance id: ${instanceId}`);
    instanceIds.add(instanceId);
    const merged = { ...(item.parameters ?? {}), ...(overrides[instanceId] ?? {}) };
    return Object.freeze({ instanceId, start: item.start ?? 0, end: item.end ?? null, target: item.target ?? "scene", config: resolveEffectConfig(item.effectId, merged) });
  });
  const unknownInstances = Object.keys(overrides).filter((id) => !instanceIds.has(id));
  if (unknownInstances.length) throw new Error(`Overrides reference unknown instance(s): ${unknownInstances.join(", ")}`);
  for (const item of effects) {
    if (typeof item.start !== "number" || !Number.isFinite(item.start) || item.start < 0) throw new TypeError(`Invalid start time for ${item.instanceId}.`);
    if (item.end !== null && (typeof item.end !== "number" || !Number.isFinite(item.end) || item.end <= item.start)) throw new TypeError(`Invalid end time for ${item.instanceId}.`);
    if (typeof item.target !== "string" || !item.target.trim()) throw new TypeError(`Invalid target for ${item.instanceId}.`);
  }
  return Object.freeze({ presetId: preset.id, name: preset.name ?? preset.id, effects: Object.freeze(effects) });
}
