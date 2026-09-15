import mongoose from 'mongoose';
import RuleConfig from '../../models/RuleConfig.js';

/**
 * Canonical OIML R 76-1:2006 Rules
 * Source of truth for default deterministic values.
 */
export const DEFAULT_OIML_RULES = [
  // Classification Rules (OIML R 76-1:2006 Table 3)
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

  // MPE Step Definitions (OIML R 76-1:2006 Clause 3.5.1, Table 6)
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
        { maxLoadInE: 100000, mpeInE: 1.5 },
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
        { maxLoadInE: 10000, mpeInE: 1.5 },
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
        { maxLoadInE: 1000, mpeInE: 1.5 },
      ],
      serviceMultiplier: 2.0,
    },
    description: 'Maximum Permissible Errors for Class IIII',
    active: true,
  },

  // Priority Test Rules
  {
    ruleId: 'REPEATABILITY_OIML',
    oimlReference: 'OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5',
    ruleVersion: 'R76-1:2006',
    testType: 'repeatability',
    accuracyClass: 'ALL',
    parameters: {
      comparison: '<=',
      limitMultiplierOfMpe: 1.0,
    },
    description: 'Difference between results of several weighings of the same load shall not exceed absolute value of MPE of instrument for that load',
    active: true,
  },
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
        rolling: { fractionOfMax: 1.0, positions: ['start', 'middle', 'end'] },
      },
    },
    description: 'Error at each eccentric position shall not exceed MPE for that load',
    active: true,
  },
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
    },
    description: 'An extra load equal to 1.4d smoothly placed shall increase indication by at least 1d',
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
];

/**
 * Service to retrieve active rules.
 * Checks RuleConfig collection if DB is connected (readyState === 1); otherwise instantly uses canonical default rules.
 */
export async function getRule(ruleId) {
  if (mongoose.connection && mongoose.connection.readyState === 1) {
    try {
      const dbRule = await RuleConfig.findOne({ ruleId: ruleId.toUpperCase(), active: true }).lean();
      if (dbRule) return dbRule;
    } catch (err) {
      // DB query error fallback
    }
  }
  return DEFAULT_OIML_RULES.find((r) => r.ruleId === ruleId.toUpperCase()) || null;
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
