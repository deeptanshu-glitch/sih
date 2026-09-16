import { determineApplicableTests } from './applicabilityEngine.js';

/**
 * Overall Evaluation Verdict Engine
 * Combines individual OIML test results deterministically based on applicable tests
 * for the given evaluation type.
 */
export function calculateEvaluationVerdict({
  instrument,
  tests = [],
  evaluationType = 'typeApproval',
}) {
  // Determine applicable tests for this instrument and evaluation type
  const applicability = determineApplicableTests(instrument, evaluationType);
  const applicableTests = applicability.tests.filter((t) => t.applicable);

  // Group executed tests by testType to avoid duplicate silent overwrites
  const executedTestsByType = new Map();
  for (const t of tests) {
    if (!t || !t.testType) continue;
    if (!executedTestsByType.has(t.testType)) {
      executedTestsByType.set(t.testType, []);
    }
    executedTestsByType.get(t.testType).push(t);
  }

  const evaluationSummary = [];
  let passedCount = 0;
  let failedCount = 0;
  let missingCount = 0;
  let incompleteCount = 0;

  for (const appTest of applicableTests) {
    const executedList = executedTestsByType.get(appTest.testType) || [];

    if (executedList.length === 0) {
      missingCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'MISSING',
        verdict: null,
        ruleId: appTest.ruleId,
        oimlReference: appTest.oimlReference,
        ruleVersion: appTest.ruleVersion,
        explanation: `Required test "${appTest.name}" has not been performed yet`,
      });
      continue;
    }

    // If multiple executions exist, check if any failed
    const hasFail = executedList.some((t) => t.verdict === 'FAIL');
    const hasIncomplete = executedList.some((t) => t.verdict === 'INCOMPLETE' || !t.verdict);
    const allPass = executedList.every((t) => t.verdict === 'PASS');

    const primaryTest = executedList[executedList.length - 1]; // Latest executed test

    if (hasFail) {
      failedCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'COMPLETED',
        verdict: 'FAIL',
        ruleId: primaryTest.ruleId || appTest.ruleId,
        oimlReference: primaryTest.oimlReference || appTest.oimlReference,
        ruleVersion: primaryTest.ruleVersion || appTest.ruleVersion,
        explanation: primaryTest.explanation || `Test "${appTest.name}" resulted in FAIL`,
        executionsCount: executedList.length,
      });
    } else if (hasIncomplete) {
      incompleteCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'INCOMPLETE',
        verdict: 'INCOMPLETE',
        ruleId: primaryTest.ruleId || appTest.ruleId,
        oimlReference: primaryTest.oimlReference || appTest.oimlReference,
        ruleVersion: primaryTest.ruleVersion || appTest.ruleVersion,
        explanation: primaryTest.explanation || `Test "${appTest.name}" is incomplete`,
        executionsCount: executedList.length,
      });
    } else if (allPass) {
      passedCount++;
      evaluationSummary.push({
        testType: appTest.testType,
        name: appTest.name,
        applicable: true,
        status: 'COMPLETED',
        verdict: 'PASS',
        ruleId: primaryTest.ruleId || appTest.ruleId,
        oimlReference: primaryTest.oimlReference || appTest.oimlReference,
        ruleVersion: primaryTest.ruleVersion || appTest.ruleVersion,
        explanation: primaryTest.explanation || `Test "${appTest.name}" PASSED`,
        executionsCount: executedList.length,
      });
    }
  }

  // Deterministic Overall Verdict Logic (Phase 11):
  // 1. If any applicable completed test FAILS: overall = FAIL
  // 2. If all applicable tests are completed and PASS: overall = PASS
  // 3. If no test fails but required tests are missing/incomplete: overall = INCOMPLETE
  let overallVerdict = 'INCOMPLETE';
  if (failedCount > 0) {
    overallVerdict = 'FAIL';
  } else if (missingCount === 0 && incompleteCount === 0 && passedCount === applicableTests.length && applicableTests.length > 0) {
    overallVerdict = 'PASS';
  } else {
    overallVerdict = 'INCOMPLETE';
  }

  return {
    overallVerdict,
    instrumentId: instrument?._id || instrument?.id || null,
    evaluationType: applicability.evaluationType,
    totalApplicable: applicableTests.length,
    passedCount,
    failedCount,
    missingCount,
    incompleteCount,
    testSummary: evaluationSummary,
    timestamp: new Date().toISOString(),
  };
}
