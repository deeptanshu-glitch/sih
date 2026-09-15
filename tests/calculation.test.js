import request from 'supertest';
import app from '../src/app.js';
import { validateInstrumentConfig } from '../src/services/compliance/instrumentValidation.js';
import { classifyInstrument } from '../src/services/compliance/classificationEngine.js';
import { calculateMPE } from '../src/services/compliance/mpeEngine.js';
import { evaluateVerdict } from '../src/services/compliance/verdictEngine.js';
import { determineApplicableTests } from '../src/services/compliance/applicabilityEngine.js';
import {
  calculateAccuracyTest,
  calculateRepeatabilityTest,
  calculateEccentricityTest,
  calculateDiscriminationTest,
  calculateWarmupTest,
  calculateTestCompliance,
} from '../src/services/compliance/calculationEngine.js';
import { calculateEvaluationVerdict } from '../src/services/compliance/evaluationVerdictEngine.js';

describe('Member 2 — Calculation & Compliance Engine (OIML R 76-1:2006)', () => {
  // 1. Instrument Configuration & Validation Tests
  describe('Instrument Configuration Validation', () => {
    it('should validate valid Class I, II, III, and IIII instruments', () => {
      const classI = {
        maxCapacity: 200,
        minCapacity: 1,
        verificationScaleInterval: 0.001,
        scaleInterval: 0.001,
        accuracyClass: 'I',
      };
      const resI = validateInstrumentConfig(classI);
      expect(resI.valid).toBe(true);
      expect(resI.n).toBe(200000);

      const classIII = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        scaleInterval: 5,
        accuracyClass: 'III',
      };
      const resIII = validateInstrumentConfig(classIII);
      expect(resIII.valid).toBe(true);
      expect(resIII.n).toBe(3000);
    });

    it('should reject invalid Max (maxCapacity <= 0)', () => {
      const res = validateInstrumentConfig({
        maxCapacity: 0,
        minCapacity: 0,
        verificationScaleInterval: 1,
        accuracyClass: 'III',
      });
      expect(res.valid).toBe(false);
      expect(res.errors).toContain('maxCapacity (0) must be a positive number greater than 0');
    });

    it('should reject maxCapacity <= minCapacity', () => {
      const res = validateInstrumentConfig({
        maxCapacity: 100,
        minCapacity: 100,
        verificationScaleInterval: 1,
        accuracyClass: 'III',
      });
      expect(res.valid).toBe(false);
      expect(res.errors).toContain(
        'maxCapacity (100) must be strictly greater than minCapacity (100)'
      );
    });

    it('should reject invalid e (e <= 0)', () => {
      const res = validateInstrumentConfig({
        maxCapacity: 1000,
        minCapacity: 10,
        verificationScaleInterval: 0,
        accuracyClass: 'III',
      });
      expect(res.valid).toBe(false);
      expect(res.errors).toContain(
        'verificationScaleInterval (0) must be a number strictly greater than 0'
      );
    });

    it('should reject invalid accuracyClass', () => {
      const res = validateInstrumentConfig({
        maxCapacity: 1000,
        minCapacity: 10,
        verificationScaleInterval: 1,
        accuracyClass: 'UNKNOWN_CLASS',
      });
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toContain('Invalid accuracyClass');
    });
  });

  // 2. Classification Engine Tests
  describe('Classification Engine (OIML R 76-1 Table 3)', () => {
    it('should classify Class III instrument correctly', async () => {
      const instrument = {
        maxCapacity: 15000, // 15 kg
        minCapacity: 100,
        verificationScaleInterval: 5,
        accuracyClass: 'III',
      };
      const classification = await classifyInstrument(instrument);
      expect(classification.valid).toBe(true);
      expect(classification.n).toBe(3000);
      expect(classification.eligibleClasses).toContain('III');
      expect(classification.declaredClassCompatible).toBe(true);
      expect(classification.oimlReference).toContain('Table 3');
    });

    it('should classify Class I microbalance correctly', async () => {
      const instrument = {
        maxCapacity: 200,
        minCapacity: 1,
        verificationScaleInterval: 0.001,
        accuracyClass: 'I',
      };
      const classification = await classifyInstrument(instrument);
      expect(classification.valid).toBe(true);
      expect(classification.eligibleClasses).toContain('I');
    });
  });

  // 3. Central MPE Engine Tests
  describe('Central MPE Engine (OIML R 76-1 Clause 3.5.1, Table 6)', () => {
    const e = 2; // verification scale interval = 2g, Class III

    it('should calculate initial MPE = +/- 0.5e for load <= 500e (Class III)', async () => {
      // 500e = 1000g -> MPE = 0.5 * 2 = 1.0g
      const resAtBoundary = await calculateMPE({ accuracyClass: 'III', load: 1000, e });
      expect(resAtBoundary.scaleIntervals).toBe(500);
      expect(resAtBoundary.mpeInE).toBe(0.5);
      expect(resAtBoundary.mpe).toBe(1.0);

      // Just below boundary: 499e = 998g -> MPE = 0.5e = 1.0g
      const resBelow = await calculateMPE({ accuracyClass: 'III', load: 998, e });
      expect(resBelow.mpeInE).toBe(0.5);
      expect(resBelow.mpe).toBe(1.0);
    });

    it('should calculate initial MPE = +/- 1.0e for 500e < load <= 2000e (Class III)', async () => {
      // Just above boundary: 501e = 1002g -> MPE = 1.0e = 2.0g
      const resAbove = await calculateMPE({ accuracyClass: 'III', load: 1002, e });
      expect(resAbove.scaleIntervals).toBe(501);
      expect(resAbove.mpeInE).toBe(1.0);
      expect(resAbove.mpe).toBe(2.0);

      // Upper boundary: 2000e = 4000g -> MPE = 1.0e = 2.0g
      const resUpper = await calculateMPE({ accuracyClass: 'III', load: 4000, e });
      expect(resUpper.scaleIntervals).toBe(2000);
      expect(resUpper.mpeInE).toBe(1.0);
      expect(resUpper.mpe).toBe(2.0);
    });

    it('should calculate initial MPE = +/- 1.5e for 2000e < load <= 10000e (Class III)', async () => {
      // Just above: 2001e = 4002g -> MPE = 1.5e = 3.0g
      const res = await calculateMPE({ accuracyClass: 'III', load: 4002, e });
      expect(res.scaleIntervals).toBe(2001);
      expect(res.mpeInE).toBe(1.5);
      expect(res.mpe).toBe(3.0);
    });

    it('should double MPE for in-service inspection mode (Clause 3.5.2)', async () => {
      const initial = await calculateMPE({ accuracyClass: 'III', load: 1000, e, mode: 'initial' });
      const service = await calculateMPE({ accuracyClass: 'III', load: 1000, e, mode: 'service' });
      expect(service.mpeInE).toBe(initial.mpeInE * 2);
      expect(service.mpe).toBe(initial.mpe * 2);
      expect(service.oimlReference).toContain('Clause 3.5.2');
    });

    it('should calculate MPE boundaries for Class I, II, and IIII accurately', async () => {
      // Class I: <= 50000e -> 0.5e; 50000 < m <= 200000 -> 1.0e; > 200000 -> 1.5e
      const mpeI_1 = await calculateMPE({ accuracyClass: 'I', load: 50, e: 0.001 }); // 50000e
      expect(mpeI_1.mpeInE).toBe(0.5);

      const mpeI_2 = await calculateMPE({ accuracyClass: 'I', load: 100, e: 0.001 }); // 100000e
      expect(mpeI_2.mpeInE).toBe(1.0);

      // Class II: <= 5000e -> 0.5e; 5000 < m <= 20000 -> 1.0e; > 20000 -> 1.5e
      const mpeII = await calculateMPE({ accuracyClass: 'II', load: 500, e: 0.1 }); // 5000e
      expect(mpeII.mpeInE).toBe(0.5);

      // Class IIII: <= 50e -> 0.5e; 50 < m <= 200 -> 1.0e; > 200 -> 1.5e
      const mpeIIII = await calculateMPE({ accuracyClass: 'IIII', load: 250, e: 5 }); // 50e
      expect(mpeIIII.mpeInE).toBe(0.5);
    });

    it('should support multi-interval instruments', async () => {
      const multiIntervalRanges = [
        { max: 3000, e: 1 }, // Range 1: 0 to 3kg, e1 = 1g
        { max: 6000, e: 2 }, // Range 2: 3kg to 6kg, e2 = 2g
      ];

      // Load 2000g falls in Range 1 (e = 1g), 2000e -> MPE = 1.0e = 1.0g
      const res1 = await calculateMPE({
        accuracyClass: 'III',
        load: 2000,
        e: 1,
        multiIntervalRanges,
      });
      expect(res1.e).toBe(1);
      expect(res1.mpe).toBe(1.0);

      // Load 4000g falls in Range 2 (e = 2g), 4000/2 = 2000e -> MPE = 1.0e = 2.0g
      const res2 = await calculateMPE({
        accuracyClass: 'III',
        load: 4000,
        e: 1,
        multiIntervalRanges,
      });
      expect(res2.e).toBe(2);
      expect(res2.mpe).toBe(2.0);
    });
  });

  // 4. Central Verdict Engine Tests
  describe('Central Verdict Engine', () => {
    it('should pass when actual <= limit within IEEE 754 precision', () => {
      const verdict = evaluateVerdict({ actual: 1.0, limit: 1.0, comparisonOperator: '<=' });
      expect(verdict.verdict).toBe('PASS');
      expect(verdict.passed).toBe(true);
    });

    it('should fail when actual > limit', () => {
      const verdict = evaluateVerdict({ actual: 1.01, limit: 1.0, comparisonOperator: '<=' });
      expect(verdict.verdict).toBe('FAIL');
      expect(verdict.passed).toBe(false);
    });
  });

  // 5. Priority Test 1: Accuracy / Weighing Test
  describe('Priority Test 1: Accuracy / Weighing', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      scaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should pass with valid indications and digital rounding correction', async () => {
      const observations = {
        points: [
          { load: 0, indication: 0, deltaL: 2.5 }, // P0 = 0 + 2.5 - 2.5 = 0, E0 = 0
          { load: 2500, indication: 2500, deltaL: 2.5 }, // 500e: MPE = 2.5g, E = 0 <= 2.5 -> PASS
          { load: 10000, indication: 10000, deltaL: 2.5 }, // 2000e: MPE = 5.0g, E = 0 <= 5.0 -> PASS
          { load: 15000, indication: 15002, deltaL: 2.5 }, // 3000e: MPE = 7.5g, E = 2 <= 7.5 -> PASS
        ],
      };

      const res = await calculateAccuracyTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.ruleId).toBe('ACCURACY_OIML');
      expect(res.calculated.points).toHaveLength(4);
    });

    it('should fail when error exceeds MPE', async () => {
      const observations = {
        points: [
          { load: 0, indication: 0, deltaL: 2.5 },
          { load: 2500, indication: 2505, deltaL: 0 }, // Ec = 7.5g > MPE (2.5g)
        ],
      };

      const res = await calculateAccuracyTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
      expect(res.calculated.points[1].verdict).toBe('FAIL');
    });
  });

  // 6. Priority Test 2: Repeatability Test
  describe('Priority Test 2: Repeatability (Clause 3.6.1)', () => {
    const instrument = {
      maxCapacity: 10000,
      minCapacity: 100,
      verificationScaleInterval: 2,
      accuracyClass: 'III',
    };

    it('should pass when difference between readings <= MPE', async () => {
      // At load 5000g: 2500e -> MPE = 1.5e = 3.0g
      const observations = {
        load: 5000,
        readings: [5000, 5002, 5000, 5002],
      };

      const res = await calculateRepeatabilityTest({ instrument, observations });
      expect(res.calculated.difference).toBe(2);
      expect(res.appliedMPE).toBe(3);
      expect(res.verdict).toBe('PASS');
    });

    it('should pass when difference exactly equals MPE boundary', async () => {
      const observations = {
        load: 5000,
        readings: [5000, 5003, 5001],
      };

      const res = await calculateRepeatabilityTest({ instrument, observations });
      expect(res.calculated.difference).toBe(3);
      expect(res.appliedMPE).toBe(3);
      expect(res.verdict).toBe('PASS');
    });

    it('should fail when difference exceeds MPE', async () => {
      const observations = {
        load: 5000,
        readings: [5000, 5004, 5000], // Difference = 4 > MPE (3)
      };

      const res = await calculateRepeatabilityTest({ instrument, observations });
      expect(res.calculated.difference).toBe(4);
      expect(res.appliedMPE).toBe(3);
      expect(res.verdict).toBe('FAIL');
    });
  });

  // 7. Priority Test 3: Eccentricity Test
  describe('Priority Test 3: Eccentricity (Clause 3.6.2)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should pass when all corner positions are within MPE', async () => {
      // Eccentricity load 5000g = 1000e -> MPE = 1.0e = 5.0g
      const observations = {
        load: 5000,
        receptorType: 'four_points',
        positions: {
          center: 5000,
          pos1: 5002,
          pos2: 5001,
          pos3: 4998,
          pos4: 5000,
        },
      };

      const res = await calculateEccentricityTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculated.positions).toHaveLength(5);
    });

    it('should fail if one position exceeds MPE', async () => {
      const observations = {
        load: 5000,
        positions: {
          center: 5000,
          pos1: 5002,
          pos2: 5008, // Error = +8 > MPE (5)
          pos3: 5000,
          pos4: 5000,
        },
      };

      const res = await calculateEccentricityTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // 8. Priority Test 4: Discrimination Test
  describe('Priority Test 4: Discrimination (Clause 3.8)', () => {
    const digitalInstrument = {
      maxCapacity: 10000,
      minCapacity: 100,
      verificationScaleInterval: 2,
      scaleInterval: 2,
      accuracyClass: 'III',
      indicationType: 'Digital',
    };

    it('should pass for digital when indication changes by at least 1d under 1.4d', async () => {
      const observations = {
        load: 5000,
        initialIndication: 5000,
        extraLoad: 2.8, // 1.4 * 2 = 2.8g
        finalIndication: 5002, // Changed by 2g (1d)
      };

      const res = await calculateDiscriminationTest({
        instrument: digitalInstrument,
        observations,
      });
      expect(res.verdict).toBe('PASS');
      expect(res.calculated.indicationDelta).toBe(2);
      expect(res.calculated.requiredChange).toBe(2);
    });

    it('should fail for digital when indication fails to change by 1d', async () => {
      const observations = {
        load: 5000,
        initialIndication: 5000,
        extraLoad: 2.8,
        finalIndication: 5000, // No change!
      };

      const res = await calculateDiscriminationTest({
        instrument: digitalInstrument,
        observations,
      });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // 9. Priority Test 5: Warm-up Test
  describe('Priority Test 5: Warm-up (Clause 3.9.1 & A.5.2)', () => {
    const instrument = {
      maxCapacity: 10000,
      minCapacity: 100,
      verificationScaleInterval: 4,
      accuracyClass: 'III',
    };

    it('should pass when zero drift <= 0.25e and span error <= MPE', async () => {
      // 0.25 * 4 = 1.0g zero drift limit
      const observations = {
        testLoad: 10000,
        checkpoints: [
          { timeMinutes: 0, zeroIndication: 0, loadIndication: 10000 },
          { timeMinutes: 5, zeroIndication: 0.5, loadIndication: 10001 },
          { timeMinutes: 15, zeroIndication: 0.8, loadIndication: 10002 },
          { timeMinutes: 30, zeroIndication: 0.6, loadIndication: 10001 },
        ],
      };

      const res = await calculateWarmupTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculated.zeroDriftLimit).toBe(1.0);
    });

    it('should fail when zero drift exceeds 0.25e', async () => {
      const observations = {
        testLoad: 10000,
        checkpoints: [
          { timeMinutes: 0, zeroIndication: 0, loadIndication: 10000 },
          { timeMinutes: 15, zeroIndication: 2.0, loadIndication: 10000 }, // Drift = 2.0 > 1.0 (0.25e)
        ],
      };

      const res = await calculateWarmupTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // 10. Overall Evaluation Verdict Engine
  describe('Overall Evaluation Verdict Engine', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
      powerSource: '230V AC Mains',
    };

    it('should return FAIL if any applicable test fails', () => {
      const tests = [
        { testType: 'accuracy', verdict: 'PASS' },
        { testType: 'repeatability', verdict: 'FAIL' },
        { testType: 'eccentricity', verdict: 'PASS' },
      ];

      const res = calculateEvaluationVerdict({ instrument, tests });
      expect(res.overallVerdict).toBe('FAIL');
      expect(res.failedCount).toBe(1);
    });

    it('should return INCOMPLETE if required applicable tests are missing', () => {
      const tests = [{ testType: 'accuracy', verdict: 'PASS' }];

      const res = calculateEvaluationVerdict({ instrument, tests });
      expect(res.overallVerdict).toBe('INCOMPLETE');
      expect(res.missingCount).toBeGreaterThan(0);
    });

    it('should return PASS when all applicable tests pass', () => {
      const applicability = determineApplicableTests(instrument);
      const tests = applicability.tests
        .filter((t) => t.applicable)
        .map((t) => ({
          testType: t.testType,
          verdict: 'PASS',
        }));

      const res = calculateEvaluationVerdict({ instrument, tests });
      expect(res.overallVerdict).toBe('PASS');
      expect(res.passedCount).toBe(res.totalApplicable);
    });
  });

  // 11. REST API Contract Integration Tests
  describe('Compliance & Calculation REST API Endpoints', () => {
    it('POST /api/compliance/calculate-mpe should return accurate OIML MPE', async () => {
      const res = await request(app)
        .post('/api/compliance/calculate-mpe')
        .send({
          accuracyClass: 'III',
          load: 1500,
          e: 1,
          mode: 'initial',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.mpe).toBe(1.0);
      expect(res.body.data.ruleId).toBe('MPE_CLASS_III');
      expect(res.body.data.oimlReference).toContain('Clause 3.5.1, Table 6');
    });

    it('POST /api/compliance/calculate should execute repeatability test for Member 3', async () => {
      const res = await request(app)
        .post('/api/compliance/calculate')
        .send({
          testType: 'repeatability',
          instrument: {
            maxCapacity: 10000,
            minCapacity: 100,
            verificationScaleInterval: 2,
            accuracyClass: 'III',
          },
          observations: {
            load: 5000,
            readings: [5000, 5001, 5000, 5002],
          },
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.calculated.difference).toBe(2);
      expect(res.body.data.appliedMPE).toBe(3);
      expect(res.body.data.verdict).toBe('PASS');
      expect(res.body.data.ruleId).toBe('REPEATABILITY_OIML');
      expect(res.body.data.oimlReference).toBe('OIML R 76-1:2006 Clause 3.6.1 & A.4.4.5');
    });

    it('POST /api/compliance/classify should return classification details', async () => {
      const res = await request(app)
        .post('/api/compliance/classify')
        .send({
          instrument: {
            maxCapacity: 15000,
            minCapacity: 100,
            verificationScaleInterval: 5,
            accuracyClass: 'III',
          },
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accuracyClass).toBe('III');
      expect(res.body.data.n).toBe(3000);
    });

    it('GET /api/compliance/rules should return active OIML rules for Member 6 Admin', async () => {
      const res = await request(app).get('/api/compliance/rules');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(10);
      expect(res.body.data.some((r) => r.ruleId === 'MPE_CLASS_III')).toBe(true);
    });

    it('POST /api/compliance/test-applicability should determine applicable OIML tests', async () => {
      const res = await request(app)
        .post('/api/compliance/test-applicability')
        .send({
          instrument: {
            maxCapacity: 15000,
            minCapacity: 100,
            verificationScaleInterval: 5,
            accuracyClass: 'III',
            powerSource: '230V AC Mains',
            isPortable: true,
          },
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.totalTests).toBe(14);
      const warmUpTest = res.body.data.tests.find((t) => t.testType === 'warm_up');
      expect(warmUpTest.applicable).toBe(true);
      const tiltTest = res.body.data.tests.find((t) => t.testType === 'tilt');
      expect(tiltTest.applicable).toBe(true);
    });
  });

  // 12. Extensibility for Remaining 9 OIML Tests
  describe('Extensibility for Remaining OIML Tests', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    const remainingTests = [
      'zero_setting',
      'tare',
      'creep',
      'zero_return',
      'temperature',
      'temperature_effect_zero',
      'tilt',
      'power_supply',
      'span_stability',
    ];

    remainingTests.forEach((testType) => {
      it(`should calculate compliance for ${testType} test`, async () => {
        const res = await calculateTestCompliance({
          testType,
          instrument,
          observations: { load: 5000, indication: 5001 },
        });

        expect(res.testType).toBe(testType);
        expect(res.verdict).toBe('PASS');
        expect(res.appliedMPE).toBeDefined();
        expect(res.ruleId).toBe(`${testType.toUpperCase()}_OIML`);
      });
    });
  });
});
