import mongoose from 'mongoose';
import RuleConfig from '../../models/RuleConfig.js';

/**
 * Authoritative Canonical OIML R 76-1:2006 Rules
 * Single source of truth for deterministic metrological limits and calculations.
 */
export const DEFAULT_OIML_RULES = [
  // ==========================================
  // Classification Rules (OIML R 76-1:2006 Table 3)
  // ==========================================
  {
    ruleId: 'CLASS_I_SPEC',
    oimlReference: 'OIML R 76-1:2006 Clause 3.2, Table 3',
    ruleVersion: 'R76-1:2006',
    testType: 'classification',
    accuracyClass: 'I',
    parameters: {
      minE: 0.001, // 1 mg (0.001 g)
      minN: 50000,
      maxN: null, // No upper limit
      minCapacityFactorE: 100, // Min = 100 * e
    },
    description: 'Class I (Special Accuracy) specification according to Table 3',
    active: true,
  },
  {
    ruleId: 'CLASS_II_SPEC',
    oimlReference: 'OIML R 76-1:2006 Clause 3.2, Table 3',
    ruleVersion: 'R76-1:2006',
    testType: 'classification',
    accuracyClass: 'II',
    parameters: {
      ranges: [
        { minE: 0.001, maxE: 0.05, minN: 100, maxN: 100000, minCapacityFactorE: 20 },
        { minE: 0.1, maxE: null, minN: 5000, maxN: 100000, minCapacityFactorE: 50 },
      ],
    },
    description: 'Class II (High Accuracy) specification according to Table 3',
    active: true,
  },
  {
    ruleId: 'CLASS_III_SPEC',
    oimlReference: 'OIML R 76-1:2006 Clause 3.2, Table 3',
    ruleVersion: 'R76-1:2006',
    testType: 'classification',
    accuracyClass: 'III',
    parameters: {
      ranges: [
        { minE: 0.1, maxE: 2.0, minN: 100, maxN: 10000, minCapacityFactorE: 20 },
        { minE: 5.0, maxE: null, minN: 500, maxN: 10000, minCapacityFactorE: 20 },
      ],
    },
    description: 'Class III (Medium Accuracy) specification according to Table 3',
    active: true,
  },
  {
    ruleId: 'CLASS_IIII_SPEC',
    oimlReference: 'OIML R 76-1:2006 Clause 3.2, Table 3',
    ruleVersion: 'R76-1:2006',
    testType: 'classification',
    accuracyClass: 'IIII',
    parameters: {
      ranges: [
        { minE: 5.0, maxE: null, minN: 100, maxN: 1000, minCapacityFactorE: 10 },
      ],
    },
    description: 'Class IIII (Ordinary Accuracy) specification according to Table 3',
    active: true,
  },

  // ==========================================
  // MPE Step Definitions (OIML R 76-1:2006 Clause 3.5.1, Table 6)
  // ==========================================
  {
    ruleId: 'MPE_CLASS_I',
    oimlReference: 'OIML R 76-1:2006 Clause 3.5.1, Table 6',
    ruleVersion: 'R76-1:2006',
    testType: 'mpe',
    accuracyClass: 'I',
    limits: {
      initial: [
        { maxLoadInE: 50000, mpeInE: 0.5 },
        { maxLoadInE: 200000, mpeInE: 1.0 },
        { maxLoadInE: Infinity, mpeInE: 1.5 },
      ],
      serviceMultiplier: 2.0, // Clause 3.5.2: In-service MPE is 2 * initial MPE
    },
    description: 'Maximum Permissible Errors for Class I',
    active: true,
  },
  {
    ruleId: 'MPE_CLASS_II',
    oimlReference: 'OIML R 76-1:2006 Clause 3.5.1, Table 6',
    ruleVersion: 'R76-1:2006',
    testType: 'mpe',
    accuracyClass: 'II',
    limits: {
      initial: [
        { maxLoadInE: 5000, mpeInE: 0.5 },
        { maxLoadInE: 20000, mpeInE: 1.0 },
        { maxLoadInE: Infinity, mpeInE: 1.5 },
      ],
      serviceMultiplier: 2.0,
    },
    description: 'Maximum Permissible Errors for Class II',
    active: true,
  },
  {
    ruleId: 'MPE_CLASS_III',
    oimlReference: 'OIML R 76-1:2006 Clause 3.5.1, Table 6',
    ruleVersion: 'R76-1:2006',
    testType: 'mpe',
    accuracyClass: 'III',
    limits: {
      initial: [
        { maxLoadInE: 500, mpeInE: 0.5 },
        { maxLoadInE: 2000, mpeInE: 1.0 },
        { maxLoadInE: Infinity, mpeInE: 1.5 },
      ],
      serviceMultiplier: 2.0,
    },
    description: 'Maximum Permissible Errors for Class III',
    active: true,
  },
  {
    ruleId: 'MPE_CLASS_IIII',
    oimlReference: 'OIML R 76-1:2006 Clause 3.5.1, Table 6',
    ruleVersion: 'R76-1:2006',
    testType: 'mpe',
    accuracyClass: 'IIII',
    limits: {
      initial: [
        { maxLoadInE: 50, mpeInE: 0.5 },
        { maxLoadInE: 200, mpeInE: 1.0 },
        { maxLoadInE: Infinity, mpeInE: 1.5 },
      ],
      serviceMultiplier: 2.0,
    },
    description: 'Maximum Permissible Errors for Class IIII',
    active: true,
  },

  // ==========================================
  // Test 1: Accuracy / Weighing Performance Test
  // ==========================================
  {
    ruleId: 'ACCURACY_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.5.1, Clause A.4.4',
    ruleVersion: 'R76-1:2006',
    testType: 'accuracy',
    accuracyClass: 'ALL',
    parameters: {
      digitalRoundingFormula: 'P = I + 0.5*e - deltaL; E = P - L; Ec = E - E0',
      comparison: '<=',
      limitMultiplierOfMpe: 1.0,
    },
    description: 'Weighing performance test with corrected error Ec <= MPE',
    active: true,
  },

  // ==========================================
  // Test 2: Repeatability Test
  // ==========================================
  {
    ruleId: 'REPEATABILITY_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
    ruleVersion: 'R76-1:2006',
    testType: 'repeatability',
    accuracyClass: 'ALL',
    parameters: {
      comparison: '<=',
      limitMultiplierOfMpe: 1.0,
      minReadings: 3,
    },
    description: 'Difference between results of several weighings of the same load shall not exceed absolute value of MPE of instrument for that load',
    active: true,
  },

  // ==========================================
  // Test 3: Eccentricity Test
  // ==========================================
  {
    ruleId: 'ECCENTRICITY_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.6.2 & A.4.7',
    ruleVersion: 'R76-1:2006',
    testType: 'eccentricity',
    accuracyClass: 'ALL',
    parameters: {
      comparison: '<=',
      limitMultiplierOfMpe: 1.0,
      receptorSupportRules: {
        four_points: { fractionOfMax: 1 / 3, positions: ['center', 'pos1', 'pos2', 'pos3', 'pos4'] },
        three_points: { fractionOfMax: 1 / 3, positions: ['center', 'pos1', 'pos2', 'pos3'] },
        one_point: { fractionOfMax: 1 / 3, positions: ['center', 'pos1', 'pos2', 'pos3', 'pos4'] },
        rolling: { fractionOfMax: 0.8, positions: ['start', 'middle', 'end'] },
        hopper: { fractionOfMax: 0.1, positions: ['pos1', 'pos2', 'pos3'] },
        more_than_four_points: { fractionFormula: '1 / (n - 1)', defaultFraction: 0.2, positions: ['center', 'pos1', 'pos2', 'pos3', 'pos4', 'pos5'] },
      },
    },
    description: 'Error at each eccentric position shall not exceed MPE for that load',
    active: true,
  },

  // ==========================================
  // Test 4: Discrimination Tests
  // ==========================================
  {
    ruleId: 'DISCRIMINATION_DIGITAL',
    oimlReference: 'OIML R 76-1:2006 Clause 3.8.2.2 & A.4.8',
    ruleVersion: 'R76-1:2006',
    testType: 'discrimination',
    accuracyClass: 'ALL',
    instrumentType: 'Digital',
    parameters: {
      extraLoadFactorD: 1.4, // Extra load = 1.4 * d
      minimumChangeInD: 1.0, // Indication must change by at least 1 * d
      minimumDmg: 0.005, // Digital discrimination only applies when d >= 5 mg (Clause 3.8.2.2)
    },
    description: 'An extra load equal to 1.4d smoothly placed shall increase indication by at least 1d. Applies only for type examination when d >= 5 mg.',
    active: true,
  },
  {
    ruleId: 'DISCRIMINATION_ANALOG',
    oimlReference: 'OIML R 76-1:2006 Clause 3.8.2.1 & A.4.8',
    ruleVersion: 'R76-1:2006',
    testType: 'discrimination',
    accuracyClass: 'ALL',
    instrumentType: 'Analog',
    parameters: {
      extraLoadFactorMpe: 1.0, // Extra load = 1.0 * |MPE|
      minimumDisplacementFactor: 0.7, // Permanent displacement >= 0.7 of 1.0 * MPE
    },
    description: 'An extra load equal to 1.0 |MPE| causes displacement of at least 0.7 of the displacement',
    active: true,
  },

  // ==========================================
  // Test 5: Warm-up Test
  // ==========================================
  {
    ruleId: 'WARM_UP_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.1.1, Clause 3.9.1.2 & A.5.2',
    ruleVersion: 'R76-1:2006',
    testType: 'warm_up',
    accuracyClass: 'ALL',
    parameters: {
      zeroDriftLimitFactorE: 0.25, // Zero indication difference shall not exceed 0.25 e
      spanErrorMultiplierMpe: 1.0, // Span error shall not exceed MPE
    },
    description: 'Zero drift <= 0.25e and error at near Max load <= MPE during warm-up period',
    active: true,
  },

  // ==========================================
  // Test 6: Zero-Setting & Zero-Tracking Test
  // ==========================================
  {
    ruleId: 'ZERO_SETTING_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 4.5.2 & A.4.1.2, A.4.2.1.3',
    ruleVersion: 'R76-1:2006',
    testType: 'zero_setting',
    accuracyClass: 'ALL',
    parameters: {
      zeroErrorLimitFactorE: 0.25, // Residual zero error <= 0.25 e
      comparison: '<=',
    },
    description: 'Effect of zero-setting device deviation shall not exceed 0.25e',
    active: true,
  },

  // ==========================================
  // Test 7: Tare Mechanism Accuracy Test
  // ==========================================
  {
    ruleId: 'TARE_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 4.6.3 & A.4.6',
    ruleVersion: 'R76-1:2006',
    testType: 'tare',
    accuracyClass: 'ALL',
    parameters: {
      limitMultiplierOfMpe: 1.0,
      zeroReturnLimitFactorE: 0.25, // Zero indication return after tare removal <= 0.25 e
      comparison: '<=',
    },
    description: 'Tare device error and net weighing error shall not exceed MPE for the corresponding net/tare load',
    active: true,
  },

  // ==========================================
  // Test 8: Creep Test
  // ==========================================
  {
    ruleId: 'CREEP_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.4.1 & A.4.11.1',
    ruleVersion: 'R76-1:2006',
    testType: 'creep',
    accuracyClass: 'ALL',
    parameters: {
      totalCreepLimitMultiplierMpe: 0.5, // Total creep over 30 min <= 0.5 * MPE(L)
      intermediateCreepLimitMultiplierMpe: 0.2, // Creep between 15 min and 30 min <= 0.2 * MPE(L)
      comparison: '<=',
    },
    description: 'Total creep over 30 min <= 0.5 MPE and creep between 15 min and 30 min <= 0.2 MPE',
    active: true,
  },

  // ==========================================
  // Test 9: Zero Return Test
  // ==========================================
  {
    ruleId: 'ZERO_RETURN_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.4.2 & A.4.11.2',
    ruleVersion: 'R76-1:2006',
    testType: 'zero_return',
    accuracyClass: 'ALL',
    parameters: {
      zeroReturnLimitFactorE: 0.5, // Zero deviation after load removal <= 0.5 e
      comparison: '<=',
    },
    description: 'Deviation in zero reading before and after load removal shall not exceed 0.5e',
    active: true,
  },

  // ==========================================
  // Test 10: Static Temperature Test
  // ==========================================
  {
    ruleId: 'TEMPERATURE_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.2.1, 3.9.2.2 & A.5.3.1',
    ruleVersion: 'R76-1:2006',
    testType: 'temperature',
    accuracyClass: 'ALL',
    parameters: {
      limitMultiplierOfMpe: 1.0,
      standardTestTemperatures: [20, 40, -10, 20], // Reference, Upper, Lower, Reference
      comparison: '<=',
    },
    description: 'Weighing errors across specified temperature range shall not exceed MPE',
    active: true,
  },

  // ==========================================
  // Test 11: Temperature Effect on No-Load Indication
  // ==========================================
  {
    ruleId: 'TEMP_EFFECT_ZERO_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.2.3 & A.5.3.2',
    ruleVersion: 'R76-1:2006',
    testType: 'temperature_effect_zero',
    accuracyClass: 'ALL',
    parameters: {
      classIDriftLimitFactorEPerDegC: 1.0, // 1 e per 1 deg C for Class I
      otherClassesDeltaTStep: 5.0, // 1 e per 5 deg C for Class II, III, IIII (0.2 e per deg C)
      comparison: '<=',
    },
    description: 'Zero drift shall not exceed 1e per 1°C for Class I, and 1e per 5°C for Classes II, III, IIII',
    active: true,
  },

  // ==========================================
  // Test 12: Tilting Test
  // ==========================================
  {
    ruleId: 'TILT_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.1.1 & A.5.1',
    ruleVersion: 'R76-1:2006',
    testType: 'tilt',
    accuracyClass: 'ALL',
    parameters: {
      zeroDriftLimitFactorE: 1.0, // Zero indication difference shall not exceed 1 e
      loadErrorMultiplierMpe: 1.0, // Weighing error under load shall not exceed MPE
      comparison: '<=',
    },
    description: 'Under tilt, zero drift shall not exceed 1e and weighing error shall not exceed MPE',
    active: true,
  },

  // ==========================================
  // Test 13: Power Supply Variation Test
  // ==========================================
  {
    ruleId: 'POWER_SUPPLY_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.3 & A.5.4',
    ruleVersion: 'R76-1:2006',
    testType: 'power_supply',
    accuracyClass: 'ALL',
    parameters: {
      upperVoltageFactor: 1.10, // 110% of nominal voltage
      lowerVoltageFactor: 0.85, // 85% of nominal voltage
      limitMultiplierOfMpe: 1.0,
      comparison: '<=',
    },
    description: 'Weighing errors under voltage variations (85% to 110% nominal) shall not exceed MPE',
    active: true,
  },

  // ==========================================
  // Test 14: Span Stability Test
  // ==========================================
  {
    ruleId: 'SPAN_STABILITY_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.9.5 & A.6',
    ruleVersion: 'R76-1:2006',
    testType: 'span_stability',
    accuracyClass: 'ALL',
    parameters: {
      errorLimitMultiplierMpe: 1.0, // Measurement error <= MPE(L)
      spanDriftLimitMultiplier: 0.5, // Span drift limit = max(0.5 * e, 0.5 * |MPE(L)|)
      maxSpanDriftMultiplierMpe: 0.5, // Kept for backward compat reference; spanDriftLimitMultiplier is the active field
      minObservations: 8,
      comparison: '<=',
    },
    description: 'Pattern approval test: error <= MPE and span drift between any two measurements <= max(0.5e, 0.5|MPE|). Exempt for Class I.',
    active: true,
  },
];

/**
 * Service to retrieve active rules.
 * Checks RuleConfig collection if DB is connected (readyState === 1); otherwise instantly uses canonical default rules.
 */
export async function getRule(ruleId) {
  if (!ruleId || typeof ruleId !== 'string') return null;
  const normalizedId = ruleId.toUpperCase().trim();

  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const dbRule = await RuleConfig.findOne({ ruleId: normalizedId, active: true }).lean();
      if (dbRule) return dbRule;
    } catch (err) {
      // DB query error fallback
    }
  }
  return DEFAULT_OIML_RULES.find((r) => r.ruleId === normalizedId) || null;
}

export async function getRulesByTestType(testType, accuracyClass = null) {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const query = { testType, active: true };
      if (accuracyClass) {
        query.accuracyClass = { $in: [accuracyClass, 'ALL'] };
      }
      const dbRules = await RuleConfig.find(query).lean();
      if (dbRules && dbRules.length > 0) return dbRules;
    } catch (err) {
      // DB fallback
    }
  }
  return DEFAULT_OIML_RULES.filter(
    (r) =>
      r.testType === testType &&
      r.active &&
      (!accuracyClass || r.accuracyClass === 'ALL' || r.accuracyClass === accuracyClass)
  );
}

export async function getAllRules() {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const dbRules = await RuleConfig.find().lean();
      if (dbRules && dbRules.length > 0) return dbRules;
    } catch (err) {
      // DB fallback
    }
  }
  return DEFAULT_OIML_RULES;
}
