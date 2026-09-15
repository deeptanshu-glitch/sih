/**
 * Instrument Configuration Validator
 * Validates fundamental metrological relationships according to OIML R 76-1:2006.
 */

const VALID_ACCURACY_CLASSES = ['I', 'II', 'III', 'IIII'];

export function validateInstrumentConfig(instrument) {
  const errors = [];
  const warnings = [];

  if (!instrument || typeof instrument !== 'object') {
    return {
      valid: false,
      errors: ['Instrument configuration object is required'],
      warnings: [],
      n: null,
    };
  }

  const {
    maxCapacity,
    minCapacity,
    verificationScaleInterval,
    scaleInterval,
    accuracyClass,
    multiIntervalRanges,
  } = instrument;

  // Max capacity validation
  if (maxCapacity === undefined || maxCapacity === null) {
    errors.push('Maximum capacity (maxCapacity) is required');
  } else if (typeof maxCapacity !== 'number' || isNaN(maxCapacity) || maxCapacity <= 0) {
    errors.push(`maxCapacity (${maxCapacity}) must be a positive number greater than 0`);
  }

  // Min capacity validation
  if (minCapacity === undefined || minCapacity === null) {
    errors.push('Minimum capacity (minCapacity) is required');
  } else if (typeof minCapacity !== 'number' || isNaN(minCapacity) || minCapacity < 0) {
    errors.push(`minCapacity (${minCapacity}) cannot be negative`);
  }

  // Max > Min relationship
  if (
    typeof maxCapacity === 'number' &&
    typeof minCapacity === 'number' &&
    maxCapacity <= minCapacity
  ) {
    errors.push(
      `maxCapacity (${maxCapacity}) must be strictly greater than minCapacity (${minCapacity})`
    );
  }

  // Verification scale interval (e) validation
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

  // Scale interval (d) validation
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

  // Accuracy Class validation
  if (!accuracyClass) {
    errors.push('Accuracy class is required');
  } else if (!VALID_ACCURACY_CLASSES.includes(accuracyClass)) {
    errors.push(
      `Invalid accuracyClass "${accuracyClass}". Must be one of: ${VALID_ACCURACY_CLASSES.join(', ')}`
    );
  }

  // Calculate n = Max / e
  let n = null;
  if (
    typeof maxCapacity === 'number' &&
    maxCapacity > 0 &&
    typeof verificationScaleInterval === 'number' &&
    verificationScaleInterval > 0
  ) {
    n = Math.round((maxCapacity / verificationScaleInterval) * 1e8) / 1e8;
    if (n < 100 && accuracyClass && accuracyClass !== 'IIII') {
      warnings.push(`Number of verification scale intervals n (${n}) is less than 100.`);
    }
  }

  // Multi-interval validation if configured
  if (Array.isArray(multiIntervalRanges) && multiIntervalRanges.length > 0) {
    let prevMax = 0;
    multiIntervalRanges.forEach((range, idx) => {
      if (typeof range.max !== 'number' || range.max <= prevMax) {
        errors.push(
          `Multi-interval range ${idx + 1}: max (${range.max}) must be greater than previous limit (${prevMax})`
        );
      }
      if (typeof range.e !== 'number' || range.e <= 0) {
        errors.push(`Multi-interval range ${idx + 1}: e (${range.e}) must be greater than 0`);
      }
      prevMax = range.max;
    });
  }

  return {
    valid: errors.length === 0,
    errors,
    warnings,
    n,
  };
}
