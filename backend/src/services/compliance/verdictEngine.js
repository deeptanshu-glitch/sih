/**
 * Central Verdict Engine
 * Deterministic evaluation of actual measured/calculated values against allowed limits.
 * Handles IEEE 754 floating point precision boundaries and traceability metadata.
 */

const EPSILON = 1e-9;

/**
 * Evaluates a numeric result against a specified limit.
 *
 * @param {Object} options
 * @param {number} options.actual - The measured / calculated value
 * @param {number} options.limit - The authorized limit / MPE
 * @param {string} [options.comparisonOperator='<='] - '<=' | '<' | '>=' | '>' | '=='
 * @param {string} [options.ruleId] - Rule identifier for traceability
 * @param {string} [options.oimlReference] - OIML clause reference
 * @param {string} [options.ruleVersion='R76-1:2006'] - Rule standard version
 * @param {string} [options.description] - Custom explanation / description
 * @param {string} [options.unit=''] - Measurement unit
 * @returns {Object} Deterministic verdict object
 */
export function evaluateVerdict({
  actual,
  limit,
  comparisonOperator = '<=',
  ruleId = null,
  oimlReference = null,
  ruleVersion = 'R76-1:2006',
  description = null,
  unit = '',
}) {
  // If either value is missing or NaN, return an INCOMPLETE verdict
  if (
    actual === undefined ||
    actual === null ||
    typeof actual !== 'number' ||
    isNaN(actual) ||
    limit === undefined ||
    limit === null ||
    typeof limit !== 'number' ||
    isNaN(limit)
  ) {
    return {
      verdict: 'INCOMPLETE',
      passed: false,
      actual: actual ?? null,
      limit: limit ?? null,
      comparisonOperator,
      comparison: comparisonOperator,
      difference: null,
      excess: null,
      ruleId,
      oimlReference,
      ruleVersion,
      description: description || 'Incomplete data: actual or limit is not a valid number',
    };
  }

  let passed = false;
  const diff = Math.round((actual - limit) * 1e8) / 1e8;

  switch (comparisonOperator) {
    case '<=':
      passed = diff <= EPSILON;
      break;
    case '<':
      passed = diff < -EPSILON;
      break;
    case '>=':
      passed = -diff <= EPSILON;
      break;
    case '>':
      passed = -diff < -EPSILON;
      break;
    case '==':
      passed = Math.abs(diff) <= EPSILON;
      break;
    default:
      throw new Error(`Unsupported comparison operator: ${comparisonOperator}`);
  }

  const roundedActual = Math.round(actual * 1e8) / 1e8;
  const roundedLimit = Math.round(limit * 1e8) / 1e8;
  const verdict = passed ? 'PASS' : 'FAIL';

  // Calculate excess and margin
  let excess = 0;
  let margin = 0;
  if (comparisonOperator === '<=' || comparisonOperator === '<') {
    excess = passed ? 0 : Math.round((roundedActual - roundedLimit) * 1e8) / 1e8;
    margin = passed ? Math.round((roundedLimit - roundedActual) * 1e8) / 1e8 : 0;
  } else if (comparisonOperator === '>=' || comparisonOperator === '>') {
    excess = passed ? 0 : Math.round((roundedLimit - roundedActual) * 1e8) / 1e8;
    margin = passed ? Math.round((roundedActual - roundedLimit) * 1e8) / 1e8 : 0;
  }

  const uStr = unit ? ` ${unit}` : '';
  const defaultDesc = passed
    ? `PASS: Actual ${roundedActual}${uStr} ${comparisonOperator} Limit ${roundedLimit}${uStr} (Margin: ${margin}${uStr})`
    : `FAIL: Actual ${roundedActual}${uStr} violates ${comparisonOperator} Limit ${roundedLimit}${uStr} (Excess: ${excess}${uStr})`;

  return {
    verdict,
    passed,
    actual: roundedActual,
    limit: roundedLimit,
    comparisonOperator,
    comparison: comparisonOperator, // Backwards compatibility
    difference: diff,
    excess,
    margin,
    ruleId,
    oimlReference,
    ruleVersion,
    description: description || defaultDesc,
    explanation: defaultDesc,
  };
}
