#!/usr/bin/env node
import { readFile, writeFile } from "node:fs/promises";
import { resolve } from "node:path";
import { renderHyperFramesDocument } from "../studio/hyperframes-adapter.js";

const args = process.argv.slice(2);
const input = args[0];
const outIndex = args.indexOf("--out");
const output = outIndex >= 0 ? args[outIndex + 1] : "index.generated.html";
if (!input || (outIndex >= 0 && !output)) {
  console.error("Usage: node scripts/build-project.mjs <project.json> [--out output.html]");
  process.exit(2);
}
try {
  const project = JSON.parse(await readFile(resolve(input), "utf8"));
  await writeFile(resolve(output), renderHyperFramesDocument(project), "utf8");
  console.log("Generated " + resolve(output));
} catch (error) {
  console.error(error.message);
  process.exit(1);
}
