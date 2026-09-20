import { calculateMPE } from './mpeEngine.js';
import { evaluateVerdict } from './verdictEngine.js';
import { getRule } from './ruleConfig.js';
import { validateInstrumentConfig } from './instrumentValidation.js';
import { getApplicableE, getSmallestE } from './multiIntervalHelper.js';

/**
 * Calculation Engine
 * Deterministic OIML R 76-1:2006 compliance calculations.
 * Fully implements all 14 OIML R 76 tests with rule traceability and strict validation.
 */

/**
 * Helper to calculate digital turning-point indication
 * P = I + 0.5 * e - deltaL (OIML R 76-1 Clause A.4.4.3)
 */
export function calculateCorrectedIndication(indication, deltaL, e) {
  if (deltaL === undefined || deltaL === null) {
    return indication;
  }
  return Math.round((indication + 0.5 * e - deltaL) * 1e8) / 1e8;
}

// ============================================================================
// 1. ACCURACY / WEIGHING PERFORMANCE TEST (Clause 3.5.1 & A.4.4)
// ============================================================================
export async function calculateAccuracyTest({ instrument, observations, mode = 'initial', evaluationType }) {
  const rawPoints = observations?.points || observations?.testPoints || [];
  const zeroError = observations?.zeroError || 0;

  if (!Array.isArray(rawPoints) || rawPoints.length === 0) {
    throw new Error('Accuracy test requires a non-empty array of test points in observations.points');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('ACCURACY_OIML');

  // Determine E0 from zero point if present in observations
  let E0 = zeroError;
  const zeroPt = rawPoints.find((p) => p.load === 0);
  if (zeroPt) {
    const zeroInd = zeroPt.indication !== undefined ? zeroPt.indication : zeroPt.indicatedValue;
    const P0 = calculateCorrectedIndication(zeroInd, zeroPt.deltaL, e);
    E0 = Math.round((P0 - 0) * 1e8) / 1e8;
  }

  const calculatedPoints = [];
  let allPass = true;

  for (const pt of rawPoints) {
    const { load, deltaL, direction = 'increasing' } = pt;
    const indication = pt.indication !== undefined ? pt.indication : pt.indicatedValue;
    if (load === undefined || load === null || typeof load !== 'number') {
      throw new Error('Each test point must include a valid numeric load');
    }
    if (indication === undefined || indication === null || typeof indication !== 'number') {
      throw new Error(`Test point for load ${load} must include a valid numeric indication`);
    }

    const applicableE = getApplicableE(load, e, multiIntervalRanges);
    const P = calculateCorrectedIndication(indication, deltaL, applicableE);
    const E = Math.round((P - load) * 1e8) / 1e8;
    const Ec = Math.round((E - E0) * 1e8) / 1e8;

    const mpeResult = await calculateMPE({
      accuracyClass,
      load,
      e,
      mode,
      multiIntervalRanges,
    });

    const pointVerdict = evaluateVerdict({
      actual: Math.abs(Ec),
      limit: mpeResult.mpe,
      comparisonOperator: '<=',
      ruleId: rule?.ruleId || 'ACCURACY_OIML',
      oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.5.1 & A.4.4',
      ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    });

    if (pointVerdict.verdict !== 'PASS') {
      allPass = false;
    }

    calculatedPoints.push({
      load,
      direction,
      indication,
      deltaL: deltaL ?? null,
      P,
      E,
      Ec,
      appliedMPE: mpeResult.mpe,
      mpeInE: mpeResult.mpeInE,
      scaleIntervals: mpeResult.scaleIntervals,
      verdict: pointVerdict.verdict,
      margin: pointVerdict.margin,
      excess: pointVerdict.excess,
    });
  }

  const verdict = allPass ? 'PASS' : 'FAIL';
  const explanation = allPass
    ? `PASS: All ${calculatedPoints.length} test points have corrected error |Ec| <= MPE`
    : `FAIL: One or more test points exceed allowed MPE`;

  return {
    testType: 'accuracy',
    status: 'COMPLETED',
    inputs: { pointsCount: rawPoints.length, zeroError: E0, mode },
    calculations: {
      zeroError: E0,
      totalPoints: calculatedPoints.length,
      points: calculatedPoints,
    },
    limits: {
      appliedMPE: calculatedPoints.map((p) => p.appliedMPE),
    },
    verdict,
    ruleId: rule?.ruleId || 'ACCURACY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.5.1 & A.4.4',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: {
      zeroError: E0,
      totalPoints: calculatedPoints.length,
      points: calculatedPoints,
    },
    appliedMPE: calculatedPoints.map((p) => p.appliedMPE),
  };
}

// ============================================================================
// 2. REPEATABILITY TEST (Clause 3.6.1 & A.4.4.5)
// ============================================================================
export async function calculateRepeatabilityTest({ instrument, observations, mode = 'initial', evaluationType }) {
  let load = observations?.load;
  let readings = observations?.readings || [];

  if (load === undefined && Array.isArray(observations?.testLoads) && observations.testLoads.length > 0) {
    load = observations.testLoads[0].load;
    readings = observations.testLoads[0].readings || [];
  }

  if (load === undefined || load === null || typeof load !== 'number') {
    throw new Error('Repeatability test requires a valid numeric test load in observations.load');
  }

  if (!Array.isArray(readings) || readings.length < 2) {
    throw new Error('Repeatability test requires at least 2 readings in observations.readings');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('REPEATABILITY_OIML');
  const applicableE = getApplicableE(load, e, multiIntervalRanges);

  const numericValues = readings.map((r, idx) => {
    if (typeof r === 'number' && !isNaN(r)) return r;
    if (r && typeof r.indication === 'number' && !isNaN(r.indication)) {
      return calculateCorrectedIndication(r.indication, r.deltaL, applicableE);
    }
    throw new Error(`Invalid reading at index ${idx} in repeatability test: ${JSON.stringify(r)}`);
  });

  const min = Math.min(...numericValues);
  const max = Math.max(...numericValues);
  const difference = Math.round((max - min) * 1e8) / 1e8;

  const mpeResult = await calculateMPE({
    accuracyClass,
    load,
    e,
    mode,
    multiIntervalRanges,
  });

  const verdictResult = evaluateVerdict({
    actual: difference,
    limit: mpeResult.mpe,
    comparisonOperator: '<=',
    ruleId: rule?.ruleId || 'REPEATABILITY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
  });

  const explanation =
    verdictResult.verdict === 'PASS'
      ? `PASS: Max difference (${difference}) <= MPE (${mpeResult.mpe})`
      : `FAIL: Max difference (${difference}) exceeds allowed MPE (${mpeResult.mpe})`;

  return {
    testType: 'repeatability',
    status: 'COMPLETED',
    inputs: { load, readingsCount: readings.length, mode },
    calculations: {
      load,
      readings: numericValues,
      min,
      max,
      difference,
    },
    calculated: {
      load,
      readingsCount: readings.length,
      values: numericValues,
      min,
      max,
      difference,
    },
    limits: {
      appliedMPE: mpeResult.mpe,
      mpeInE: mpeResult.mpeInE,
      mpe: mpeResult.mpe,
    },
    verdict: verdictResult.verdict,
    ruleId: rule?.ruleId || 'REPEATABILITY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    summary: {
      load,
      values: numericValues,
      min,
      max,
      difference,
    },
    appliedMPE: mpeResult.mpe,
  };
}

// ============================================================================
// 3. ECCENTRICITY TEST (Clause 3.6.2 & A.4.7)
// ============================================================================
export async function calculateEccentricityTest({ instrument, observations, mode = 'initial', evaluationType }) {
  let load = observations?.load;
  const receptorType = observations?.receptorType || 'four_points';
  const positions = observations?.positions || {};
  const zeroReading = observations?.zeroReading || 0;

  if (load === undefined && Array.isArray(positions) && positions.length > 0) {
    load = positions[0].load;
  }

  if (load === undefined || load === null || typeof load !== 'number') {
    throw new Error('Eccentricity test requires a valid numeric load in observations.load');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('ECCENTRICITY_OIML');
  const applicableE = getApplicableE(load, e, multiIntervalRanges);

  const mpeResult = await calculateMPE({
    accuracyClass,
    load,
    e,
    mode,
    multiIntervalRanges,
  });

  let E0 = 0;
  if (typeof zeroReading === 'number') {
    E0 = zeroReading;
  } else if (typeof zeroReading === 'object' && zeroReading !== null) {
    E0 = calculateCorrectedIndication(zeroReading.indication, zeroReading.deltaL, applicableE);
  }

  let posEntries = [];
  if (Array.isArray(positions)) {
    posEntries = positions;
  } else if (typeof positions === 'object' && positions !== null) {
    posEntries = Object.entries(positions).map(([name, val]) => {
      if (typeof val === 'number') {
        return { position: name, indication: val };
      }
      return { position: name, ...val };
    });
  }

  if (posEntries.length === 0) {
    throw new Error('Eccentricity test requires observation data for receptor positions');
  }

  let allPass = true;
  const evaluatedPositions = [];

  for (const entry of posEntries) {
    const { position, indication, deltaL } = entry;
    if (indication === undefined || indication === null || typeof indication !== 'number') {
      throw new Error(`Position ${position} is missing a valid numeric indication value`);
    }

    const P = calculateCorrectedIndication(indication, deltaL, applicableE);
    const E = Math.round((P - load) * 1e8) / 1e8;
    const Ec = Math.round((E - E0) * 1e8) / 1e8;

    const posVerdict = evaluateVerdict({
      actual: Math.abs(Ec),
      limit: mpeResult.mpe,
      comparisonOperator: '<=',
      ruleId: rule?.ruleId || 'ECCENTRICITY_OIML',
      oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.6.2 & A.4.7',
      ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    });

    if (posVerdict.verdict !== 'PASS') {
      allPass = false;
    }

    evaluatedPositions.push({
      position,
      indication,
      deltaL: deltaL ?? null,
      P,
      error: E,
      correctedError: Ec,
      appliedMPE: mpeResult.mpe,
      verdict: posVerdict.verdict,
      margin: posVerdict.margin,
      excess: posVerdict.excess,
    });
  }

  // OIML Clause 3.6.2.4: Rolling test load <= 0.8 * (Max + T+)
  const maxCapacity = instrument.maxCapacity || instrument.Max || 0;
  const additiveTare = instrument.maximumAdditiveTareEffect || observations.additiveTare || 0;
  const rollingRule = rule?.parameters?.receptorSupportRules?.rolling;
  const rollingFraction = typeof rollingRule?.fractionOfMax === 'number' ? rollingRule.fractionOfMax : 0.8;
  const maxRollingLoad = Math.round(rollingFraction * (maxCapacity + additiveTare) * 1e8) / 1e8;

  let loadPassed = true;
  let loadExplanation = null;
  if (receptorType === 'rolling' && maxCapacity > 0) {
    if (load > maxRollingLoad + 1e-9) {
      loadPassed = false;
      loadExplanation = `Rolling test load (${load}) exceeds maximum allowed load ${rollingFraction} * (Max + T+) (${maxRollingLoad})`;
    }
  }

  const passed = allPass && loadPassed;
  const verdict = passed ? 'PASS' : 'FAIL';
  let explanation = '';
  if (!loadPassed) {
    explanation = `FAIL: ${loadExplanation}`;
  } else if (allPass) {
    explanation = `PASS: All ${evaluatedPositions.length} positions have corrected error |Ec| <= MPE (${mpeResult.mpe})`;
  } else {
    explanation = `FAIL: One or more eccentric positions exceed MPE (${mpeResult.mpe})`;
  }

  return {
    testType: 'eccentricity',
    status: 'COMPLETED',
    inputs: { load, receptorType, positionsCount: evaluatedPositions.length },
    calculations: {
      load,
      receptorType,
      zeroReading: E0,
      positions: evaluatedPositions,
      ...(receptorType === 'rolling' ? { maxRollingLoad, loadPassed } : {}),
    },
    limits: {
      mpe: mpeResult.mpe,
      ...(receptorType === 'rolling' ? { maxRollingLoad } : {}),
    },
    verdict,
    ruleId: rule?.ruleId || 'ECCENTRICITY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.6.2 & A.4.7',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: {
      load,
      receptorType,
      zeroReading: E0,
      positions: evaluatedPositions,
      ...(receptorType === 'rolling' ? { maxRollingLoad, loadPassed } : {}),
    },
    appliedMPE: mpeResult.mpe,
  };
}

// ============================================================================
// 4. DISCRIMINATION TEST (Clause 3.8 & A.4.8)
// ============================================================================
export async function calculateDiscriminationTest({ instrument, observations, mode = 'initial', evaluationType }) {
  const { load, initialIndication, extraLoad, finalIndication } = observations || {};

  if (
    load === undefined ||
    load === null ||
    initialIndication === undefined ||
    initialIndication === null ||
    extraLoad === undefined ||
    extraLoad === null ||
    finalIndication === undefined ||
    finalIndication === null
  ) {
    throw new Error(
      'Discrimination test requires valid numeric load, initialIndication, extraLoad, and finalIndication in observations'
    );
  }

  const d = instrument.scaleInterval || instrument.verificationScaleInterval;
  const isAnalog = instrument.indicationType?.toLowerCase()?.includes('analog');
  const ruleId = isAnalog ? 'DISCRIMINATION_ANALOG' : 'DISCRIMINATION_DIGITAL';
  const rule = await getRule(ruleId);

  const indicationDelta = Math.round((finalIndication - initialIndication) * 1e8) / 1e8;

  let passed = false;
  let requiredChange = d;
  let description = '';

  if (!isAnalog) {
    // Digital: Clause 3.8.2.2 - extra load 1.4d smoothly placed shall increase indication by >= 1d
    requiredChange = d;
    passed = indicationDelta >= d - 1e-9;
    description = passed
      ? `PASS: Indication change (${indicationDelta}) >= 1.0d (${requiredChange}) under extra load 1.4d (${extraLoad})`
      : `FAIL: Indication change (${indicationDelta}) < 1.0d (${requiredChange}) under extra load 1.4d (${extraLoad})`;
  } else {
    // Analog: Clause 3.8.2.1 - extra load = 1.0 MPE causes displacement >= 0.7 * displacement of 1.0 MPE
    const mpeResult = await calculateMPE({
      accuracyClass: instrument.accuracyClass,
      load,
      e: instrument.verificationScaleInterval,
      mode,
      multiIntervalRanges: instrument.multiIntervalRanges,
    });
    requiredChange = Math.round(0.7 * mpeResult.mpe * 1e8) / 1e8;
    passed = indicationDelta >= requiredChange - 1e-9;
    description = passed
      ? `PASS: Permanent displacement (${indicationDelta}) >= 0.7 * MPE (${requiredChange})`
      : `FAIL: Permanent displacement (${indicationDelta}) < 0.7 * MPE (${requiredChange})`;
  }

  const verdict = passed ? 'PASS' : 'FAIL';

  return {
    testType: 'discrimination',
    status: 'COMPLETED',
    inputs: { load, initialIndication, extraLoad, finalIndication },
    calculations: {
      load,
      initialIndication,
      extraLoad,
      finalIndication,
      indicationDelta,
      requiredChange,
    },
    limits: {
      requiredChange,
    },
    verdict,
    ruleId: rule?.ruleId || ruleId,
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.8 & A.4.8',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation: description,
    // Backwards compatibility
    calculated: {
      load,
      initialIndication,
      extraLoad,
      finalIndication,
      indicationDelta,
      requiredChange,
    },
    appliedMPE: requiredChange,
    description,
  };
}

// ============================================================================
// 5. WARM-UP TEST (Clause 3.9.1 & A.5.2)
// ============================================================================
export async function calculateWarmupTest({ instrument, observations, mode = 'initial', evaluationType }) {
  const { testLoad, checkpoints = [] } = observations || {};

  if (!Array.isArray(checkpoints) || checkpoints.length < 2) {
    throw new Error('Warm-up test requires at least 2 time checkpoints in observations.checkpoints');
  }

  const e = instrument.verificationScaleInterval;
  const rule = await getRule('WARM_UP_OIML');

  const initialZero = checkpoints[0].zeroIndication ?? 0;
  const zeroDriftLimit = Math.round(0.25 * e * 1e8) / 1e8;

  let mpeResult = null;
  if (testLoad !== undefined && testLoad !== null && typeof testLoad === 'number') {
    mpeResult = await calculateMPE({
      accuracyClass: instrument.accuracyClass,
      load: testLoad,
      e,
      mode,
      multiIntervalRanges: instrument.multiIntervalRanges,
    });
  }

  let allPass = true;
  const evaluatedCheckpoints = [];

  for (const cp of checkpoints) {
    const { timeMinutes, zeroIndication, loadIndication } = cp;
    if (zeroIndication === undefined || zeroIndication === null || typeof zeroIndication !== 'number') {
      throw new Error(`Warm-up checkpoint at ${timeMinutes} min is missing a valid numeric zeroIndication`);
    }

    const zeroDrift = Math.round(Math.abs(zeroIndication - initialZero) * 1e8) / 1e8;
    const zeroPassed = zeroDrift <= zeroDriftLimit + 1e-9;

    let spanPassed = true;
    let spanError = null;

    if (testLoad !== undefined && loadIndication !== undefined && loadIndication !== null && mpeResult) {
      spanError = Math.round(Math.abs(loadIndication - testLoad) * 1e8) / 1e8;
      spanPassed = spanError <= mpeResult.mpe + 1e-9;
    }

    const checkpointPassed = zeroPassed && spanPassed;
    if (!checkpointPassed) {
      allPass = false;
    }

    evaluatedCheckpoints.push({
      timeMinutes,
      zeroIndication,
      zeroDrift,
      zeroDriftLimit,
      zeroVerdict: zeroPassed ? 'PASS' : 'FAIL',
      loadIndication: loadIndication ?? null,
      spanError,
      appliedMPE: mpeResult?.mpe ?? null,
      spanVerdict: spanPassed ? 'PASS' : 'FAIL',
      verdict: checkpointPassed ? 'PASS' : 'FAIL',
    });
  }

  const verdict = allPass ? 'PASS' : 'FAIL';
  const explanation = allPass
    ? `PASS: Zero drift <= 0.25e (${zeroDriftLimit}) and span error <= MPE across all checkpoints`
    : `FAIL: Warm-up stability violated zero drift (0.25e) or span error limit`;

  return {
    testType: 'warm_up',
    status: 'COMPLETED',
    inputs: { testLoad, checkpointsCount: checkpoints.length },
    calculations: {
      initialZero,
      zeroDriftLimit,
      testLoad: testLoad ?? null,
      appliedMPE: mpeResult?.mpe ?? null,
      checkpoints: evaluatedCheckpoints,
    },
    limits: {
      zeroDriftLimit,
      spanMPE: mpeResult?.mpe ?? null,
    },
    verdict,
    ruleId: rule?.ruleId || 'WARM_UP_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.1 & A.5.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: {
      initialZero,
      zeroDriftLimit,
      testLoad: testLoad ?? null,
      appliedMPE: mpeResult?.mpe ?? null,
      checkpoints: evaluatedCheckpoints,
    },
    appliedMPE: zeroDriftLimit,
  };
}

// ============================================================================
// 6. ZERO-SETTING & ZERO-TRACKING TEST (Clause 4.5.2 & A.4.1.2)
// ============================================================================
export async function calculateZeroSettingTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Zero-setting test requires observations object');
  }

  const { zeroError, indication, deltaL, zeroSettingType = 'semi_automatic' } = observations;
  const e1 = getSmallestE(instrument);
  const rule = await getRule('ZERO_SETTING_OIML');

  let actualZeroError = 0;
  if (zeroError !== undefined && zeroError !== null && typeof zeroError === 'number') {
    actualZeroError = Math.abs(zeroError);
  } else if (indication !== undefined && indication !== null && typeof indication === 'number') {
    const P0 = calculateCorrectedIndication(indication, deltaL, e1);
    actualZeroError = Math.abs(Math.round((P0 - 0) * 1e8) / 1e8);
  } else {
    throw new Error('Zero-setting test requires observations.zeroError or observations.indication');
  }

  // Clause 4.5.2: Effect of zero-setting device deviation shall not exceed 0.25 e1
  const zeroErrorLimit = Math.round(0.25 * e1 * 1e8) / 1e8;

  const verdictResult = evaluateVerdict({
    actual: actualZeroError,
    limit: zeroErrorLimit,
    comparisonOperator: '<=',
    ruleId: rule?.ruleId || 'ZERO_SETTING_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 4.5.2 & A.4.1.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    description: `Zero-setting deviation (${actualZeroError}) <= 0.25e1 (${zeroErrorLimit})`,
  });

  return {
    testType: 'zero_setting',
    status: 'COMPLETED',
    inputs: { zeroError: actualZeroError, zeroSettingType },
    calculations: {
      zeroError: actualZeroError,
      zeroErrorLimit,
      zeroSettingType,
    },
    limits: {
      zeroErrorLimit,
    },
    verdict: verdictResult.verdict,
    ruleId: rule?.ruleId || 'ZERO_SETTING_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 4.5.2 & A.4.1.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation: verdictResult.description,
    // Backwards compatibility
    calculated: { zeroError: actualZeroError, zeroErrorLimit, observations },
    appliedMPE: zeroErrorLimit,
  };
}

// ============================================================================
// 7. TARE MECHANISM TEST (Clause 4.6 & A.4.6)
// ============================================================================
export async function calculateTareTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Tare test requires observations object');
  }

  const {
    tareLoad,
    netLoad,
    netIndication,
    deltaL,
    zeroReturnAfterTare,
  } = observations;

  if (tareLoad === undefined || tareLoad === null || typeof tareLoad !== 'number' || tareLoad <= 0) {
    throw new Error('Tare test requires a positive numeric tareLoad in observations.tareLoad');
  }

  if (netLoad === undefined || netLoad === null || typeof netLoad !== 'number' || netLoad <= 0) {
    throw new Error('Tare test requires a positive numeric netLoad in observations.netLoad');
  }

  if (netIndication === undefined || netIndication === null || typeof netIndication !== 'number') {
    throw new Error('Tare test requires a numeric netIndication in observations.netIndication');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('TARE_OIML');
  const applicableE = getApplicableE(netLoad, e, multiIntervalRanges);
  const e1 = getSmallestE(instrument);

  // Corrected net indication and net error (Clause 4.6.1)
  const P_net = calculateCorrectedIndication(netIndication, deltaL, applicableE);
  const netError = Math.round(Math.abs(P_net - netLoad) * 1e8) / 1e8;

  // Clause 4.6.1: MPE for net load is MPE for the instrument for that load
  const mpeResult = await calculateMPE({
    accuracyClass,
    load: netLoad,
    e,
    mode,
    multiIntervalRanges,
  });

  const netVerdict = evaluateVerdict({
    actual: netError,
    limit: mpeResult.mpe,
    comparisonOperator: '<=',
    ruleId: rule?.ruleId || 'TARE_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 4.6.3 & A.4.6',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
  });

  // Zero return check if provided (Clause 4.6.4 / 4.6.3: <= 0.25 e1)
  let zeroReturnPassed = true;
  let zeroReturnLimit = Math.round(0.25 * e1 * 1e8) / 1e8;
  if (zeroReturnAfterTare !== undefined && zeroReturnAfterTare !== null && typeof zeroReturnAfterTare === 'number') {
    zeroReturnPassed = Math.abs(zeroReturnAfterTare) <= zeroReturnLimit + 1e-9;
  }

  // Tare setting accuracy check if provided (Clause 4.6.3: <= 0.25 e1 for multi-interval, 0.25 e otherwise)
  let tareSettingPassed = true;
  const tareSettingLimit = Math.round(0.25 * e1 * 1e8) / 1e8;
  const tareSettingError = observations.tareSettingError ?? observations.tareZeroError ?? observations.tareSettingAccuracy;
  if (tareSettingError !== undefined && tareSettingError !== null && typeof tareSettingError === 'number') {
    tareSettingPassed = Math.abs(tareSettingError) <= tareSettingLimit + 1e-9;
  }

  const passed = netVerdict.passed && zeroReturnPassed && tareSettingPassed;
  const verdict = passed ? 'PASS' : 'FAIL';
  let explanation = '';
  if (!netVerdict.passed) {
    explanation = `FAIL: Net weighing error (${netError}) exceeds MPE (${mpeResult.mpe}) under tare load ${tareLoad}`;
  } else if (!zeroReturnPassed) {
    explanation = `FAIL: Zero return after tare removal (${zeroReturnAfterTare}) exceeds limit 0.25e1 (${zeroReturnLimit})`;
  } else if (!tareSettingPassed) {
    explanation = `FAIL: Tare setting error (${tareSettingError}) exceeds limit 0.25e1 (${tareSettingLimit})`;
  } else {
    explanation = `PASS: Net weighing error (${netError}) <= MPE (${mpeResult.mpe}) with tare load ${tareLoad}`;
  }

  return {
    testType: 'tare',
    status: 'COMPLETED',
    inputs: { tareLoad, netLoad, netIndication },
    calculations: {
      tareLoad,
      netLoad,
      netIndication,
      P_net,
      netError,
      zeroReturnAfterTare: zeroReturnAfterTare ?? null,
      zeroReturnPassed,
      tareSettingError: tareSettingError ?? null,
      tareSettingPassed,
    },
    limits: {
      netMPE: mpeResult.mpe,
      zeroReturnLimit,
      tareSettingLimit,
    },
    verdict,
    ruleId: rule?.ruleId || 'TARE_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 4.6.3 & A.4.6',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { netError, appliedMPE: mpeResult.mpe, observations },
    appliedMPE: mpeResult.mpe,
  };
}

// ============================================================================
// 8. CREEP TEST (Clause 3.9.4.1 & A.4.11.1)
// ============================================================================
export async function calculateCreepTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Creep test requires observations object');
  }

  const { load, readings = [] } = observations;

  if (load === undefined || load === null || typeof load !== 'number' || load <= 0) {
    throw new Error('Creep test requires a positive test load near Max in observations.load');
  }

  if (!Array.isArray(readings) || readings.length < 2) {
    throw new Error('Creep test requires at least 2 time checkpoints (e.g. at 0.5, 15, and 30 min) in observations.readings');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('CREEP_OIML');

  const mpeResult = await calculateMPE({
    accuracyClass,
    load,
    e,
    mode,
    multiIntervalRanges,
  });

  // Sort readings by time
  const sorted = [...readings].sort((a, b) => a.timeMinutes - b.timeMinutes);
  const initial = sorted[0];
  const reading30 = sorted.find((r) => r.timeMinutes >= 28 && r.timeMinutes <= 32) || sorted[sorted.length - 1];
  const reading15 = sorted.find((r) => r.timeMinutes >= 13 && r.timeMinutes <= 17);

  if (initial.indication === undefined || reading30.indication === undefined) {
    throw new Error('Creep test readings must include indication values');
  }

  // Criterion 1: Total creep over 30 min <= 0.5 * MPE(L) (Clause 3.9.4.1)
  const totalCreep = Math.round(Math.abs(reading30.indication - initial.indication) * 1e8) / 1e8;
  const totalCreepLimit = Math.round(0.5 * mpeResult.mpe * 1e8) / 1e8;
  const totalCreepPass = totalCreep <= totalCreepLimit + 1e-9;

  // Criterion 2: Creep between 15 min and 30 min <= 0.2 * MPE(L) (Clause 3.9.4.1)
  let intermediateCreep = null;
  let intermediateLimit = Math.round(0.2 * mpeResult.mpe * 1e8) / 1e8;
  let intermediatePass = true;

  if (reading15 && reading15.indication !== undefined) {
    intermediateCreep = Math.round(Math.abs(reading30.indication - reading15.indication) * 1e8) / 1e8;
    intermediatePass = intermediateCreep <= intermediateLimit + 1e-9;
  }

  const passed = totalCreepPass && intermediatePass;
  const verdict = passed ? 'PASS' : 'FAIL';
  const explanation = passed
    ? `PASS: Total 30-min creep (${totalCreep}) <= 0.5 MPE (${totalCreepLimit})`
    : `FAIL: Creep drift (${totalCreep}) exceeds allowable limit (${totalCreepLimit})`;

  return {
    testType: 'creep',
    status: 'COMPLETED',
    inputs: { load, readingsCount: readings.length },
    calculations: {
      load,
      totalCreep,
      totalCreepLimit,
      totalCreepPass,
      intermediateCreep,
      intermediateLimit,
      intermediatePass,
    },
    limits: {
      totalCreepLimit,
      intermediateLimit,
    },
    verdict,
    ruleId: rule?.ruleId || 'CREEP_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.4.1 & A.4.11.1',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { totalCreep, totalCreepLimit, intermediateCreep, observations },
    appliedMPE: totalCreepLimit,
  };
}

// ============================================================================
// 9. ZERO RETURN TEST (Clause 3.9.4.2 & A.4.11.2)
// ============================================================================
export async function calculateZeroReturnTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Zero return test requires observations object');
  }

  const { initialZero = 0, finalZero, residualDeviation } = observations;
  const e1 = getSmallestE(instrument);
  const rule = await getRule('ZERO_RETURN_OIML');

  let deviation = 0;
  if (residualDeviation !== undefined && residualDeviation !== null && typeof residualDeviation === 'number') {
    deviation = Math.abs(residualDeviation);
  } else if (finalZero !== undefined && finalZero !== null && typeof finalZero === 'number') {
    deviation = Math.round(Math.abs(finalZero - initialZero) * 1e8) / 1e8;
  } else {
    throw new Error('Zero return test requires observations.finalZero or observations.residualDeviation');
  }

  // Clause 3.9.4.2: Zero deviation before and after load removal shall not exceed 0.5 e1 (or 0.5 e)
  const zeroReturnLimit = Math.round(0.5 * e1 * 1e8) / 1e8;

  const verdictResult = evaluateVerdict({
    actual: deviation,
    limit: zeroReturnLimit,
    comparisonOperator: '<=',
    ruleId: rule?.ruleId || 'ZERO_RETURN_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.4.2 & A.4.11.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    description: `Zero return deviation (${deviation}) <= 0.5e1 (${zeroReturnLimit})`,
  });

  return {
    testType: 'zero_return',
    status: 'COMPLETED',
    inputs: { initialZero, finalZero: finalZero ?? null, deviation },
    calculations: {
      initialZero,
      finalZero: finalZero ?? null,
      deviation,
      zeroReturnLimit,
    },
    limits: {
      zeroReturnLimit,
    },
    verdict: verdictResult.verdict,
    ruleId: rule?.ruleId || 'ZERO_RETURN_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.4.2 & A.4.11.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation: verdictResult.description,
    // Backwards compatibility
    calculated: { deviation, zeroReturnLimit, observations },
    appliedMPE: zeroReturnLimit,
  };
}

// ============================================================================
// 10. STATIC TEMPERATURE TEST (Clause 3.9.2.1, 3.9.2.2 & A.5.3.1)
// ============================================================================
export async function calculateTemperatureTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Static temperature test requires observations object');
  }

  const { runs = [] } = observations;
  if (!Array.isArray(runs) || runs.length === 0) {
    throw new Error('Static temperature test requires non-empty observations.runs array with temperature test series');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('TEMPERATURE_OIML');

  let allPass = true;
  const evaluatedRuns = [];

  for (const run of runs) {
    const { temperature, points = [] } = run;
    if (temperature === undefined || temperature === null || typeof temperature !== 'number') {
      throw new Error('Each temperature run must specify a numeric temperature in Celsius');
    }
    if (!Array.isArray(points) || points.length === 0) {
      throw new Error(`Temperature run at ${temperature}°C must include an array of test points`);
    }

    const evaluatedPoints = [];
    for (const pt of points) {
      const { load, indication, deltaL } = pt;
      if (load === undefined || indication === undefined) {
        throw new Error(`Point at ${temperature}°C requires load and indication`);
      }

      const applicableE = getApplicableE(load, e, multiIntervalRanges);
      const P = calculateCorrectedIndication(indication, deltaL, applicableE);
      const error = Math.round(Math.abs(P - load) * 1e8) / 1e8;

      const mpeResult = await calculateMPE({
        accuracyClass,
        load,
        e,
        mode,
        multiIntervalRanges,
      });

      const ptVerdict = error <= mpeResult.mpe + 1e-9;
      if (!ptVerdict) allPass = false;

      evaluatedPoints.push({
        load,
        indication,
        P,
        error,
        appliedMPE: mpeResult.mpe,
        verdict: ptVerdict ? 'PASS' : 'FAIL',
      });
    }

    evaluatedRuns.push({
      temperature,
      points: evaluatedPoints,
      runPass: evaluatedPoints.every((p) => p.verdict === 'PASS'),
    });
  }

  const verdict = allPass ? 'PASS' : 'FAIL';
  const explanation = allPass
    ? `PASS: Weighing errors at all ${evaluatedRuns.length} temperature steps comply with MPE`
    : `FAIL: One or more temperature steps violate MPE`;

  return {
    testType: 'temperature',
    status: 'COMPLETED',
    inputs: { runsCount: runs.length },
    calculations: {
      evaluatedRuns,
    },
    limits: {
      evaluatedRunsCount: evaluatedRuns.length,
    },
    verdict,
    ruleId: rule?.ruleId || 'TEMPERATURE_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.2.1, 3.9.2.2 & A.5.3.1',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { evaluatedRuns, observations },
    appliedMPE: null,
  };
}

// ============================================================================
// 11. TEMPERATURE EFFECT ON NO-LOAD INDICATION (Clause 3.9.2.3 & A.5.3.2)
// ============================================================================
export async function calculateTemperatureEffectZeroTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Temperature effect on zero test requires observations object');
  }

  const { readings = [] } = observations;
  if (!Array.isArray(readings) || readings.length < 2) {
    throw new Error('Temperature effect on zero test requires at least 2 temperature/zero readings in observations.readings');
  }

  const { accuracyClass } = instrument;
  const e1 = getSmallestE(instrument);
  const rule = await getRule('TEMP_EFFECT_ZERO_OIML');

  // Clause 3.9.2.3:
  // Class I: max 1 e1 per 1°C
  // Class II, III, IIII: max 1 e1 per 5°C (i.e. 0.2 e1 per °C)
  const isClassI = accuracyClass === 'I';
  const allowedRatePerDegC = isClassI ? e1 : Math.round(0.2 * e1 * 1e8) / 1e8;

  let allPass = true;
  const evaluatedSteps = [];

  for (let i = 0; i < readings.length - 1; i++) {
    const r1 = readings[i];
    const r2 = readings[i + 1];

    if (
      r1.temperature === undefined ||
      r2.temperature === undefined ||
      r1.zeroIndication === undefined ||
      r2.zeroIndication === undefined
    ) {
      throw new Error(`Readings at steps ${i} and ${i + 1} must include temperature and zeroIndication`);
    }

    const deltaT = Math.abs(r2.temperature - r1.temperature);
    if (deltaT === 0) continue;

    const deltaZ = Math.round(Math.abs(r2.zeroIndication - r1.zeroIndication) * 1e8) / 1e8;
    const allowedDeltaZ = Math.round(allowedRatePerDegC * deltaT * 1e8) / 1e8;
    const stepPass = deltaZ <= allowedDeltaZ + 1e-9;

    if (!stepPass) allPass = false;

    evaluatedSteps.push({
      t1: r1.temperature,
      t2: r2.temperature,
      deltaT,
      deltaZ,
      allowedDeltaZ,
      rate: Math.round((deltaZ / deltaT) * 1e8) / 1e8,
      allowedRatePerDegC,
      verdict: stepPass ? 'PASS' : 'FAIL',
    });
  }

  const verdict = allPass ? 'PASS' : 'FAIL';
  const explanation = allPass
    ? `PASS: Zero drift per temperature change complies with OIML Table Clause 3.9.2.3 across all steps`
    : `FAIL: Zero drift exceeds allowed rate (${allowedRatePerDegC} e/°C)`;

  return {
    testType: 'temperature_effect_zero',
    status: 'COMPLETED',
    inputs: { readingsCount: readings.length, accuracyClass },
    calculations: {
      evaluatedSteps,
      allowedRatePerDegC,
    },
    limits: {
      allowedRatePerDegC,
    },
    verdict,
    ruleId: rule?.ruleId || 'TEMP_EFFECT_ZERO_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.2.3 & A.5.3.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { evaluatedSteps, allowedRatePerDegC, observations },
    appliedMPE: allowedRatePerDegC,
  };
}

// ============================================================================
// 12. TILTING TEST (Clause 3.9.1.1 & A.5.1)
// ============================================================================
export async function calculateTiltTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Tilt test requires observations object');
  }

  const {
    tiltRatio = '50/1000',
    zeroIndicationLevel = 0,
    zeroIndicationTilted,
    testLoad,
    indicationLevel,
    indicationTilted,
  } = observations;

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('TILT_OIML');

  if (zeroIndicationTilted === undefined || zeroIndicationTilted === null || typeof zeroIndicationTilted !== 'number') {
    throw new Error('Tilt test requires numeric zeroIndicationTilted in observations');
  }

  // Clause 3.9.1.1: Zero drift under tilt shall not exceed 1.0 e
  const zeroDrift = Math.round(Math.abs(zeroIndicationTilted - zeroIndicationLevel) * 1e8) / 1e8;
  const zeroDriftLimit = e;
  const zeroPassed = zeroDrift <= zeroDriftLimit + 1e-9;

  let loadPassed = true;
  let loadError = null;
  let mpeResult = null;

  if (testLoad !== undefined && testLoad !== null && typeof testLoad === 'number') {
    if (indicationTilted === undefined || indicationTilted === null || typeof indicationTilted !== 'number') {
      throw new Error('Tilt test requires indicationTilted when testLoad is provided');
    }

    mpeResult = await calculateMPE({
      accuracyClass,
      load: testLoad,
      e,
      mode,
      multiIntervalRanges,
    });

    loadError = Math.round(Math.abs(indicationTilted - testLoad) * 1e8) / 1e8;
    loadPassed = loadError <= mpeResult.mpe + 1e-9;
  }

  const passed = zeroPassed && loadPassed;
  const verdict = passed ? 'PASS' : 'FAIL';
  const explanation = passed
    ? `PASS: Zero drift under tilt (${zeroDrift}) <= 1.0e (${zeroDriftLimit})`
    : `FAIL: Tilt test exceeded zero drift (1.0e) or load error MPE limit`;

  return {
    testType: 'tilt',
    status: 'COMPLETED',
    inputs: { tiltRatio, testLoad: testLoad ?? null },
    calculations: {
      tiltRatio,
      zeroDrift,
      zeroDriftLimit,
      zeroPassed,
      loadError,
      loadPassed,
      appliedMPE: mpeResult?.mpe ?? null,
    },
    limits: {
      zeroDriftLimit,
      loadMPE: mpeResult?.mpe ?? null,
    },
    verdict,
    ruleId: rule?.ruleId || 'TILT_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.1.1 & A.5.1',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { zeroDrift, zeroDriftLimit, loadError, observations },
    appliedMPE: zeroDriftLimit,
  };
}

// ============================================================================
// 13. POWER SUPPLY VARIATION TEST (Clause 3.9.3 & A.5.4)
// ============================================================================
export async function calculatePowerSupplyTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Power supply test requires observations object');
  }

  const { testConditions = [], nominalVoltage = 230 } = observations;
  if (!Array.isArray(testConditions) || testConditions.length === 0) {
    throw new Error('Power supply test requires testConditions array (e.g. nominal, upper, lower voltages)');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('POWER_SUPPLY_OIML');

  let allPass = true;
  const evaluatedConditions = [];

  for (const cond of testConditions) {
    const { voltage, condition = 'voltage_step', load, indication, deltaL } = cond;
    if (load === undefined || indication === undefined) {
      throw new Error(`Power supply test condition at ${voltage}V requires load and indication`);
    }

    const applicableE = getApplicableE(load, e, multiIntervalRanges);
    const P = calculateCorrectedIndication(indication, deltaL, applicableE);
    const error = Math.round(Math.abs(P - load) * 1e8) / 1e8;

    const mpeResult = await calculateMPE({
      accuracyClass,
      load,
      e,
      mode,
      multiIntervalRanges,
    });

    const condPass = error <= mpeResult.mpe + 1e-9;
    if (!condPass) allPass = false;

    evaluatedConditions.push({
      voltage,
      condition,
      load,
      indication,
      P,
      error,
      appliedMPE: mpeResult.mpe,
      verdict: condPass ? 'PASS' : 'FAIL',
    });
  }

  const verdict = allPass ? 'PASS' : 'FAIL';
  const explanation = allPass
    ? `PASS: Weighing errors under power supply variations comply with MPE`
    : `FAIL: One or more voltage conditions violate MPE`;

  return {
    testType: 'power_supply',
    status: 'COMPLETED',
    inputs: { nominalVoltage, conditionsCount: testConditions.length },
    calculations: {
      nominalVoltage,
      evaluatedConditions,
    },
    limits: {
      conditionsCount: evaluatedConditions.length,
    },
    verdict,
    ruleId: rule?.ruleId || 'POWER_SUPPLY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.3 & A.5.4',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { evaluatedConditions, observations },
    appliedMPE: null,
  };
}

// ============================================================================
// 14. SPAN STABILITY TEST (Clause 3.9.5 & A.6)
// ============================================================================
export async function calculateSpanStabilityTest({ instrument, observations, mode = 'initial', evaluationType }) {
  if (!observations || typeof observations !== 'object') {
    throw new Error('Span stability test requires observations object');
  }

  const { testLoad, measurements = [] } = observations;
  if (testLoad === undefined || testLoad === null || typeof testLoad !== 'number' || testLoad <= 0) {
    throw new Error('Span stability test requires positive numeric testLoad in observations.testLoad');
  }

  if (!Array.isArray(measurements) || measurements.length < 2) {
    throw new Error('Span stability test requires at least 2 measurements over time in observations.measurements');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('SPAN_STABILITY_OIML');

  const mpeResult = await calculateMPE({
    accuracyClass,
    load: testLoad,
    e,
    mode,
    multiIntervalRanges,
  });

  const applicableE = getApplicableE(testLoad, e, multiIntervalRanges);
  const evaluatedMeasurements = [];
  const errors = [];
  let allPointsWithinMPE = true;

  for (let i = 0; i < measurements.length; i++) {
    const m = measurements[i];
    const { indication, deltaL, zeroIndication = 0, day = i } = m;
    if (indication === undefined || indication === null || typeof indication !== 'number') {
      throw new Error(`Measurement index ${i} requires numeric indication`);
    }

    const P = calculateCorrectedIndication(indication, deltaL, applicableE);
    const P0 = calculateCorrectedIndication(zeroIndication, m.zeroDeltaL, applicableE);
    const error = Math.round(((P - P0) - testLoad) * 1e8) / 1e8;

    errors.push(error);
    const pointPass = Math.abs(error) <= mpeResult.mpe + 1e-9;
    if (!pointPass) allPointsWithinMPE = false;

    evaluatedMeasurements.push({
      index: i + 1,
      day,
      indication,
      zeroIndication,
      correctedIndication: P,
      error,
      appliedMPE: mpeResult.mpe,
      verdict: pointPass ? 'PASS' : 'FAIL',
    });
  }

  // Span drift: difference between max and min error across all measurements
  const minError = Math.min(...errors);
  const maxError = Math.max(...errors);
  const maxSpanDrift = Math.round((maxError - minError) * 1e8) / 1e8;

  // Clause 3.9.5: Span drift between any two measurements shall not exceed max(0.5e, 0.5|MPE(L)|)
  // The e-based floor ensures the limit is never tighter than 0.5e even when MPE < e.
  const spanDriftLimit = Math.round(Math.max(0.5 * applicableE, 0.5 * Math.abs(mpeResult.mpe)) * 1e8) / 1e8;
  const driftPass = maxSpanDrift <= spanDriftLimit + 1e-9;

  const passed = allPointsWithinMPE && driftPass;
  const verdict = passed ? 'PASS' : 'FAIL';
  const explanation = passed
    ? `PASS: Measurement errors <= MPE and span drift (${maxSpanDrift}) <= max(0.5e, 0.5|MPE|) (${spanDriftLimit})`
    : `FAIL: Span stability violated error limit or drift limit (max(0.5e, 0.5|MPE|) = ${spanDriftLimit})`;

  return {
    testType: 'span_stability',
    status: 'COMPLETED',
    inputs: { testLoad, measurementsCount: measurements.length },
    calculations: {
      testLoad,
      measurements: evaluatedMeasurements,
      maxSpanDrift,
      spanDriftLimit,
      driftPass,
      allPointsWithinMPE,
    },
    limits: {
      measurementMPE: mpeResult.mpe,
      spanDriftLimit,
    },
    verdict,
    ruleId: rule?.ruleId || 'SPAN_STABILITY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.5 & A.6',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    calculatedAt: new Date().toISOString(),
    explanation,
    // Backwards compatibility
    calculated: { evaluatedMeasurements, maxSpanDrift, spanDriftLimit, observations },
    appliedMPE: spanDriftLimit,
  };
}

// ============================================================================
// Universal Dispatcher
// ============================================================================
export async function calculateTestCompliance({
  testType,
  instrument,
  observations,
  mode = 'initial',
  evaluationType,
}) {
  const validation = validateInstrumentConfig(instrument);
  if (!validation.valid) {
    throw new Error(`Invalid instrument configuration: ${validation.errors.join('; ')}`);
  }

  switch (testType) {
    case 'accuracy':
      return await calculateAccuracyTest({ instrument, observations, mode, evaluationType });
    case 'repeatability':
      return await calculateRepeatabilityTest({ instrument, observations, mode, evaluationType });
    case 'eccentricity':
      return await calculateEccentricityTest({ instrument, observations, mode, evaluationType });
    case 'discrimination':
      return await calculateDiscriminationTest({ instrument, observations, mode, evaluationType });
    case 'warm_up':
      return await calculateWarmupTest({ instrument, observations, mode, evaluationType });
    case 'zero_setting':
      return await calculateZeroSettingTest({ instrument, observations, mode, evaluationType });
    case 'tare':
      return await calculateTareTest({ instrument, observations, mode, evaluationType });
    case 'creep':
      return await calculateCreepTest({ instrument, observations, mode, evaluationType });
    case 'zero_return':
      return await calculateZeroReturnTest({ instrument, observations, mode, evaluationType });
    case 'temperature':
      return await calculateTemperatureTest({ instrument, observations, mode, evaluationType });
    case 'temperature_effect_zero':
      return await calculateTemperatureEffectZeroTest({ instrument, observations, mode, evaluationType });
    case 'tilt':
      return await calculateTiltTest({ instrument, observations, mode, evaluationType });
    case 'power_supply':
      return await calculatePowerSupplyTest({ instrument, observations, mode, evaluationType });
    case 'span_stability':
      return await calculateSpanStabilityTest({ instrument, observations, mode, evaluationType });

    default:
      throw new Error(`Unsupported test type for calculation: ${testType}`);
  }
}
