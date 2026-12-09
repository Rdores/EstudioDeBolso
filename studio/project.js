/**
 * Project model for the studio.
 * Time is expressed in seconds at the project boundary and converted to frames
 * only when needed. No composition duration is hard-coded into the engine.
 */

const isObject = (value) => value !== null && typeof value === "object" && !Array.isArray(value);
const positiveNumber = (value) => typeof value === "number" && Number.isFinite(value) && value > 0;

export function validateProject(project) {
  const errors = [];
  if (!isObject(project)) return ["Project must be an object."];
  if (project.schemaVersion !== 1) errors.push("schemaVersion must be 1.");
  if (typeof project.id !== "string" || !project.id.trim()) errors.push("id is required.");
  if (typeof project.name !== "string" || !project.name.trim()) errors.push("name is required.");

  const settings = project.settings;
  if (!isObject(settings)) {
    errors.push("settings must be an object.");
  } else {
    if (!Number.isInteger(settings.width) || settings.width <= 0) errors.push("settings.width must be a positive integer.");
    if (!Number.isInteger(settings.height) || settings.height <= 0) errors.push("settings.height must be a positive integer.");
    if (!positiveNumber(settings.fps)) errors.push("settings.fps must be a positive number.");
    if (settings.duration !== undefined && settings.duration !== null && (!Number.isFinite(settings.duration) || settings.duration <= 0)) {
      errors.push("settings.duration must be a positive number when provided.");
    }
    if (settings.durationMode !== undefined && !["auto", "fixed"].includes(settings.durationMode)) {
      errors.push('settings.durationMode must be "auto" or "fixed".');
    }
    if (settings.durationMode === "fixed" && !positiveNumber(settings.duration)) {
      errors.push("A fixed-duration project requires settings.duration.");
    }
  }

  if (project.audio !== undefined && !Array.isArray(project.audio)) errors.push("audio must be an array when provided.");
  if (Array.isArray(project.audio)) {
    for (const [index, track] of project.audio.entries()) {
      const label = `audio[${index}]`;
      if (!isObject(track)) { errors.push(`${label} must be an object.`); continue; }
      if (typeof track.src !== "string" || !track.src.trim()) errors.push(`${label}.src is required.`);
      if (track.start !== undefined && (!Number.isFinite(track.start) || track.start < 0)) errors.push(`${label}.start must be zero or greater.`);
      if (track.duration !== undefined && !positiveNumber(track.duration)) errors.push(`${label}.duration must be positive.`);
    }
  }

  if (project.locale !== undefined && (typeof project.locale !== "string" || !/^[a-z]{2,3}(-[A-Z]{2})?$/.test(project.locale))) {
    errors.push("locale must be a BCP 47 language tag such as pt-BR or en.");
  }

  if (!Array.isArray(project.scenes)) {
    errors.push("scenes must be an array.");
  } else {
    const ids = new Set();
    for (const [index, scene] of project.scenes.entries()) {
      const label = `scenes[${index}]`;
      if (!isObject(scene)) {
        errors.push(`${label} must be an object.`);
        continue;
      }
      if (typeof scene.id !== "string" || !scene.id.trim()) errors.push(`${label}.id is required.`);
      else if (ids.has(scene.id)) errors.push(`Scene id "${scene.id}" is duplicated.`);
      else ids.add(scene.id);
      if (!Number.isFinite(scene.start) || scene.start < 0) errors.push(`${label}.start must be zero or greater.`);
      if (!positiveNumber(scene.duration)) errors.push(`${label}.duration must be a positive number.`);
      if (scene.source !== undefined && typeof scene.source !== "string") errors.push(`${label}.source must be a string.`);
    }
  }

  if (settings && settings.durationMode === "fixed" && Array.isArray(project.scenes)) {
    const sceneEnd = project.scenes.reduce((end, scene) => {
      if (!isObject(scene) || !Number.isFinite(scene.start) || !positiveNumber(scene.duration)) return end;
      return Math.max(end, scene.start + scene.duration);
    }, 0);
    const audioEnd = (project.audio ?? []).reduce((end, track) => {
      if (!isObject(track) || !Number.isFinite(track.start ?? 0) || !positiveNumber(track.duration)) return end;
      return Math.max(end, (track.start ?? 0) + track.duration);
    }, 0);
    const timelineEnd = Math.max(sceneEnd, audioEnd);
    if (positiveNumber(settings.duration) && timelineEnd > settings.duration + 1e-9) {
      errors.push("A scene extends beyond the fixed project duration.");
    }
  }
  return errors;
}

export function assertValidProject(project) {
  const errors = validateProject(project);
  if (errors.length) throw new Error(`Invalid project:\\n- ${errors.join("\\n- ")}`);
  return project;
}

export function getProjectDuration(project) {
  assertValidProject(project);
  const sceneEnd = project.scenes.reduce((end, scene) => Math.max(end, scene.start + scene.duration), 0);
  const audioEnd = (project.audio ?? []).reduce((end, track) => track.duration === undefined ? end : Math.max(end, (track.start ?? 0) + track.duration), 0);
  const timelineEnd = Math.max(sceneEnd, audioEnd);
  return project.settings.durationMode === "fixed" ? project.settings.duration : timelineEnd;
}

export function secondsToFrames(seconds, fps) {
  if (!Number.isFinite(seconds) || seconds < 0) throw new RangeError("seconds must be zero or greater.");
  if (!positiveNumber(fps)) throw new RangeError("fps must be a positive number.");
  return Math.round(seconds * fps);
}

export function framesToSeconds(frames, fps) {
  if (!Number.isInteger(frames) || frames < 0) throw new RangeError("frames must be a non-negative integer.");
  if (!positiveNumber(fps)) throw new RangeError("fps must be a positive number.");
  return frames / fps;
}

export function normalizeProject(project) {
  assertValidProject(project);
  return {
    ...project,
    settings: {
      ...project.settings,
      durationMode: project.settings.durationMode ?? "auto",
    },
    locale: project.locale ?? "en",
    scenes: project.scenes.map((scene) => ({ ...scene })).sort((a, b) => a.start - b.start),
  };
}
