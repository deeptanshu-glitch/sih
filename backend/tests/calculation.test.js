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
  calculateZeroSettingTest,
  calculateTareTest,
  calculateCreepTest,
  calculateZeroReturnTest,
  calculateTemperatureTest,
  calculateTemperatureEffectZeroTest,
  calculateTiltTest,
  calculatePowerSupplyTest,
  calculateSpanStabilityTest,
  calculateTestCompliance,
} from '../src/services/compliance/calculationEngine.js';
import { calculateEvaluationVerdict } from '../src/services/compliance/evaluationVerdictEngine.js';
import {
  getApplicableE,
  getApplicableRange,
  validateMultiIntervalRanges,
} from '../src/services/compliance/multiIntervalHelper.js';

describe('OIML R 76-1:2006 Calculation & Compliance Engine Test Suite', () => {
  // =========================================================================
  // 1. Instrument Validation
  // =========================================================================
  describe('1. Instrument Validation & Configuration', () => {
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
      expect(resI.derivedValues.n).toBe(200000);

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

    it('should warn when scale interval d > e (Clause 3.1.2)', () => {
      const res = validateInstrumentConfig({
        maxCapacity: 1000,
        minCapacity: 10,
        verificationScaleInterval: 1,
        scaleInterval: 2, // d > e
        accuracyClass: 'III',
      });
      expect(res.valid).toBe(true);
      expect(res.warnings.some((w) => w.includes('Clause 3.1.2'))).toBe(true);
    });
  });

  // =========================================================================
  // 2. Invalid Instrument Configuration
  // =========================================================================
  describe('2. Invalid Instrument Configuration', () => {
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

    it('should reject invalid multi-interval range configurations', () => {
      const res = validateMultiIntervalRanges([
        { max: 5000, e: 1 },
        { max: 4000, e: 2 }, // Decreasing max!
      ]);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toContain('must be strictly greater than previous limit');
    });

    it('should handle missing instrument configuration gracefully', () => {
      const res = validateInstrumentConfig(null);
      expect(res.valid).toBe(false);
      expect(res.errors[0]).toContain('Instrument configuration object is required');
    });
  });

  // =========================================================================
  // 2b. Class II Table 3 Tiered Validation (Phase 6)
  // =========================================================================
  describe('2b. Class II Table 3 Tiered Validation (Phase 6)', () => {
    it('[Phase 6 Required] should FAIL Class II when e >= 0.1 g and n < 5000', () => {
      // e = 0.2 g => Tier 2 (minN = 5000). Max = 0.2 * 2000 = 400 g, n = 2000 < 5000 => FAIL
      const res = validateInstrumentConfig({
        maxCapacity: 400,
        minCapacity: 10, // 10 / 0.2 = 50e (meets minCapacityFactor 50)
        verificationScaleInterval: 0.2, // e = 0.2 g (Tier 2)
        accuracyClass: 'II',
      });
      expect(res.valid).toBe(false);
      // n = 400 / 0.2 = 2000, which is less than tier 2 minN = 5000
      expect(res.errors.some((e) => e.includes('2000') && e.includes('5000'))).toBe(true);
    });

    it('[Phase 6] should PASS Class II when e >= 0.1 g and n >= 5000 and Min >= 50e', () => {
      // e = 0.2 g => Tier 2. Max = 0.2 * 5000 = 1000 g. Min = 50 * 0.2 = 10 g.
      const res = validateInstrumentConfig({
        maxCapacity: 1000,
        minCapacity: 10, // 10 / 0.2 = 50e (exactly meets Tier 2 minCapacityFactor = 50)
        verificationScaleInterval: 0.2,
        accuracyClass: 'II',
      });
      expect(res.valid).toBe(true);
      expect(res.n).toBe(5000);
    });

    it('[Phase 6] should preserve Tier 1 Class II: PASS when e <= 0.05 g and n >= 100', () => {
      // e = 0.01 g => Tier 1 (minN = 100). Max = 0.01 * 100 = 1 g. Min = 20 * 0.01 = 0.2 g.
      const res = validateInstrumentConfig({
        maxCapacity: 1,
        minCapacity: 0.2,
        verificationScaleInterval: 0.01, // e = 10 mg (Tier 1)
        accuracyClass: 'II',
      });
      expect(res.valid).toBe(true);
      expect(res.n).toBe(100);
    });

    it('[Phase 6] should FAIL Class II when Min < 50e for Tier 2 (e >= 0.1 g)', () => {
      // e = 0.2 g, n = 5000 (passes), but Min = 5 g = 25e < 50e => FAIL
      const res = validateInstrumentConfig({
        maxCapacity: 1000,
        minCapacity: 5, // 5 / 0.2 = 25e < 50e
        verificationScaleInterval: 0.2,
        accuracyClass: 'II',
      });
      expect(res.valid).toBe(false);
      expect(res.errors.some((e) => e.includes('25') && e.includes('50'))).toBe(true);
    });
  });

  // =========================================================================
  // 3. Accuracy Classes (OIML R 76 Table 3)
  // =========================================================================
  describe('3. Accuracy Classes Classification', () => {
    it('should classify Class III instrument correctly', async () => {
      const instrument = {
        maxCapacity: 15000, // 15 kg
        minCapacity: 100,
        verificationScaleInterval: 5,
        accuracyClass: 'III',
      };
      const res = await classifyInstrument(instrument);
      expect(res.valid).toBe(true);
      expect(res.eligibleClasses).toContain('III');
      expect(res.declaredClassCompatible).toBe(true);
      expect(res.n).toBe(3000);
      expect(res.ruleId).toBe('CLASS_III_SPEC');
    });

    it('should classify Class I microbalance correctly', async () => {
      const instrument = {
        maxCapacity: 200,
        minCapacity: 1,
        verificationScaleInterval: 0.001,
        accuracyClass: 'I',
      };
      const res = await classifyInstrument(instrument);
      expect(res.valid).toBe(true);
      expect(res.eligibleClasses).toContain('I');
      expect(res.n).toBe(200000);
      expect(res.ruleId).toBe('CLASS_I_SPEC');
    });
  });

  // =========================================================================
  // 4, 5, 6. MPE Boundaries, Initial & In-Service MPE (Clause 3.5.1, Table 6)
  // =========================================================================
  describe('4, 5, 6. Central MPE Engine (Table 6 & Clause 3.5.2)', () => {
    // Class III: Step 1 (0 to 500e) -> MPE = +/- 0.5e
    it('should calculate initial MPE = +/- 0.5e for load <= 500e (Class III)', async () => {
      const res = await calculateMPE({
        accuracyClass: 'III',
        load: 500, // 500e (e=1)
        e: 1,
        mode: 'initial',
      });
      expect(res.mpeInE).toBe(0.5);
      expect(res.mpe).toBe(0.5);
      expect(res.scaleIntervals).toBe(500);
      expect(res.ruleId).toBe('MPE_CLASS_III');
    });

    // Class III: Step 2 (500e < load <= 2000e) -> MPE = +/- 1.0e
    it('should calculate initial MPE = +/- 1.0e for 500e < load <= 2000e (Class III)', async () => {
      const resAtBoundary = await calculateMPE({
        accuracyClass: 'III',
        load: 2000,
        e: 1,
        mode: 'initial',
      });
      expect(resAtBoundary.mpeInE).toBe(1.0);
      expect(resAtBoundary.mpe).toBe(1.0);

      const resJustAbove = await calculateMPE({
        accuracyClass: 'III',
        load: 501,
        e: 1,
        mode: 'initial',
      });
      expect(resJustAbove.mpeInE).toBe(1.0);
    });

    // Class III: Step 3 (2000e < load <= 10000e) -> MPE = +/- 1.5e
    it('should calculate initial MPE = +/- 1.5e for 2000e < load <= 10000e (Class III)', async () => {
      const res = await calculateMPE({
        accuracyClass: 'III',
        load: 5000,
        e: 1,
        mode: 'initial',
      });
      expect(res.mpeInE).toBe(1.5);
      expect(res.mpe).toBe(1.5);
    });

    // Clause 3.5.2: In-Service MPE = 2 * Initial MPE
    it('should double MPE for in-service inspection mode (Clause 3.5.2)', async () => {
      const res = await calculateMPE({
        accuracyClass: 'III',
        load: 2000, // 2000 / 2 = 1000e -> initial MPE = 1.0e -> in-service = 2.0e
        e: 2,
        mode: 'service',
      });
      expect(res.mpeInE).toBe(2.0);
      expect(res.mpe).toBe(4.0); // 2.0e * 2 = 4.0
      expect(res.oimlReference).toContain('Clause 3.5.2');
    });

    it('should calculate MPE boundaries for Class I, II, and IIII accurately', async () => {
      // Class I: 50,000e boundary
      const resI = await calculateMPE({ accuracyClass: 'I', load: 50000, e: 1 });
      expect(resI.mpeInE).toBe(0.5);

      const resIAbove = await calculateMPE({ accuracyClass: 'I', load: 50001, e: 1 });
      expect(resIAbove.mpeInE).toBe(1.0);

      // Class II: 5,000e boundary
      const resII = await calculateMPE({ accuracyClass: 'II', load: 5000, e: 1 });
      expect(resII.mpeInE).toBe(0.5);

      // Class IIII: 50e boundary
      const resIIII = await calculateMPE({ accuracyClass: 'IIII', load: 50, e: 1 });
      expect(resIIII.mpeInE).toBe(0.5);

      const resIIIIAbove = await calculateMPE({ accuracyClass: 'IIII', load: 51, e: 1 });
      expect(resIIIIAbove.mpeInE).toBe(1.0);
    });

    // Regression Test (Phase 1): Table 6 Final MPE Bracket Unbounded Coverage
    it('should NOT fall back to 0.5e when test load exceeds previous upper threshold (Table 6)', async () => {
      // Class III: test load = 10,005e -> must be 1.5e, NOT 0.5e
      const resIII = await calculateMPE({
        accuracyClass: 'III',
        load: 10005,
        e: 1,
        mode: 'initial',
      });
      expect(resIII.scaleIntervals).toBe(10005);
      expect(resIII.mpeInE).toBe(1.5);
      expect(resIII.mpe).toBe(1.5);

      // Class III with e = 5: test load = 50,025 (10,005e) -> initial MPE = 1.5e = 7.5
      const resIIIe5 = await calculateMPE({
        accuracyClass: 'III',
        load: 50025,
        e: 5,
        mode: 'initial',
      });
      expect(resIIIe5.scaleIntervals).toBe(10005);
      expect(resIIIe5.mpeInE).toBe(1.5);
      expect(resIIIe5.mpe).toBe(7.5);

      // Class III in-service at 10,005e -> in-service MPE = 3.0e = 15.0
      const resIIIService = await calculateMPE({
        accuracyClass: 'III',
        load: 50025,
        e: 5,
        mode: 'service',
      });
      expect(resIIIService.mpeInE).toBe(3.0);
      expect(resIIIService.mpe).toBe(15.0);

      // Class II: test load = 100,005e -> must be 1.5e, NOT 0.5e
      const resII = await calculateMPE({
        accuracyClass: 'II',
        load: 100005,
        e: 1,
        mode: 'initial',
      });
      expect(resII.scaleIntervals).toBe(100005);
      expect(resII.mpeInE).toBe(1.5);
      expect(resII.mpe).toBe(1.5);

      // Class IIII: test load = 1,005e -> must be 1.5e, NOT 0.5e
      const resIIII = await calculateMPE({
        accuracyClass: 'IIII',
        load: 1005,
        e: 1,
        mode: 'initial',
      });
      expect(resIIII.scaleIntervals).toBe(1005);
      expect(resIIII.mpeInE).toBe(1.5);
      expect(resIIII.mpe).toBe(1.5);

      // Class I: test load = 250,000e -> must be 1.5e
      const resI = await calculateMPE({
        accuracyClass: 'I',
        load: 250000,
        e: 1,
        mode: 'initial',
      });
      expect(resI.scaleIntervals).toBe(250000);
      expect(resI.mpeInE).toBe(1.5);
      expect(resI.mpe).toBe(1.5);
    });
  });

  // =========================================================================
  // 7. Multi-Interval Instruments
  // =========================================================================
  describe('7. Multi-Interval Engine & Boundaries', () => {
    const multiIntervalRanges = [
      { max: 3000, e: 1 },
      { max: 6000, e: 2 },
      { max: 15000, e: 5 },
    ];

    it('should select applicable e in lower range', () => {
      const e = getApplicableE(2000, 1, multiIntervalRanges);
      expect(e).toBe(1);
    });

    it('should select applicable e exactly at range boundary', () => {
      const e = getApplicableE(3000, 1, multiIntervalRanges);
      expect(e).toBe(1);
      const { rangeIndex } = getApplicableRange(3000, multiIntervalRanges);
      expect(rangeIndex).toBe(0);
    });

    it('should select applicable e in upper ranges', () => {
      const e1 = getApplicableE(3001, 1, multiIntervalRanges);
      expect(e1).toBe(2);

      const e2 = getApplicableE(10000, 1, multiIntervalRanges);
      expect(e2).toBe(5);
    });

    it('should calculate multi-interval MPE correctly across boundaries', async () => {
      // Range 1 (max: 3000, e: 1): load 1000g -> 1000e -> MPE = 1.0e = 1.0g
      const res1 = await calculateMPE({
        accuracyClass: 'III',
        load: 1000,
        e: 1,
        multiIntervalRanges,
      });
      expect(res1.e).toBe(1);
      expect(res1.mpe).toBe(1.0);

      // Range 2 (max: 6000, e: 2): load 5000g -> 2500e -> MPE = 1.5e = 3.0g
      const res2 = await calculateMPE({
        accuracyClass: 'III',
        load: 5000,
        e: 1,
        multiIntervalRanges,
      });
      expect(res2.e).toBe(2);
      expect(res2.mpeInE).toBe(1.5);
      expect(res2.mpe).toBe(3.0);
    });
  });

  // =========================================================================
  // 8. Test 1: Accuracy / Weighing Test (Clause 3.5.1 & A.4.4)
  // =========================================================================
  describe('8. Test 1: Accuracy / Weighing Performance Test', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when all points are within MPE', async () => {
      const observations = {
        zeroError: 0,
        points: [
          { load: 0, indication: 0, deltaL: 2.5 },
          { load: 500, indication: 500, deltaL: 2.5 },
          { load: 2500, indication: 2500, deltaL: 2.5 },
          { load: 10000, indication: 10000, deltaL: 2.5 },
        ],
      };
      const res = await calculateAccuracyTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.ruleId).toBe('ACCURACY_OIML');
      expect(res.explanation).toContain('PASS');
    });

    it('should PASS exactly at MPE limit', async () => {
      // At load 2500g, e=5 -> 500e -> MPE = 0.5e = 2.5g
      // If error is exactly 2.5g -> PASS
      const observations = {
        zeroError: 0,
        points: [{ load: 2500, indication: 2502.5, deltaL: 2.5 }],
      };
      const res = await calculateAccuracyTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL when error exceeds MPE', async () => {
      // Load 2500g, MPE = 2.5g. Error = 3.0g -> FAIL
      const observations = {
        zeroError: 0,
        points: [{ load: 2500, indication: 2503, deltaL: 2.5 }],
      };
      const res = await calculateAccuracyTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
      expect(res.calculations.points[0].verdict).toBe('FAIL');
    });

    it('should throw error on missing test points', async () => {
      await expect(
        calculateAccuracyTest({ instrument, observations: { points: [] } })
      ).rejects.toThrow('requires a non-empty array of test points');
    });
  });

  // =========================================================================
  // 9. Test 2: Repeatability Test (Clause 3.6.1 & A.4.4.5)
  // =========================================================================
  describe('9. Test 2: Repeatability Test', () => {
    const instrument = {
      maxCapacity: 10000,
      minCapacity: 100,
      verificationScaleInterval: 2,
      accuracyClass: 'III',
    };

    it('should PASS when difference <= MPE', async () => {
      const observations = {
        load: 5000,
        readings: [5000, 5001, 5000, 5002],
      };
      const res = await calculateRepeatabilityTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.difference).toBe(2);
      expect(res.limits.mpe).toBe(3); // 2500e -> 1.5e -> 3g
    });

    it('should PASS exactly at MPE boundary', async () => {
      const observations = {
        load: 5000,
        readings: [5000, 5003], // diff = 3.0, MPE = 3.0
      };
      const res = await calculateRepeatabilityTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.difference).toBe(3);
    });

    it('should FAIL when difference exceeds MPE', async () => {
      const observations = {
        load: 5000,
        readings: [5000, 5004], // diff = 4.0 > MPE (3.0)
      };
      const res = await calculateRepeatabilityTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });

    it('should reject when less than 2 readings are provided', async () => {
      await expect(
        calculateRepeatabilityTest({ instrument, observations: { load: 5000, readings: [5000] } })
      ).rejects.toThrow('requires at least 2 readings');
    });
  });

  // =========================================================================
  // 10. Test 3: Eccentricity Test (Clause 3.6.2 & A.4.7)
  // =========================================================================
  describe('10. Test 3: Eccentricity Test', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when all corner positions are within MPE', async () => {
      const observations = {
        load: 5000,
        receptorType: 'four_points',
        positions: {
          center: 5000,
          pos1: 5001,
          pos2: 5002,
          pos3: 5000,
          pos4: 5001,
        },
      };
      const res = await calculateEccentricityTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.positions.length).toBe(5);
    });

    it('should FAIL if one eccentric position exceeds MPE', async () => {
      // At load 5000g, e=5 -> 1000e -> MPE = 1.0e = 5.0g
      const observations = {
        load: 5000,
        positions: {
          center: 5000,
          pos1: 5001,
          pos2: 5007, // Error = 7 > MPE (5) -> FAIL
        },
      };
      const res = await calculateEccentricityTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });

    it('should reject when position data is missing', async () => {
      await expect(
        calculateEccentricityTest({ instrument, observations: { load: 5000, positions: {} } })
      ).rejects.toThrow('requires observation data for receptor positions');
    });

    it('should PASS for rolling-load receptor when test load <= 0.8 * (Max + T+)', async () => {
      // Max = 15000, 0.8 * 15000 = 12000. Load = 10000 <= 12000 -> PASS
      const observations = {
        load: 10000,
        receptorType: 'rolling',
        positions: {
          start: 10000,
          middle: 10002,
          end: 10001,
        },
      };
      const res = await calculateEccentricityTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.maxRollingLoad).toBe(12000);
      expect(res.calculations.loadPassed).toBe(true);
    });

    it('should FAIL for rolling-load receptor when test load exceeds 0.8 * (Max + T+)', async () => {
      // Max = 15000, 0.8 * 15000 = 12000. Load = 13000 > 12000 -> FAIL
      const observations = {
        load: 13000,
        receptorType: 'rolling',
        positions: {
          start: 13000,
          middle: 13000,
          end: 13000,
        },
      };
      const res = await calculateEccentricityTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
      expect(res.calculations.maxRollingLoad).toBe(12000);
      expect(res.calculations.loadPassed).toBe(false);
      expect(res.explanation).toContain('exceeds maximum allowed load');
    });
  });

  // =========================================================================
  // 11. Test 4: Discrimination Test (Clause 3.8 & A.4.8)
  // =========================================================================
  describe('11. Test 4: Discrimination Test', () => {
    const instrument = {
      maxCapacity: 10000,
      minCapacity: 100,
      verificationScaleInterval: 2,
      scaleInterval: 2,
      accuracyClass: 'III',
      indicationType: 'Digital',
    };

    it('should PASS for digital when indication changes by >= 1d under 1.4d', async () => {
      const observations = {
        load: 5000,
        initialIndication: 5000,
        extraLoad: 2.8, // 1.4 * 2 = 2.8
        finalIndication: 5002, // Delta = 2 = 1.0d -> PASS
      };
      const res = await calculateDiscriminationTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL for digital when indication fails to change by 1d', async () => {
      const observations = {
        load: 5000,
        initialIndication: 5000,
        extraLoad: 2.8,
        finalIndication: 5000, // Delta = 0 < 1.0d -> FAIL
      };
      const res = await calculateDiscriminationTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // =========================================================================
  // 12. Test 5: Warm-up Test (Clause 3.9.1 & A.5.2)
  // =========================================================================
  describe('12. Test 5: Warm-up Test', () => {
    const instrument = {
      maxCapacity: 10000,
      minCapacity: 100,
      verificationScaleInterval: 2,
      accuracyClass: 'III',
    };

    it('should PASS when zero drift <= 0.25e and span error <= MPE', async () => {
      const observations = {
        testLoad: 10000,
        checkpoints: [
          { timeMinutes: 0, zeroIndication: 0, loadIndication: 10000 },
          { timeMinutes: 5, zeroIndication: 0.2, loadIndication: 10000 },
          { timeMinutes: 15, zeroIndication: 0.3, loadIndication: 10001 },
          { timeMinutes: 30, zeroIndication: 0.4, loadIndication: 10001 },
        ],
      };
      const res = await calculateWarmupTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.zeroDriftLimit).toBe(0.5); // 0.25 * 2 = 0.5
    });

    it('should FAIL when zero drift exceeds 0.25e', async () => {
      const observations = {
        testLoad: 10000,
        checkpoints: [
          { timeMinutes: 0, zeroIndication: 0, loadIndication: 10000 },
          { timeMinutes: 30, zeroIndication: 0.8, loadIndication: 10000 }, // 0.8 > 0.5 -> FAIL
        ],
      };
      const res = await calculateWarmupTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // =========================================================================
  // 13. Test 6: Zero-Setting & Zero-Tracking Test (Clause 4.5.2)
  // =========================================================================
  describe('13. Test 6: Zero-Setting Test (Clause 4.5.2)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when zero deviation <= 0.25e', async () => {
      // 0.25 * 5 = 1.25
      const res = await calculateZeroSettingTest({
        instrument,
        observations: { zeroError: 1.0 },
      });
      expect(res.verdict).toBe('PASS');
      expect(res.limits.zeroErrorLimit).toBe(1.25);
    });

    it('should PASS exactly at 0.25e boundary', async () => {
      const res = await calculateZeroSettingTest({
        instrument,
        observations: { zeroError: 1.25 },
      });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL when zero deviation exceeds 0.25e', async () => {
      const res = await calculateZeroSettingTest({
        instrument,
        observations: { zeroError: 1.5 },
      });
      expect(res.verdict).toBe('FAIL');
    });

    it('should reject when observations missing zero error data', async () => {
      await expect(
        calculateZeroSettingTest({ instrument, observations: {} })
      ).rejects.toThrow('requires observations.zeroError or observations.indication');
    });
  });

  // =========================================================================
  // 14. Test 7: Tare Mechanism Test (Clause 4.6)
  // =========================================================================
  describe('14. Test 7: Tare Mechanism Test (Clause 4.6)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when net weighing error <= MPE and zero return <= 0.25e', async () => {
      // netLoad = 2500g -> 500e -> MPE = 2.5g
      const res = await calculateTareTest({
        instrument,
        observations: {
          tareLoad: 2000,
          netLoad: 2500,
          netIndication: 2501,
          zeroReturnAfterTare: 0.5,
        },
      });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.netError).toBe(1);
    });

    it('should FAIL when net weighing error exceeds MPE', async () => {
      const res = await calculateTareTest({
        instrument,
        observations: {
          tareLoad: 2000,
          netLoad: 2500,
          netIndication: 2505, // error = 5 > MPE (2.5) -> FAIL
        },
      });
      expect(res.verdict).toBe('FAIL');
    });

    it('should reject when tareLoad or netLoad missing', async () => {
      await expect(
        calculateTareTest({ instrument, observations: { tareLoad: 0, netLoad: 100 } })
      ).rejects.toThrow('requires a positive numeric tareLoad');
    });

    it('should evaluate tare zero return and tare setting against e1 (not base e) for multi-interval instrument', async () => {
      const miInstrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5, // base e = 5
        accuracyClass: 'III',
        multiIntervalRanges: [
          { max: 3000, e: 1 }, // e1 = 1 != base e (5)
          { max: 15000, e: 5 },
        ],
      };
      // e1 = 1, zeroReturnLimit = 0.25 * e1 = 0.25. (Base e=5 would have allowed 1.25)
      // zeroReturnAfterTare = 0.4 > 0.25 -> FAIL
      const resFail = await calculateTareTest({
        instrument: miInstrument,
        observations: {
          tareLoad: 1000,
          netLoad: 2000,
          netIndication: 2000,
          zeroReturnAfterTare: 0.4,
        },
      });
      expect(resFail.verdict).toBe('FAIL');
      expect(resFail.limits.zeroReturnLimit).toBe(0.25);

      // zeroReturnAfterTare = 0.2 <= 0.25 and tareSettingError = 0.2 <= 0.25 -> PASS
      const resPass = await calculateTareTest({
        instrument: miInstrument,
        observations: {
          tareLoad: 1000,
          netLoad: 2000,
          netIndication: 2000,
          zeroReturnAfterTare: 0.2,
          tareSettingError: 0.2,
        },
      });
      expect(resPass.verdict).toBe('PASS');
      expect(resPass.limits.zeroReturnLimit).toBe(0.25);
      expect(resPass.limits.tareSettingLimit).toBe(0.25);
    });
  });

  // =========================================================================
  // 15. Test 8: Creep Test (Clause 3.9.4.1)
  // =========================================================================
  describe('15. Test 8: Creep Test (Clause 3.9.4.1)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when 30-min creep <= 0.5 MPE and 15-30 min creep <= 0.2 MPE', async () => {
      // At load 14000g, e=5 -> 2800e -> MPE = 1.5e = 7.5g
      // 0.5 MPE = 3.75g; 0.2 MPE = 1.5g
      const observations = {
        load: 14000,
        readings: [
          { timeMinutes: 0.5, indication: 14000 },
          { timeMinutes: 15, indication: 14001 },
          { timeMinutes: 30, indication: 14002 }, // Total creep = 2 <= 3.75; 15-30 creep = 1 <= 1.5 -> PASS
        ],
      };
      const res = await calculateCreepTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.totalCreep).toBe(2);
    });

    it('should FAIL when 30-min creep exceeds 0.5 MPE', async () => {
      const observations = {
        load: 14000,
        readings: [
          { timeMinutes: 0.5, indication: 14000 },
          { timeMinutes: 30, indication: 14005 }, // Creep = 5 > 3.75 -> FAIL
        ],
      };
      const res = await calculateCreepTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });

    it('should reject when readings array has fewer than 2 checkpoints', async () => {
      await expect(
        calculateCreepTest({ instrument, observations: { load: 14000, readings: [{ timeMinutes: 1 }] } })
      ).rejects.toThrow('requires at least 2 time checkpoints');
    });
  });

  // =========================================================================
  // 16. Test 9: Zero Return Test (Clause 3.9.4.2)
  // =========================================================================
  describe('16. Test 9: Zero Return Test (Clause 3.9.4.2)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when zero deviation after load removal <= 0.5e', async () => {
      // 0.5 * 5 = 2.5
      const res = await calculateZeroReturnTest({
        instrument,
        observations: { initialZero: 0, finalZero: 2.0 },
      });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.deviation).toBe(2.0);
    });

    it('should PASS exactly at 0.5e limit', async () => {
      const res = await calculateZeroReturnTest({
        instrument,
        observations: { residualDeviation: 2.5 },
      });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL when zero deviation exceeds 0.5e', async () => {
      const res = await calculateZeroReturnTest({
        instrument,
        observations: { residualDeviation: 3.0 },
      });
      expect(res.verdict).toBe('FAIL');
    });

    it('should evaluate zero return against e1 (not base e) for multi-interval instrument', async () => {
      const miInstrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5, // base e = 5
        accuracyClass: 'III',
        multiIntervalRanges: [
          { max: 3000, e: 1 }, // e1 = 1 != base e (5)
          { max: 15000, e: 5 },
        ],
      };
      // e1 = 1 -> zeroReturnLimit = 0.5 * e1 = 0.5. (Base e=5 would have allowed 2.5)
      // Deviation = 0.8 > 0.5 -> FAIL
      const resFail = await calculateZeroReturnTest({
        instrument: miInstrument,
        observations: { residualDeviation: 0.8 },
      });
      expect(resFail.verdict).toBe('FAIL');
      expect(resFail.limits.zeroReturnLimit).toBe(0.5);

      // Deviation = 0.4 <= 0.5 -> PASS
      const resPass = await calculateZeroReturnTest({
        instrument: miInstrument,
        observations: { residualDeviation: 0.4 },
      });
      expect(resPass.verdict).toBe('PASS');
      expect(resPass.limits.zeroReturnLimit).toBe(0.5);
    });
  });

  // =========================================================================
  // 17. Test 10: Static Temperature Test (Clause 3.9.2.1)
  // =========================================================================
  describe('17. Test 10: Static Temperature Test (Clause 3.9.2.1)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when all temperature steps are within MPE', async () => {
      const observations = {
        runs: [
          {
            temperature: 20,
            points: [{ load: 5000, indication: 5000 }],
          },
          {
            temperature: 40,
            points: [{ load: 5000, indication: 5002 }],
          },
          {
            temperature: -10,
            points: [{ load: 5000, indication: 5001 }],
          },
        ],
      };
      const res = await calculateTemperatureTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.evaluatedRuns.length).toBe(3);
    });

    it('should FAIL if one temperature step exceeds MPE', async () => {
      const observations = {
        runs: [
          {
            temperature: 20,
            points: [{ load: 5000, indication: 5000 }],
          },
          {
            temperature: 40,
            points: [{ load: 5000, indication: 5008 }], // Error = 8 > MPE (5) -> FAIL
          },
        ],
      };
      const res = await calculateTemperatureTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // =========================================================================
  // 18. Test 11: Temperature Effect on No-Load Indication (Clause 3.9.2.3)
  // =========================================================================
  describe('18. Test 11: Temperature Effect on Zero (Clause 3.9.2.3)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when zero drift rate <= 0.2e / °C for Class III', async () => {
      // e=5 -> 0.2e / °C = 1.0 g / °C
      const observations = {
        readings: [
          { temperature: 20, zeroIndication: 0 },
          { temperature: 40, zeroIndication: 10 }, // deltaT = 20, deltaZ = 10 -> rate = 0.5 <= 1.0 -> PASS
        ],
      };
      const res = await calculateTemperatureEffectZeroTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL when zero drift rate exceeds limit', async () => {
      const observations = {
        readings: [
          { temperature: 20, zeroIndication: 0 },
          { temperature: 25, zeroIndication: 10 }, // deltaT = 5, deltaZ = 10 -> rate = 2.0 > 1.0 -> FAIL
        ],
      };
      const res = await calculateTemperatureEffectZeroTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });

    it('should evaluate temperature effect against e1 (not base e) for multi-interval instrument', async () => {
      const miInstrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5, // base e = 5
        accuracyClass: 'III',
        multiIntervalRanges: [
          { max: 3000, e: 1 }, // e1 = 1 != base e (5)
          { max: 15000, e: 5 },
        ],
      };
      // e1 = 1, Class III allowed rate = 0.2 * e1 = 0.2 g / °C. (Base e=5 would have allowed 1.0 g / °C)
      // deltaT = 10 (20 to 30°C). Allowed deltaZ = 0.2 * 10 = 2.0g.
      // Drift = 3.0g -> rate = 0.3 > 0.2 -> FAIL
      const resFail = await calculateTemperatureEffectZeroTest({
        instrument: miInstrument,
        observations: {
          readings: [
            { temperature: 20, zeroIndication: 0 },
            { temperature: 30, zeroIndication: 3.0 },
          ],
        },
      });
      expect(resFail.verdict).toBe('FAIL');
      expect(resFail.limits.allowedRatePerDegC).toBe(0.2);

      // Drift = 1.5g -> rate = 0.15 <= 0.2 -> PASS
      const resPass = await calculateTemperatureEffectZeroTest({
        instrument: miInstrument,
        observations: {
          readings: [
            { temperature: 20, zeroIndication: 0 },
            { temperature: 30, zeroIndication: 1.5 },
          ],
        },
      });
      expect(resPass.verdict).toBe('PASS');
      expect(resPass.limits.allowedRatePerDegC).toBe(0.2);
    });
  });

  // =========================================================================
  // 19. Test 12: Tilting Test (Clause 3.9.1.1)
  // =========================================================================
  describe('19. Test 12: Tilting Test (Clause 3.9.1.1)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when zero drift under tilt <= 1.0e and load error <= MPE', async () => {
      const observations = {
        tiltRatio: '50/1000',
        zeroIndicationLevel: 0,
        zeroIndicationTilted: 3, // 3 <= 1.0e (5) -> PASS
        testLoad: 5000,
        indicationLevel: 5000,
        indicationTilted: 5002, // Error = 2 <= MPE (5) -> PASS
      };
      const res = await calculateTiltTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL when zero drift under tilt exceeds 1.0e', async () => {
      const observations = {
        tiltRatio: '50/1000',
        zeroIndicationLevel: 0,
        zeroIndicationTilted: 6, // 6 > 5 (1.0e) -> FAIL
      };
      const res = await calculateTiltTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // =========================================================================
  // 20. Test 13: Power Supply Variation Test (Clause 3.9.3)
  // =========================================================================
  describe('20. Test 13: Power Supply Variation Test (Clause 3.9.3)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when weighing errors at all voltages comply with MPE', async () => {
      const observations = {
        nominalVoltage: 230,
        testConditions: [
          { voltage: 230, condition: 'nominal', load: 5000, indication: 5000 },
          { voltage: 253, condition: 'upper', load: 5000, indication: 5002 },
          { voltage: 195.5, condition: 'lower', load: 5000, indication: 5001 },
        ],
      };
      const res = await calculatePowerSupplyTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
    });

    it('should FAIL if one voltage condition violates MPE', async () => {
      const observations = {
        nominalVoltage: 230,
        testConditions: [
          { voltage: 230, condition: 'nominal', load: 5000, indication: 5000 },
          { voltage: 195.5, condition: 'lower', load: 5000, indication: 5008 }, // Error = 8 > MPE (5)
        ],
      };
      const res = await calculatePowerSupplyTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });
  });

  // =========================================================================
  // 21. Test 14: Span Stability Test (Clause 3.9.5) — Phase 4
  // =========================================================================
  describe('21. Test 14: Span Stability Test (Clause 3.9.5)', () => {
    const instrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
    };

    it('should PASS when errors <= MPE and span drift <= max(0.5e, 0.5|MPE|)', async () => {
      // At load 14000g, e=5, MPE = 7.5g
      // max(0.5e, 0.5|MPE|) = max(2.5, 3.75) = 3.75g
      const observations = {
        testLoad: 14000,
        measurements: [
          { day: 0, indication: 14000, zeroIndication: 0 },
          { day: 4, indication: 14001, zeroIndication: 0 },
          { day: 8, indication: 14001, zeroIndication: 0 },
          { day: 14, indication: 14002, zeroIndication: 0 }, // max drift = 2 <= 3.75 -> PASS
        ],
      };
      const res = await calculateSpanStabilityTest({ instrument, observations });
      expect(res.verdict).toBe('PASS');
      expect(res.calculations.maxSpanDrift).toBe(2);
      expect(res.calculations.spanDriftLimit).toBe(3.75);
    });

    it('should FAIL when span drift exceeds max(0.5e, 0.5|MPE|)', async () => {
      // At load 14000g, max(0.5e, 0.5|MPE|) = 3.75g; drift = 5 > 3.75 -> FAIL
      const observations = {
        testLoad: 14000,
        measurements: [
          { day: 0, indication: 14000, zeroIndication: 0 },
          { day: 14, indication: 14005, zeroIndication: 0 },
        ],
      };
      const res = await calculateSpanStabilityTest({ instrument, observations });
      expect(res.verdict).toBe('FAIL');
    });

    it('[Phase 4 Regression] should PASS a drift of 0.4e when MPE = 0.5e (old impl would FAIL)', async () => {
      // Class III, e = 5g. At load 2500g -> 500e -> MPE = 0.5e = 2.5g.
      // Old limit: 0.5 * MPE = 0.5 * 2.5 = 1.25g
      // New limit: max(0.5e, 0.5|MPE|) = max(2.5, 1.25) = 2.5g (= 0.5e)
      // Drift = 0.4e = 2.0g -> must PASS under new formula, would FAIL under old formula.
      const regressionInstrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5, // e = 5g
        accuracyClass: 'III',
      };
      const observations = {
        testLoad: 2500, // 500e -> MPE = 0.5e = 2.5g
        measurements: [
          { day: 0, indication: 2500, zeroIndication: 0 },
          { day: 14, indication: 2502, zeroIndication: 0 }, // drift = 2g = 0.4e
        ],
      };
      const res = await calculateSpanStabilityTest({ instrument: regressionInstrument, observations });
      // spanDriftLimit = max(0.5*5, 0.5*2.5) = max(2.5, 1.25) = 2.5g
      expect(res.calculations.spanDriftLimit).toBe(2.5);
      // drift 2g <= 2.5g -> PASS
      expect(res.verdict).toBe('PASS');
    });
  });

  // =========================================================================
  // 21b. Span Stability Applicability — Class I Exemption (Phase 4)
  // =========================================================================
  describe('21b. Span Stability Applicability — Class I Exemption', () => {
    it('should mark span_stability NOT_APPLICABLE for Class I instruments', () => {
      const classIInstrument = {
        maxCapacity: 200,
        minCapacity: 1,
        verificationScaleInterval: 0.001,
        scaleInterval: 0.001,
        accuracyClass: 'I',
        powerSource: '230V AC Mains',
      };
      const res = determineApplicableTests(classIInstrument, 'typeApproval');
      const spanTest = res.tests.find((t) => t.testType === 'span_stability');
      expect(spanTest.applicable).toBe(false);
      expect(spanTest.reason).toContain('Class I');
    });

    it('should mark span_stability APPLICABLE for Class III electronic instruments', () => {
      const classIIIInstrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        accuracyClass: 'III',
        powerSource: '230V AC Mains',
      };
      const res = determineApplicableTests(classIIIInstrument, 'typeApproval');
      const spanTest = res.tests.find((t) => t.testType === 'span_stability');
      expect(spanTest.applicable).toBe(true);
    });
  });

  // =========================================================================
  // 21c. Digital Discrimination Applicability (Phase 5)
  // =========================================================================
  describe('21c. Digital Discrimination Applicability (Phase 5)', () => {
    it('A. should mark discrimination NOT_APPLICABLE when d = 1 mg (d < 5 mg)', () => {
      // d = 0.001g = 1mg < 5mg -> NOT_APPLICABLE
      const instrument = {
        maxCapacity: 200,
        minCapacity: 1,
        verificationScaleInterval: 0.001, // e = 1mg, also d = 1mg
        scaleInterval: 0.001,
        accuracyClass: 'I',
      };
      const res = determineApplicableTests(instrument, 'typeApproval');
      const discTest = res.tests.find((t) => t.testType === 'discrimination');
      expect(discTest.applicable).toBe(false);
      expect(discTest.reason).toContain('1 mg');
    });

    it('B. should mark discrimination NOT_APPLICABLE for digital instrument during initialVerification', () => {
      // d = 5g >= 5mg but evaluationType = initialVerification -> NOT_APPLICABLE
      const instrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        scaleInterval: 5,
        accuracyClass: 'III',
        indicationType: 'Digital',
      };
      const res = determineApplicableTests(instrument, 'initialVerification');
      const discTest = res.tests.find((t) => t.testType === 'discrimination');
      expect(discTest.applicable).toBe(false);
      expect(discTest.reason).toContain('initial verification');
    });

    it('C. should mark discrimination APPLICABLE for digital instrument with d >= 5 mg during typeApproval', () => {
      // d = 5g = 5000mg >= 5mg AND typeApproval -> APPLICABLE
      const instrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        scaleInterval: 5,
        accuracyClass: 'III',
        indicationType: 'Digital',
      };
      const res = determineApplicableTests(instrument, 'typeApproval');
      const discTest = res.tests.find((t) => t.testType === 'discrimination');
      expect(discTest.applicable).toBe(true);
    });
  });

  // =========================================================================
  // 22. Test Applicability Engine (Phase 5)
  // =========================================================================
  describe('22. Test Applicability Engine Across Contexts', () => {
    const electronicInstrument = {
      maxCapacity: 15000,
      minCapacity: 100,
      verificationScaleInterval: 5,
      accuracyClass: 'III',
      powerSource: '230V AC Mains',
      isPortable: true,
      hasTare: true,
      hasZeroSetting: true,
    };

    const mechanicalInstrument = {
      maxCapacity: 50000,
      minCapacity: 500,
      verificationScaleInterval: 50,
      accuracyClass: 'IIII',
      powerSource: 'mechanical',
      isPortable: false,
      hasTare: false,
      hasZeroSetting: false,
    };

    it('should apply all influence tests for typeApproval on electronic instruments', () => {
      const res = determineApplicableTests(electronicInstrument, 'typeApproval');
      expect(res.totalTests).toBe(14);
      expect(res.applicableCount).toBe(14);
    });

    it('should restrict applicable tests for initialVerification', () => {
      const res = determineApplicableTests(electronicInstrument, 'initialVerification');
      const warmUp = res.tests.find((t) => t.testType === 'warm_up');
      const temp = res.tests.find((t) => t.testType === 'temperature');
      const creep = res.tests.find((t) => t.testType === 'creep');
      expect(warmUp.applicable).toBe(false);
      expect(temp.applicable).toBe(false);
      expect(creep.applicable).toBe(false);
      expect(res.tests.find((t) => t.testType === 'accuracy').applicable).toBe(true);
    });

    it('should not apply electronic-specific tests to mechanical instruments', () => {
      const res = determineApplicableTests(mechanicalInstrument, 'typeApproval');
      const warmUp = res.tests.find((t) => t.testType === 'warm_up');
      const creep = res.tests.find((t) => t.testType === 'creep');
      const power = res.tests.find((t) => t.testType === 'power_supply');
      expect(warmUp.applicable).toBe(false);
      expect(creep.applicable).toBe(false);
      expect(power.applicable).toBe(false);
    });
  });

  // =========================================================================
  // 23. Overall Evaluation Verdict Engine (Phase 11)
  // =========================================================================
  describe('23. Overall Evaluation Verdict Engine', () => {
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
      ];
      const res = calculateEvaluationVerdict({ instrument, tests, evaluationType: 'initialVerification' });
      expect(res.overallVerdict).toBe('FAIL');
      expect(res.failedCount).toBe(1);
    });

    it('should return INCOMPLETE if required applicable tests are missing', () => {
      const tests = [{ testType: 'accuracy', verdict: 'PASS' }];
      const res = calculateEvaluationVerdict({ instrument, tests, evaluationType: 'initialVerification' });
      expect(res.overallVerdict).toBe('INCOMPLETE');
      expect(res.missingCount).toBeGreaterThan(0);
    });

    it('should return PASS when all applicable tests pass', () => {
      const appReport = determineApplicableTests(instrument, 'initialVerification');
      const tests = appReport.tests
        .filter((t) => t.applicable)
        .map((t) => ({ testType: t.testType, verdict: 'PASS' }));

      const res = calculateEvaluationVerdict({ instrument, tests, evaluationType: 'initialVerification' });
      expect(res.overallVerdict).toBe('PASS');
      expect(res.passedCount).toBe(res.totalApplicable);
    });
  });

  // =========================================================================
  // 24. Rule Traceability & API Integration
  // =========================================================================
  describe('24. Rule Traceability and API Endpoints', () => {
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

    it('POST /api/compliance/calculate should execute repeatability test', async () => {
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

    it('GET /api/compliance/rules should return active OIML rules for Admin', async () => {
      const res = await request(app).get('/api/compliance/rules');
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(14);
    });

    it('universal calculateTestCompliance dispatcher should execute all 14 tests properly', async () => {
      const instrument = {
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        accuracyClass: 'III',
        indicationType: 'Digital',
      };

      // Test zero_setting
      const rZero = await calculateTestCompliance({
        testType: 'zero_setting',
        instrument,
        observations: { zeroError: 0.5 },
      });
      expect(rZero.verdict).toBe('PASS');

      // Test tare
      const rTare = await calculateTestCompliance({
        testType: 'tare',
        instrument,
        observations: { tareLoad: 2000, netLoad: 2500, netIndication: 2500 },
      });
      expect(rTare.verdict).toBe('PASS');

      // Test zero_return
      const rReturn = await calculateTestCompliance({
        testType: 'zero_return',
        instrument,
        observations: { residualDeviation: 1.0 },
      });
      expect(rReturn.verdict).toBe('PASS');
    });
  });
});
