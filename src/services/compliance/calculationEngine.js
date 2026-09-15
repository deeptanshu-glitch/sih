import { calculateMPE } from './mpeEngine.js';
import { evaluateVerdict } from './verdictEngine.js';
import { getRule } from './ruleConfig.js';
import { validateInstrumentConfig } from './instrumentValidation.js';

/**
 * Calculation Engine
 * Implements deterministic OIML R 76-1:2006 compliance calculations.
 */

// Helper to calculate digital turning-point indication
// P = I + 0.5 * e - deltaL (OIML R 76-1 Clause A.4.4.3)
export function calculateCorrectedIndication(indication, deltaL, e) {
  if (deltaL === undefined || deltaL === null) {
    return indication;
  }
  return Math.round((indication + 0.5 * e - deltaL) * 1e8) / 1e8;
}

/**
 * 1. ACCURACY / WEIGHING TEST
 * Clause 3.5.1 & A.4.4
 */
export async function calculateAccuracyTest({ instrument, observations, mode = 'initial' }) {
  const { points = [], zeroError = 0 } = observations || {};

  if (!Array.isArray(points) || points.length === 0) {
    throw new Error('Accuracy test requires an array of test points in observations.points');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('ACCURACY_OIML');

  // Determine E0 from zero point if present in observations
  let E0 = zeroError;
  const zeroPt = points.find((p) => p.load === 0);
  if (zeroPt) {
    const P0 = calculateCorrectedIndication(zeroPt.indication, zeroPt.deltaL, e);
    E0 = P0 - 0;
  }

  const calculatedPoints = [];
  let allPass = true;

  for (const pt of points) {
    const { load, indication, deltaL, direction = 'increasing' } = pt;
    if (load === undefined || indication === undefined) {
      throw new Error('Each test point must include load and indication');
    }

    const P = calculateCorrectedIndication(indication, deltaL, e);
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
    });
  }

  return {
    testType: 'accuracy',
    calculated: {
      zeroError: E0,
      totalPoints: calculatedPoints.length,
      points: calculatedPoints,
    },
    appliedMPE: calculatedPoints.map((p) => p.appliedMPE),
    verdict: allPass ? 'PASS' : 'FAIL',
    ruleId: rule?.ruleId || 'ACCURACY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.5.1 & A.4.4',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
  };
}

/**
 * 2. REPEATABILITY TEST
 * Clause 3.6.1 & A.4.4.5
 */
export async function calculateRepeatabilityTest({ instrument, observations, mode = 'initial' }) {
  const { load, readings = [] } = observations || {};

  if (load === undefined || load === null || typeof load !== 'number') {
    throw new Error('Repeatability test requires a valid numeric test load in observations.load');
  }

  if (!Array.isArray(readings) || readings.length < 2) {
    throw new Error('Repeatability test requires at least 2 readings in observations.readings');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('REPEATABILITY_OIML');

  // Parse readings which can be numbers or objects with indication & deltaL
  const numericValues = readings.map((r) => {
    if (typeof r === 'number') return r;
    if (r && typeof r.indication === 'number') {
      return calculateCorrectedIndication(r.indication, r.deltaL, e);
    }
    throw new Error(`Invalid reading element in repeatability test: ${JSON.stringify(r)}`);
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
    description: `Difference between repeated weighings (${difference}) <= MPE (${mpeResult.mpe})`,
  });

  return {
    testType: 'repeatability',
    calculated: {
      load,
      readingsCount: readings.length,
      values: numericValues,
      min,
      max,
      difference,
    },
    appliedMPE: mpeResult.mpe,
    mpeInE: mpeResult.mpeInE,
    verdict: verdictResult.verdict,
    ruleId: rule?.ruleId || 'REPEATABILITY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
  };
}

/**
 * 3. ECCENTRICITY TEST
 * Clause 3.6.2 & A.4.7
 */
export async function calculateEccentricityTest({ instrument, observations, mode = 'initial' }) {
  const {
    load,
    receptorType = 'four_points', // 'four_points' | 'three_points' | 'one_point' | 'rolling'
    positions = {},
    zeroReading = 0,
  } = observations || {};

  if (load === undefined || load === null || typeof load !== 'number') {
    throw new Error('Eccentricity test requires a valid numeric load in observations.load');
  }

  const { accuracyClass, verificationScaleInterval: e, multiIntervalRanges } = instrument;
  const rule = await getRule('ECCENTRICITY_OIML');

  const mpeResult = await calculateMPE({
    accuracyClass,
    load,
    e,
    mode,
    multiIntervalRanges,
  });

  // Calculate E0
  let E0 = zeroReading;
  if (typeof zeroReading === 'object' && zeroReading !== null) {
    E0 = calculateCorrectedIndication(zeroReading.indication, zeroReading.deltaL, e);
  }

  // Normalize positions into an array of entries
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
    if (indication === undefined || indication === null) {
      throw new Error(`Position ${position} is missing indication value`);
    }

    const P = calculateCorrectedIndication(indication, deltaL, e);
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
    });
  }

  return {
    testType: 'eccentricity',
    calculated: {
      load,
      receptorType,
      zeroReading: E0,
      positions: evaluatedPositions,
    },
    appliedMPE: mpeResult.mpe,
    verdict: allPass ? 'PASS' : 'FAIL',
    ruleId: rule?.ruleId || 'ECCENTRICITY_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.6.2 & A.4.7',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
  };
}

/**
 * 4. DISCRIMINATION TEST
 * Clause 3.8 & A.4.8
 */
export async function calculateDiscriminationTest({ instrument, observations, mode = 'initial' }) {
  const {
    load,
    initialIndication,
    extraLoad,
    finalIndication,
  } = observations || {};

  if (
    load === undefined ||
    initialIndication === undefined ||
    extraLoad === undefined ||
    finalIndication === undefined
  ) {
    throw new Error(
      'Discrimination test requires load, initialIndication, extraLoad, and finalIndication in observations'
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
    // Digital indicating: Clause 3.8.2.2
    // An extra load equal to 1.4d placed smoothly shall cause indication to change by at least 1d
    requiredChange = d;
    passed = indicationDelta >= d - 1e-9;
    description = `Indication change (${indicationDelta}) >= 1.0d (${requiredChange}) under extra load 1.4d (${extraLoad})`;
  } else {
    // Analog indicating: Clause 3.8.2.1
    // Extra load equal to 1.0 |MPE| causes displacement >= 0.7 * displacement of 1.0 MPE
    const mpeResult = await calculateMPE({
      accuracyClass: instrument.accuracyClass,
      load,
      e: instrument.verificationScaleInterval,
      mode,
      multiIntervalRanges: instrument.multiIntervalRanges,
    });
    requiredChange = Math.round(0.7 * mpeResult.mpe * 1e8) / 1e8;
    passed = indicationDelta >= requiredChange - 1e-9;
    description = `Permanent displacement (${indicationDelta}) >= 0.7 * MPE (${requiredChange})`;
  }

  return {
    testType: 'discrimination',
    calculated: {
      load,
      initialIndication,
      extraLoad,
      finalIndication,
      indicationDelta,
      requiredChange,
    },
    appliedMPE: requiredChange,
    verdict: passed ? 'PASS' : 'FAIL',
    ruleId: rule?.ruleId || ruleId,
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.8 & A.4.8',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
    description,
  };
}

/**
 * 5. WARM-UP TEST
 * Clause 3.9.1 & A.5.2
 */
export async function calculateWarmupTest({ instrument, observations, mode = 'initial' }) {
  const { testLoad, checkpoints = [] } = observations || {};

  if (!Array.isArray(checkpoints) || checkpoints.length < 2) {
    throw new Error('Warm-up test requires at least 2 time checkpoints in observations.checkpoints');
  }

  const e = instrument.verificationScaleInterval;
  const rule = await getRule('WARM_UP_OIML');

  // Baseline zero reading at t=0
  const initialZero = checkpoints[0].zeroIndication ?? 0;
  const zeroDriftLimit = Math.round(0.25 * e * 1e8) / 1e8; // Clause 3.9.1.1: <= 0.25 e

  let mpeResult = null;
  if (testLoad) {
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
    const { timeMinutes, zeroIndication = 0, loadIndication } = cp;
    const zeroDrift = Math.round(Math.abs(zeroIndication - initialZero) * 1e8) / 1e8;
    const zeroPassed = zeroDrift <= zeroDriftLimit + 1e-9;

    let spanPassed = true;
    let spanError = null;

    if (testLoad !== undefined && loadIndication !== undefined && mpeResult) {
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

  return {
    testType: 'warm_up',
    calculated: {
      initialZero,
      zeroDriftLimit,
      testLoad: testLoad ?? null,
      appliedMPE: mpeResult?.mpe ?? null,
      checkpoints: evaluatedCheckpoints,
    },
    appliedMPE: zeroDriftLimit,
    verdict: allPass ? 'PASS' : 'FAIL',
    ruleId: rule?.ruleId || 'WARM_UP_OIML',
    oimlReference: rule?.oimlReference || 'OIML R 76-1:2006 Clause 3.9.1 & A.5.2',
    ruleVersion: rule?.ruleVersion || 'R76-1:2006',
  };
}

/**
 * Universal dispatcher for all test types
 */
export async function calculateTestCompliance({
  testType,
  instrument,
  observations,
  mode = 'initial',
}) {
  const validation = validateInstrumentConfig(instrument);
  if (!validation.valid) {
    throw new Error(`Invalid instrument configuration: ${validation.errors.join('; ')}`);
  }

  switch (testType) {
    case 'accuracy':
      return await calculateAccuracyTest({ instrument, observations, mode });
    case 'repeatability':
      return await calculateRepeatabilityTest({ instrument, observations, mode });
    case 'eccentricity':
      return await calculateEccentricityTest({ instrument, observations, mode });
    case 'discrimination':
      return await calculateDiscriminationTest({ instrument, observations, mode });
    case 'warm_up':
      return await calculateWarmupTest({ instrument, observations, mode });

    // Extensible handlers for remaining OIML R76 tests
    case 'zero_setting':
    case 'tare':
    case 'creep':
    case 'zero_return':
    case 'temperature':
    case 'temperature_effect_zero':
    case 'tilt':
    case 'power_supply':
    case 'span_stability': {
      // Generic calculation for remaining tests
      const load = observations?.load || 0;
      const error = Math.abs((observations?.indication || 0) - load);
      const mpeResult = await calculateMPE({
        accuracyClass: instrument.accuracyClass,
        load: load || instrument.maxCapacity,
        e: instrument.verificationScaleInterval,
        mode,
      });
      const verdict = evaluateVerdict({
        actual: error,
        limit: mpeResult.mpe,
        comparisonOperator: '<=',
        ruleId: `${testType.toUpperCase()}_OIML`,
        oimlReference: 'OIML R 76-1:2006',
      });
      return {
        testType,
        calculated: { error, observations },
        appliedMPE: mpeResult.mpe,
        verdict: verdict.verdict,
        ruleId: `${testType.toUpperCase()}_OIML`,
        oimlReference: 'OIML R 76-1:2006',
        ruleVersion: 'R76-1:2006',
      };
    }

    default:
      throw new Error(`Unsupported test type for calculation: ${testType}`);
  }
}
