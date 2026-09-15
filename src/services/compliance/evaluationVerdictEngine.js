import { determineApplicableTests } from './applicabilityEngine.js';

/**
 * Overall Evaluation Verdict Engine
 * Computes overall evaluation compliance status based on applicable tests.
 */
export function calculateEvaluationVerdict({ instrument, tests = [] }) {
  const applicability = determineApplicableTests(instrument);
  const applicableTests = applicability.tests.filter((t) => t.applicable);

  const testMap = new Map();
  tests.forEach((t) => {
    testMap.set(t.testType, t);
  });

  const evaluationSummary = [];
  let hasFailure = false;
  let hasIncomplete = false;
  let passedCount = 0;
  let failedCount = 0;
  let missingCount = 0;

  for (const appTest of applicableTests) {
    const executedTest = testMap.get(appTest.testType);

    if (!executedTest || !executedTest.verdict) {
      hasIncomplete = true;
      missingCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'MISSING',
        verdict: null,
      });
    } else if (executedTest.verdict === 'FAIL') {
      hasFailure = true;
      failedCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'COMPLETED',
        verdict: 'FAIL',
        ruleId: executedTest.ruleId,
        oimlReference: executedTest.oimlReference,
      });
    } else if (executedTest.verdict === 'PASS') {
      passedCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'COMPLETED',
        verdict: 'PASS',
        ruleId: executedTest.ruleId,
        oimlReference: executedTest.oimlReference,
      });
    } else {
      hasIncomplete = true;
      missingCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'INCOMPLETE',
        verdict: executedTest.verdict,
      });
    }
  }

  let overallVerdict = 'INCOMPLETE';
  if (hasFailure) {
    overallVerdict = 'FAIL';
  } else if (!hasIncomplete && passedCount === applicableTests.length) {
    overallVerdict = 'PASS';
  } else {
    overallVerdict = 'INCOMPLETE';
  }

  return {
    overallVerdict,
    instrumentId: instrument?._id || instrument?.id || null,
    totalApplicable: applicableTests.length,
    passedCount,
    failedCount,
    missingCount,
    testSummary: evaluationSummary,
    timestamp: new Date().toISOString(),
  };
}
