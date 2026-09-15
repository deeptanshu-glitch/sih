import { getRule } from './ruleConfig.js';

/**
 * Central MPE Engine
 * Deterministic calculation of Maximum Permissible Errors
 * according to OIML R 76-1:2006 Clause 3.5.1 (Table 6) & Clause 3.5.2.
 */

export async function calculateMPE({
  accuracyClass,
  load,
  e,
  mode = 'initial', // 'initial' | 'service'
  multiIntervalRanges = null,
}) {
  if (load === undefined || load === null || typeof load !== 'number' || isNaN(load)) {
    throw new Error('Valid numeric test load is required to calculate MPE');
  }

  const absLoad = Math.abs(load);
  const normalizedClass = accuracyClass ? accuracyClass.toUpperCase() : 'III';

  // Support multi-interval instruments
  let applicableE = e;
  let rangeIndex = 0;
  if (Array.isArray(multiIntervalRanges) && multiIntervalRanges.length > 0) {
    const range = multiIntervalRanges.find((r, idx) => {
      rangeIndex = idx;
      return absLoad <= r.max;
    }) || multiIntervalRanges[multiIntervalRanges.length - 1];
    applicableE = range.e;
  }

  if (!applicableE || typeof applicableE !== 'number' || applicableE <= 0) {
    throw new Error(`Valid positive verification scale interval (e) is required, received: ${applicableE}`);
  }

  // Load expressed in verification scale intervals: m = load / e
  // Round to 8 decimal places to avoid IEEE 754 precision artifacts at boundaries (e.g. 500.00000000000006)
  const scaleIntervals = Math.round((absLoad / applicableE) * 1e8) / 1e8;

  // Retrieve rule configuration
  const ruleConfigObj = await getRule(`MPE_CLASS_${normalizedClass}`);
  const ruleId = ruleConfigObj?.ruleId || `MPE_CLASS_${normalizedClass}`;
  const oimlReference = ruleConfigObj?.oimlReference || 'OIML R 76-1:2006 Clause 3.5.1, Table 6';
  const ruleVersion = ruleConfigObj?.ruleVersion || 'R76-1:2006';

  let baseMpeInE = 0.5;

  switch (normalizedClass) {
    case 'I':
      if (scaleIntervals <= 50000) {
        baseMpeInE = 0.5;
      } else if (scaleIntervals <= 200000) {
        baseMpeInE = 1.0;
      } else {
        baseMpeInE = 1.5;
      }
      break;

    case 'II':
      if (scaleIntervals <= 5000) {
        baseMpeInE = 0.5;
      } else if (scaleIntervals <= 20000) {
        baseMpeInE = 1.0;
      } else {
        baseMpeInE = 1.5;
      }
      break;

    case 'III':
      if (scaleIntervals <= 500) {
        baseMpeInE = 0.5;
      } else if (scaleIntervals <= 2000) {
        baseMpeInE = 1.0;
      } else {
        baseMpeInE = 1.5;
      }
      break;

    case 'IIII':
      if (scaleIntervals <= 50) {
        baseMpeInE = 0.5;
      } else if (scaleIntervals <= 200) {
        baseMpeInE = 1.0;
      } else {
        baseMpeInE = 1.5;
      }
      break;

    default:
      throw new Error(`Unsupported accuracy class: ${accuracyClass}. Must be I, II, III, or IIII.`);
  }

  // Check initial vs in-service (Clause 3.5.2: In-service MPE = 2 * Initial MPE)
  const multiplier = mode === 'service' ? 2.0 : 1.0;
  const mpeInE = baseMpeInE * multiplier;
  const mpe = Math.round(mpeInE * applicableE * 1e8) / 1e8;

  return {
    mpe, // In engineering units (g, kg)
    mpeInE, // In multiples of e (e.g. 0.5, 1.0, 1.5 or 1.0, 2.0, 3.0)
    load: absLoad,
    scaleIntervals,
    accuracyClass: normalizedClass,
    e: applicableE,
    rangeIndex,
    mode,
    ruleId,
    oimlReference: mode === 'service' ? `${oimlReference} & Clause 3.5.2` : oimlReference,
    ruleVersion,
  };
}
