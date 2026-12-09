import test from "node:test";
import assert from "node:assert/strict";
import { resolveEffectConfig, composeMotionPreset } from "../studio/motion-engine.js";
import { readFileSync } from "node:fs";
const presets = JSON.parse(readFileSync(new URL("../studio/motion-presets.json", import.meta.url), "utf8"));

test("effect config merges defaults with validated overrides", () => {
 const config=resolveEffectConfig("camera-shake",{shakeIntensity:1.5,shakeRotation:false});
 assert.equal(config.values.shakeIntensity,1.5);
 assert.equal(config.values.shakeRotation,false);
 assert.equal(config.values.shakeFrequency,1);
});

test("effect config rejects unknown and out-of-range parameters", () => {
 assert.throws(()=>resolveEffectConfig("camera-shake",{shakeIntensity:4}),/<= 3/);
 assert.throws(()=>resolveEffectConfig("camera-shake",{randomSeed:1}),/Unknown parameter/);
 assert.throws(()=>resolveEffectConfig("editorial-flash-overlay",{"--hf-editorial-flash-wash":"999 0 0"}),/RGB channel/);
});

test("presets compose into ordered, targeted effect instances", () => {
 const preset=presets.presets.find((item)=>item.id==="tech-impact");
 const result=composeMotionPreset(preset,{"camera-punch":{zoom:0.2}});
 assert.equal(result.effects.length,2);
 assert.equal(result.effects[0].config.values.zoom,0.2);
 assert.equal(result.effects[0].target,"hero-card");
});

test("preset rejects duplicate instances, unknown effects and invalid ranges", () => {
 assert.throws(()=>composeMotionPreset({id:"bad",effects:[{effectId:"camera-shake",instanceId:"x"},{effectId:"camera-shake",instanceId:"x"}]}),/Duplicate/);
 assert.throws(()=>composeMotionPreset({id:"bad",effects:[{effectId:"missing"}]}),/Unknown motion effect/);
 assert.throws(()=>composeMotionPreset({id:"bad",effects:[{effectId:"camera-shake",start:2,end:1}]}),/Invalid end/);
});
