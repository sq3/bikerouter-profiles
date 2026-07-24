const TIER_VALUES = {
  road: {
    TRACKTYPE_GRADE3: 5,
    TRACKTYPE_GRADE4: 9,
    TRACKTYPE_GRADE5: 15,
    TRACKTYPE_UNKNOWN: 6,
    MTB_SCALE_0_PLUS: 5,
    MTB_SCALE_1_MINUS: 20,
    MTB_SCALE_1: 80,
    MTB_SCALE_1_PLUS: 150,
    SAC_SCALE_HIKING: 40,
    SURFACE_PEBBLESTONE_UNPAVED: 5,
    SURFACE_NATURAL: 8,
    gravelBaseline: 4,
  },
  allroad: {
    TRACKTYPE_GRADE3: 2.5,
    TRACKTYPE_GRADE4: 5,
    TRACKTYPE_GRADE5: 9,
    TRACKTYPE_UNKNOWN: 4,
    MTB_SCALE_0_PLUS: 3,
    MTB_SCALE_1_MINUS: 15,
    MTB_SCALE_1: 60,
    MTB_SCALE_1_PLUS: 90,
    SAC_SCALE_HIKING: 20,
    SURFACE_PEBBLESTONE_UNPAVED: 2.0,
    SURFACE_NATURAL: 3.5,
    gravelBaseline: 0.8,
  },
  mountain: {
    TRACKTYPE_GRADE3: 1,
    TRACKTYPE_GRADE4: 2,
    TRACKTYPE_GRADE5: 4,
    TRACKTYPE_UNKNOWN: 2,
    MTB_SCALE_0_PLUS: 0.5,
    MTB_SCALE_1_MINUS: 3,
    MTB_SCALE_1: 15,
    MTB_SCALE_1_PLUS: 25,
    SAC_SCALE_HIKING: 5,
    SURFACE_PEBBLESTONE_UNPAVED: 0.3,
    SURFACE_NATURAL: 1.5,
    gravelBaseline: 0.3,
  },
};

const MIX_VALUES = {
  gravel: { SURFACE_ASPHALT: 1.5, SMOOTHNESS_EXCELLENT: 0.9, SMOOTHNESS_GOOD: 0.8, gravelDelta: -0.3 },
  balanced: { SURFACE_ASPHALT: 0.8, SMOOTHNESS_EXCELLENT: 0.4, SMOOTHNESS_GOOD: 0.3, gravelDelta: 0 },
  tarmac: { SURFACE_ASPHALT: 0.3, SMOOTHNESS_EXCELLENT: 0, SMOOTHNESS_GOOD: 0, gravelDelta: 0.4 },
};

const HILLINESS_VALUES = {
  none: { UPHILLCOST: 0, DOWNHILLCOST: 0 },
  mild: { UPHILLCOST: 50, DOWNHILLCOST: 30 },
  moderate: { UPHILLCOST: 100, DOWNHILLCOST: 60 },
  strong: { UPHILLCOST: 180, DOWNHILLCOST: 110 },
};

export const TIERS = Object.keys(TIER_VALUES);
export const MIXES = Object.keys(MIX_VALUES);
export const HILLINESS_LEVELS = Object.keys(HILLINESS_VALUES);

function round2(n) {
  return Math.round(n * 100) / 100;
}

export function computeProfileValues({ tier, mix, hilliness }) {
  const tierValues = TIER_VALUES[tier];
  if (!tierValues) throw new Error(`Unknown tier: ${tier}`);
  const mixValues = MIX_VALUES[mix];
  if (!mixValues) throw new Error(`Unknown mix: ${mix}`);
  const hillinessValues = HILLINESS_VALUES[hilliness];
  if (!hillinessValues) throw new Error(`Unknown hilliness: ${hilliness}`);

  const { gravelBaseline, ...tierRest } = tierValues;
  const { gravelDelta, ...mixRest } = mixValues;

  return {
    ...tierRest,
    ...mixRest,
    ...hillinessValues,
    SURFACE_GRAVEL: round2(gravelBaseline + gravelDelta),
  };
}

export function renderTemplate(templateText, values) {
  const missing = new Set();
  const rendered = templateText.replace(/\{\{(\w+)\}\}/g, (match, name) => {
    if (!(name in values)) {
      missing.add(name);
      return match;
    }
    return String(values[name]);
  });
  if (missing.size > 0) {
    throw new Error(`renderTemplate: no value supplied for placeholder(s): ${[...missing].join(", ")}`);
  }
  return rendered;
}

export function buildFilename({ tier, mix, hilliness }) {
  return `${tier}-${mix}-${hilliness}.brf`;
}
