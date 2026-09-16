import { validateInstrumentConfig } from './instrumentValidation.js';
import { getRule } from './ruleConfig.js';

/**
 * Instrument Classification Engine
 * Evaluates instrument parameters against OIML R 76-1:2006 Table 3.
 */

const OIML_TABLE_3_CLASSES = {
  I: {
    name: 'Special',
    ruleId: 'CLASS_I_SPEC',
    minE: 0.001, // 1 mg (in grams)
    minCapacityFactor: 100, // Min = 100 * e
    minN: 50000,
    maxN: Infinity,
  },
  II: {
    name: 'High',
    ruleId: 'CLASS_II_SPEC',
    ranges: [
      { minE: 0.001, maxE: 0.05, minCapacityFactor: 20, minN: 100, maxN: 100000 },
      { minE: 0.1, maxE: Infinity, minCapacityFactor: 50, minN: 5000, maxN: 100000 },
    ],
  },
  III: {
    name: 'Medium',
    ruleId: 'CLASS_III_SPEC',
    ranges: [
      { minE: 0.1, maxE: 2.0, minCapacityFactor: 20, minN: 100, maxN: 10000 },
      { minE: 5.0, maxE: Infinity, minCapacityFactor: 20, minN: 500, maxN: 10000 },
    ],
  },
  IIII: {
    name: 'Ordinary',
    ruleId: 'CLASS_IIII_SPEC',
    ranges: [
      { minE: 5.0, maxE: Infinity, minCapacityFactor: 10, minN: 100, maxN: 1000 },
    ],
  },
};

export async function classifyInstrument(instrument) {
  const validation = validateInstrumentConfig(instrument);
  if (!validation.valid) {
    return {
      valid: false,
      accuracyClass: instrument?.accuracyClass || null,
      n: null,
      errors: validation.errors,
      eligibleClasses: [],
      applicableRules: [],
      oimlReference: 'OIML R 76-1:2006 Clause 3.2, Table 3',
    };
  }

  const { maxCapacity, minCapacity, verificationScaleInterval: e, accuracyClass } = instrument;
  const n = validation.n;
  const eligibleClasses = [];
  const details = {};

  // Check Class I
  const specI = OIML_TABLE_3_CLASSES.I;
  const isClassI = e >= specI.minE && n >= specI.minN && minCapacity >= specI.minCapacityFactor * e;
  if (isClassI) eligibleClasses.push('I');
  details.I = { eligible: isClassI, minN: specI.minN, maxN: 'None', minCapacityMin: specI.minCapacityFactor * e };

  // Check Class II
  let isClassII = false;
  for (const r of OIML_TABLE_3_CLASSES.II.ranges) {
    const eMatch = e >= r.minE && (r.maxE === Infinity || e <= r.maxE);
    if (eMatch && n >= r.minN && n <= r.maxN && minCapacity >= r.minCapacityFactor * e) {
      isClassII = true;
      break;
    }
  }
  if (isClassII) eligibleClasses.push('II');
  details.II = { eligible: isClassII };

  // Check Class III
  let isClassIII = false;
  for (const r of OIML_TABLE_3_CLASSES.III.ranges) {
    const eMatch = e >= r.minE && (r.maxE === Infinity || e <= r.maxE);
    if (eMatch && n >= r.minN && n <= r.maxN && minCapacity >= r.minCapacityFactor * e) {
      isClassIII = true;
      break;
    }
  }
  if (isClassIII) eligibleClasses.push('III');
  details.III = { eligible: isClassIII };

  // Check Class IIII
  let isClassIIII = false;
  for (const r of OIML_TABLE_3_CLASSES.IIII.ranges) {
    const eMatch = e >= r.minE && (r.maxE === Infinity || e <= r.maxE);
    if (eMatch && n >= r.minN && n <= r.maxN && minCapacity >= r.minCapacityFactor * e) {
      isClassIIII = true;
      break;
    }
  }
  if (isClassIIII) eligibleClasses.push('IIII');
  details.IIII = { eligible: isClassIIII };

  const ruleConfigObj = await getRule(`CLASS_${accuracyClass}_SPEC`);
  const ruleId = ruleConfigObj?.ruleId || `CLASS_${accuracyClass}_SPEC`;
  const oimlReference = ruleConfigObj?.oimlReference || 'OIML R 76-1:2006 Clause 3.2, Table 3';

  // Check if declared accuracyClass is compatible
  // If unit of measurement was not grams, e could be normalized, so we flag warning if not in eligible
  const isDeclaredValid = eligibleClasses.includes(accuracyClass);

  return {
    valid: true,
    accuracyClass,
    n,
    declaredClassCompatible: isDeclaredValid,
    eligibleClasses,
    details,
    ruleId,
    oimlReference,
    ruleVersion: ruleConfigObj?.ruleVersion || 'R76-1:2006',
    warnings: !isDeclaredValid
      ? [
          `Declared accuracy class ${accuracyClass} does not strictly match Table 3 bounds assuming e is in grams (n=${n}, e=${e}). Eligible classes under standard gram scale: [${eligibleClasses.join(', ') || 'None'}].`,
        ]
      : [],
  };
}
