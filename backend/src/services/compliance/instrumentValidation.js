import { validateMultiIntervalRanges } from './multiIntervalHelper.js';

/**
 * Instrument Configuration Validator
 * Validates fundamental metrological relationships according to OIML R 76-1:2006.
 */

export const VALID_ACCURACY_CLASSES = ['I', 'II', 'III', 'IIII'];

// OIML Table 3 Limits for n = Max / e
export const TABLE_3_N_LIMITS = {
  I: { minN: 50000, maxN: Infinity, minCapacityFactorE: 100 },
  II: { minN: 100, maxN: 100000, minCapacityFactorE: 20 },
  III: { minN: 100, maxN: 10000, minCapacityFactorE: 20 },
  IIII: { minN: 100, maxN: 1000, minCapacityFactorE: 10 },
};

export function validateInstrumentConfig(instrument) {
  const errors = [];
  const warnings = [];

  if (!instrument || typeof instrument !== 'object') {
    return {
      valid: false,
      errors: ['Instrument configuration object is required'],
      warnings: [],
      n: null,
      derivedValues: {},
    };
  }

  const {
    manufacturer,
    manufacturerId,
    modelName,
    model,
    serialNumber,
    maxCapacity,
    minCapacity,
    verificationScaleInterval,
    scaleInterval,
    accuracyClass,
    multiIntervalRanges,
    powerSource,
    indicationType,
    hasTare,
    hasZeroSetting,
    isPortable,
    installationType,
    loadReceptorType,
    receptorType,
  } = instrument;

  // 1. Max capacity validation
  if (maxCapacity === undefined || maxCapacity === null) {
    errors.push('Maximum capacity (maxCapacity) is required');
  } else if (typeof maxCapacity !== 'number' || isNaN(maxCapacity) || maxCapacity <= 0) {
    errors.push(`maxCapacity (${maxCapacity}) must be a positive number greater than 0`);
  }

  // 2. Min capacity validation
  if (minCapacity === undefined || minCapacity === null) {
    errors.push('Minimum capacity (minCapacity) is required');
  } else if (typeof minCapacity !== 'number' || isNaN(minCapacity) || minCapacity < 0) {
    errors.push(`minCapacity (${minCapacity}) cannot be negative`);
  }

  // 3. Max > Min relationship
  if (
    typeof maxCapacity === 'number' &&
    typeof minCapacity === 'number' &&
    maxCapacity <= minCapacity
  ) {
    errors.push(
      `maxCapacity (${maxCapacity}) must be strictly greater than minCapacity (${minCapacity})`
    );
  }

  // 4. Verification scale interval (e) validation
  if (verificationScaleInterval === undefined || verificationScaleInterval === null) {
    errors.push('Verification scale interval (verificationScaleInterval / e) is required');
  } else if (
    typeof verificationScaleInterval !== 'number' ||
    isNaN(verificationScaleInterval) ||
    verificationScaleInterval <= 0
  ) {
    errors.push(
      `verificationScaleInterval (${verificationScaleInterval}) must be a number strictly greater than 0`
    );
  }

  // 5. Scale interval (d) validation
  if (scaleInterval !== undefined && scaleInterval !== null) {
    if (typeof scaleInterval !== 'number' || isNaN(scaleInterval) || scaleInterval <= 0) {
      errors.push(`scaleInterval (${scaleInterval}) must be a positive number greater than 0`);
    } else if (
      typeof verificationScaleInterval === 'number' &&
      verificationScaleInterval > 0 &&
      scaleInterval > verificationScaleInterval
    ) {
      // OIML R 76-1 Clause 3.1.2: d <= e
      warnings.push(
        `Scale interval d (${scaleInterval}) is greater than verification scale interval e (${verificationScaleInterval}). According to OIML R 76 Clause 3.1.2, d <= e.`
      );
    }
  }

  // 6. Accuracy Class validation
  const normalizedClass = accuracyClass ? String(accuracyClass).toUpperCase().trim() : null;
  if (!normalizedClass) {
    errors.push('Accuracy class is required');
  } else if (!VALID_ACCURACY_CLASSES.includes(normalizedClass)) {
    errors.push(
      `Invalid accuracyClass "${accuracyClass}". Must be one of: ${VALID_ACCURACY_CLASSES.join(', ')}`
    );
  }

  // 7. Calculate n = Max / e & check against Table 3 limits
  let n = null;
  let minCapacityFactorE = null;
  if (
    typeof maxCapacity === 'number' &&
    maxCapacity > 0 &&
    typeof verificationScaleInterval === 'number' &&
    verificationScaleInterval > 0
  ) {
    n = Math.round((maxCapacity / verificationScaleInterval) * 1e8) / 1e8;
    minCapacityFactorE = Math.round((minCapacity / verificationScaleInterval) * 1e8) / 1e8;

    if (normalizedClass && TABLE_3_N_LIMITS[normalizedClass]) {
      const limits = TABLE_3_N_LIMITS[normalizedClass];
      if (n < limits.minN) {
        warnings.push(
          `Number of verification scale intervals n (${n}) is less than minimum ${limits.minN} for Class ${normalizedClass} (Table 3).`
        );
      }
      if (limits.maxN && n > limits.maxN) {
        warnings.push(
          `Number of verification scale intervals n (${n}) exceeds maximum ${limits.maxN} for Class ${normalizedClass} (Table 3).`
        );
      }
      if (minCapacityFactorE < limits.minCapacityFactorE) {
        warnings.push(
          `Min capacity in terms of e (${minCapacityFactorE} e) is less than recommended minimum ${limits.minCapacityFactorE} e for Class ${normalizedClass} (Table 3).`
        );
      }
    }
  }

  // 8. Multi-interval validation if configured
  const isMultiInterval = Array.isArray(multiIntervalRanges) && multiIntervalRanges.length > 0;
  if (isMultiInterval) {
    const multiVal = validateMultiIntervalRanges(multiIntervalRanges);
    if (!multiVal.valid) {
      errors.push(...multiVal.errors);
    }
    // Class III Table 4 ratio validation: Max1 / e2 >= 500
    if (normalizedClass === 'III' && multiIntervalRanges.length >= 2) {
      const ratio = multiIntervalRanges[0].max / multiIntervalRanges[1].e;
      if (ratio < 500) {
        errors.push(`Class III multi-interval ratio violation: Max1 (${multiIntervalRanges[0].max}) / e2 (${multiIntervalRanges[1].e}) = ${ratio} < 500`);
      }
    }
  }

  // 9. Informational / metrological checks
  const mfg = manufacturer || manufacturerId;
  if (!mfg) {
    warnings.push('Manufacturer identifier is not specified.');
  }

  const mdl = modelName || model;
  if (!mdl) {
    warnings.push('Model designation is not specified.');
  }

  // Derived properties useful for compliance calculations and applicability
  const powerStr = powerSource ? String(powerSource).toLowerCase().trim() : '';
  const isElectronic = powerStr.length > 0 && !powerStr.includes('mechanical');

  const installStr = installationType ? String(installationType).toLowerCase().trim() : '';
  const indicStr = indicationType ? String(indicationType).toLowerCase().trim() : '';
  const isMobile =
    isPortable === true ||
    installStr.includes('portable') ||
    installStr.includes('mobile') ||
    indicStr.includes('mobile');

  const effectiveReceptorType = receptorType || loadReceptorType || 'four_points';

  const derivedValues = {
    n,
    accuracyClass: normalizedClass,
    isElectronic,
    isMobile,
    isMultiInterval,
    hasTare: hasTare !== false,
    hasZeroSetting: hasZeroSetting !== false,
    indicationType: indicStr.includes('analog') ? 'Analog' : 'Digital',
    receptorType: effectiveReceptorType,
    minCapacityInE: minCapacityFactorE,
    maxInE: n,
  };

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    n,
    derivedValues,
  };
}
