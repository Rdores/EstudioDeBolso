import { readFile } from "node:fs/promises";

const catalogUrl = new URL("./motion-catalog.json", import.meta.url);
const catalog = JSON.parse(await readFile(catalogUrl, "utf8"));
const entries = Object.freeze(catalog.entries.map((entry) => Object.freeze(entry)));

export const MOTION_CATALOG_VERSION = catalog.schemaVersion;
export const MOTION_CATALOG = entries;

export function getMotionEffect(id) {
  return entries.find((entry) => entry.id === id) ?? null;
}

export function searchMotionEffects(query, filters = {}) {
  const terms = String(query ?? "").trim().toLocaleLowerCase().split(/\\s+/).filter(Boolean);
  return entries.filter((entry) => {
    if (filters.kind && entry.kind !== filters.kind) return false;
    if (filters.category && entry.category !== filters.category) return false;
    const haystack = [entry.id, entry.name, entry.summary, entry.useWhen, entry.integration, entry.category, ...entry.tags].join(" ").toLocaleLowerCase();
    return terms.every((term) => haystack.includes(term));
  });
}

export function validateMotionCatalog(data = catalog) {
  const errors = [];
  if (!data || data.schemaVersion !== 1 || !Array.isArray(data.entries)) return ["Catalog must use schemaVersion 1 and contain an entries array."];
  const ids = new Set();
  const sources = new Set();
  for (const [index, entry] of data.entries.entries()) {
    const label = `entries[${index}]`;
    if (!entry || typeof entry !== "object") { errors.push(`${label} must be an object.`); continue; }
    if (typeof entry.id !== "string" || !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(entry.id)) errors.push(`${label}.id is invalid.`);
    else if (ids.has(entry.id)) errors.push(`Duplicate effect id: ${entry.id}.`);
    else ids.add(entry.id);
    if (!["block", "component"].includes(entry.kind)) errors.push(`${label}.kind must be block or component.`);
    if (typeof entry.name !== "string" || !entry.name.trim()) errors.push(`${label}.name is required.`);
    if (typeof entry.source !== "string" || !entry.source.startsWith("compositions/") || entry.source.split("/").includes("..")) errors.push(`${label}.source must be a safe compositions path.`);
    else if (sources.has(entry.source)) errors.push(`Duplicate source path: ${entry.source}.`);
    else sources.add(entry.source);
    if (typeof entry.category !== "string" || !entry.category.trim()) errors.push(`${label}.category is required.`);
    if (!Array.isArray(entry.tags) || entry.tags.some((tag) => typeof tag !== "string")) errors.push(`${label}.tags must be an array of strings.`);
    if (!Array.isArray(entry.parameters)) errors.push(`${label}.parameters must be an array.`);
    if (entry.duration !== null && (!Number.isFinite(entry.duration) || entry.duration <= 0)) errors.push(`${label}.duration must be positive or null.`);
  }
  return errors;
}

export function assertValidMotionCatalog(data = catalog) {
  const errors = validateMotionCatalog(data);
  if (errors.length) throw new Error(`Invalid motion catalog:\\n- ${errors.join("\\n- ")}`);
  return data;
}
