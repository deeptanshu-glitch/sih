import { getRule } from './ruleConfig.js';
import { getApplicableE, getApplicableRange } from './multiIntervalHelper.js';

/**
 * Central MPE Engine
 * Deterministic calculation of Maximum Permissible Errors
 * according to OIML R 76-1:2006 Clause 3.5.1 (Table 6) & Clause 3.5.2.
 *
 * Uses ruleConfig as the single source of truth for all MPE step limits.
 */

export async function calculateMPE({
  accuracyClass,
  load,
  e,
  mode = 'initial', // 'initial' | 'service' | 'initial_verification' | 'in_service'
  multiIntervalRanges = null,
}) {
  if (load === undefined || load === null || typeof load !== 'number' || isNaN(load)) {
    throw new Error('Valid numeric test load is required to calculate MPE');
  }

  const absLoad = Math.abs(load);
  const normalizedClass = accuracyClass ? accuracyClass.toUpperCase().trim() : 'III';

  if (!['I', 'II', 'III', 'IIII'].includes(normalizedClass)) {
    throw new Error(`Unsupported accuracy class: ${accuracyClass}. Must be I, II, III, or IIII.`);
  }

  // Determine applicable e and range index for multi-interval instruments
  const applicableE = getApplicableE(absLoad, e, multiIntervalRanges);
  const { rangeIndex } = getApplicableRange(absLoad, multiIntervalRanges);

  if (!applicableE || typeof applicableE !== 'number' || applicableE <= 0) {
    throw new Error(`Valid positive verification scale interval (e) is required, received: ${applicableE}`);
  }

  // Load expressed in verification scale intervals: m = load / e
  // Round to 8 decimal places to eliminate IEEE 754 precision artifacts at boundaries (e.g. 500.00000000000006)
  const scaleIntervals = Math.round((absLoad / applicableE) * 1e8) / 1e8;

  // Retrieve authoritative rule configuration from single source of truth
  const ruleConfigObj = await getRule(`MPE_CLASS_${normalizedClass}`);
  if (!ruleConfigObj || !ruleConfigObj.limits || !Array.isArray(ruleConfigObj.limits.initial)) {
    throw new Error(`MPE rule configuration missing or invalid for accuracy class ${normalizedClass}`);
  }

  const ruleId = ruleConfigObj.ruleId || `MPE_CLASS_${normalizedClass}`;
  const oimlReference = ruleConfigObj.oimlReference || 'OIML R 76-1:2006 Clause 3.5.1, Table 6';
  const ruleVersion = ruleConfigObj.ruleVersion || 'R76-1:2006';

  // Read step limits dynamically from ruleConfig
  const steps = ruleConfigObj.limits.initial;
  // If load exceeds all defined step thresholds, it remains in the final MPE bracket
  let baseMpeInE = steps.length > 0 ? steps[steps.length - 1].mpeInE : 1.5;

  for (const step of steps) {
    if (scaleIntervals <= step.maxLoadInE + 1e-9) {
      baseMpeInE = step.mpeInE;
      break;
    }
  }

  // Normalize mode
  const isServiceMode = mode === 'service' || mode === 'in_service' || mode === 'inService';
  const multiplier = isServiceMode ? (ruleConfigObj.limits.serviceMultiplier || 2.0) : 1.0;

  const mpeInE = Math.round(baseMpeInE * multiplier * 1e8) / 1e8;
  const mpe = Math.round(mpeInE * applicableE * 1e8) / 1e8;

  return {
    mpe, // In engineering units (g, kg)
    mpeInE, // In multiples of e (e.g. 0.5, 1.0, 1.5 or 1.0, 2.0, 3.0)
    load: absLoad,
    scaleIntervals,
    accuracyClass: normalizedClass,
    e: applicableE,
    rangeIndex,
    mode: isServiceMode ? 'service' : 'initial',
    ruleId,
    oimlReference: isServiceMode ? `${oimlReference} & Clause 3.5.2` : oimlReference,
    ruleVersion,
  };
}
