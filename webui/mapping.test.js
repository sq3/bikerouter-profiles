import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { computeProfileValues, renderTemplate, buildFilename, TIERS, MIXES, HILLINESS_LEVELS } from "./mapping.js";

test("allroad tier + prefer-tarmac mix reproduces last session's smooth_gravel_mode=on values", () => {
  const values = computeProfileValues({ tier: "allroad", mix: "tarmac", hilliness: "moderate" });
  assert.equal(values.SURFACE_ASPHALT, 0.3);
  assert.equal(values.SMOOTHNESS_EXCELLENT, 0);
  assert.equal(values.SMOOTHNESS_GOOD, 0);
  assert.equal(values.SURFACE_GRAVEL, 1.2);
  assert.equal(values.TRACKTYPE_GRADE3, 2.5);
  assert.equal(values.UPHILLCOST, 100);
  assert.equal(values.DOWNHILLCOST, 60);
});

test("allroad tier + prefer-gravel mix reproduces the original base gravel-m11n.brf values", () => {
  const values = computeProfileValues({ tier: "allroad", mix: "gravel", hilliness: "none" });
  assert.equal(values.SURFACE_ASPHALT, 1.5);
  assert.equal(values.SMOOTHNESS_EXCELLENT, 0.9);
  assert.equal(values.SMOOTHNESS_GOOD, 0.8);
  assert.equal(values.SURFACE_GRAVEL, 0.5);
  assert.equal(values.UPHILLCOST, 0);
  assert.equal(values.DOWNHILLCOST, 0);
});

test("road tier keeps its ceiling fixed regardless of mix", () => {
  const values = computeProfileValues({ tier: "road", mix: "gravel", hilliness: "strong" });
  assert.equal(values.TRACKTYPE_GRADE3, 5);
  assert.equal(values.MTB_SCALE_1, 80);
  assert.equal(values.SURFACE_PEBBLESTONE_UNPAVED, 5);
  assert.equal(values.SURFACE_NATURAL, 8);
  assert.equal(values.UPHILLCOST, 180);
  assert.equal(values.DOWNHILLCOST, 110);
});

test("renderTemplate substitutes every placeholder and leaves surrounding text untouched", () => {
  const template = "assign surfacepenalty {{SURFACE_ASPHALT}}\nassign tracktypepenalty {{TRACKTYPE_GRADE3}}\n";
  const result = renderTemplate(template, { SURFACE_ASPHALT: 0.3, TRACKTYPE_GRADE3: 2.5 });
  assert.equal(result, "assign surfacepenalty 0.3\nassign tracktypepenalty 2.5\n");
});

test("renderTemplate throws if the template references a placeholder with no supplied value", () => {
  const template = "assign surfacepenalty {{SURFACE_ASPHALT}} {{UNKNOWN_TOKEN}}";
  assert.throws(
    () => renderTemplate(template, { SURFACE_ASPHALT: 0.3 }),
    /UNKNOWN_TOKEN/
  );
});

test("buildFilename encodes tier, mix, and hilliness into a descriptive name", () => {
  assert.equal(
    buildFilename({ tier: "allroad", mix: "tarmac", hilliness: "mild" }),
    "allroad-tarmac-mild.brf"
  );
  assert.equal(
    buildFilename({ tier: "road", mix: "balanced", hilliness: "strong" }),
    "road-balanced-strong.brf"
  );
});

test("template.brf has no leftover placeholders for every tier/mix/hilliness combination", () => {
  const template = readFileSync(new URL("./template.brf", import.meta.url), "utf8");
  for (const tier of TIERS) {
    for (const mix of MIXES) {
      for (const hilliness of HILLINESS_LEVELS) {
        const values = computeProfileValues({ tier, mix, hilliness });
        const rendered = renderTemplate(template, values);
        assert.doesNotMatch(rendered, /\{\{\w+\}\}/, `${tier}/${mix}/${hilliness} left a placeholder unfilled`);
      }
    }
  }
});
