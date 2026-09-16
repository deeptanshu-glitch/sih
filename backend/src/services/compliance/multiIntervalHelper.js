/**
 * Multi-Interval Helper
 * Centralized utility for multi-interval and multiple-range weighing instruments
 * according to OIML R 76-1:2006 Clause 3.3 and Clause 3.4.
 */

/**
 * Validates multi-interval configuration ranges.
 * @param {Array<{ max: number, e: number }>} ranges
 * @returns {{ valid: boolean, errors: string[] }}
 */
export function validateMultiIntervalRanges(ranges) {
  const errors = [];
  if (!Array.isArray(ranges) || ranges.length === 0) {
    return { valid: true, errors: [] };
  }

  let prevMax = 0;
  for (let i = 0; i < ranges.length; i++) {
    const range = ranges[i];
    if (typeof range.max !== 'number' || isNaN(range.max) || range.max <= prevMax) {
      errors.push(
        `Multi-interval range ${i + 1}: max (${range.max}) must be strictly greater than previous limit (${prevMax})`
      );
    }
    if (typeof range.e !== 'number' || isNaN(range.e) || range.e <= 0) {
      errors.push(`Multi-interval range ${i + 1}: e (${range.e}) must be a positive number greater than 0`);
    }
    if (typeof range.max === 'number') {
      prevMax = range.max;
    }
  }

  return {
    valid: errors.length === 0,
    errors,
  };
}

/**
 * Resolves the active partial weighing range for a given load on a multi-interval instrument.
 * According to OIML R 76-1:2006 Clause 3.3.2, for a load L, the applicable range i is
 * the one where Max_{i-1} < L <= Max_i (with Max_0 = 0).
 *
 * @param {number} load - Absolute test load in engineering units
 * @param {Array<{ max: number, e: number }>} multiIntervalRanges - Ordered partial ranges
 * @returns {{ rangeIndex: number, range: { max: number, e: number } | null }}
 */
export function getApplicableRange(load, multiIntervalRanges) {
  if (!Array.isArray(multiIntervalRanges) || multiIntervalRanges.length === 0) {
    return { rangeIndex: 0, range: null };
  }

  const absLoad = Math.abs(load);
  for (let i = 0; i < multiIntervalRanges.length; i++) {
    if (absLoad <= multiIntervalRanges[i].max + 1e-9) {
      return {
        rangeIndex: i,
        range: multiIntervalRanges[i],
      };
    }
  }

  // If load exceeds highest range max, use highest range
  const lastIndex = multiIntervalRanges.length - 1;
  return {
    rangeIndex: lastIndex,
    range: multiIntervalRanges[lastIndex],
  };
}

/**
 * Returns the applicable verification scale interval (e) for a given load.
 *
 * @param {number} load - Absolute test load
 * @param {number} baseE - Base instrument verification scale interval
 * @param {Array<{ max: number, e: number }>} [multiIntervalRanges] - Optional multi-interval ranges
 * @returns {number} The applicable verification scale interval (e)
 */
export function getApplicableE(load, baseE, multiIntervalRanges) {
  if (Array.isArray(multiIntervalRanges) && multiIntervalRanges.length > 0) {
    const { range } = getApplicableRange(load, multiIntervalRanges);
    if (range && typeof range.e === 'number' && range.e > 0) {
      return range.e;
    }
  }
  return baseE;
}
