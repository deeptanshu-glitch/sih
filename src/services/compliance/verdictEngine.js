/**
 * Central Verdict Engine
 * Deterministic evaluation of calculated values against limits.
 * Handles IEEE 754 floating point precision boundaries.
 */

const EPSILON = 1e-9;

export function evaluateVerdict({
  actual,
  limit,
  comparisonOperator = '<=',
  ruleId = null,
  oimlReference = null,
  ruleVersion = 'R76-1:2006',
  description = null,
}) {
  if (typeof actual !== 'number' || isNaN(actual)) {
    throw new Error(`Actual value must be a valid number, received: ${actual}`);
  }
  if (typeof limit !== 'number' || isNaN(limit)) {
    throw new Error(`Limit value must be a valid number, received: ${limit}`);
  }

  let passed = false;
  const diff = actual - limit;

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

  const verdict = passed ? 'PASS' : 'FAIL';

  return {
    verdict,
    passed,
    actual: Math.round(actual * 1e8) / 1e8,
    limit: Math.round(limit * 1e8) / 1e8,
    comparison: comparisonOperator,
    ruleId,
    oimlReference,
    ruleVersion,
    description: description || `${actual} ${comparisonOperator} ${limit}`,
  };
}
