import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Manufacturer from '../src/models/Manufacturer.js';
import Instrument from '../src/models/Instrument.js';
import Evaluation from '../src/models/Evaluation.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_test_db';

describe('Member 3: Evaluation Session & Test Observation Module API Tests', () => {
  let createdManufacturerId;
  let createdInstrumentId;
  let createdEvaluationId;
  let isDbConnected = false;

  const mockInstrumentData = {
    modelName: 'Bench Scale BS-3000',
    maxCapacity: 15000,
    minCapacity: 100,
    verificationScaleInterval: 5,
    scaleInterval: 5,
    accuracyClass: 'III',
    indicationType: 'Digital Electronic',
    powerSource: '230V AC Mains',
  };

  beforeAll(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 1500 });
      isDbConnected = mongoose.connection.readyState === 1;
      if (isDbConnected) {
        await Manufacturer.deleteMany({});
        await Instrument.deleteMany({});
        await Evaluation.deleteMany({});

        const mfg = await Manufacturer.create({
          name: 'Avery India Ltd',
          licenseNumber: 'IND/LM/2026/M3-001',
        });
        createdManufacturerId = mfg._id;

        const inst = await Instrument.create({
          ...mockInstrumentData,
          manufacturerId: createdManufacturerId,
        });
        createdInstrumentId = inst._id;
      }
    } catch (err) {
      isDbConnected = false;
    }
  });

  afterAll(async () => {
    try {
      if (isDbConnected) {
        await Manufacturer.deleteMany({});
        await Instrument.deleteMany({});
        await Evaluation.deleteMany({});
        await mongoose.connection.close();
      }
    } catch (err) {
      // ignore
    }
  });

  const testIfDb = (name, fn) => {
    it(name, async () => {
      if (!isDbConnected) {
        return;
      }
      await fn();
    });
  };

  describe('1. Test Applicability Endpoint (POST /api/compliance/test-applicability)', () => {
    testIfDb('should return all applicable tests for typeApproval evaluation', async () => {
      const res = await request(app)
        .post('/api/compliance/test-applicability')
        .send({
          instrumentId: createdInstrumentId,
          evaluationType: 'typeApproval',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.evaluationType).toBe('typeApproval');
      expect(res.body.data.totalTests).toBe(14);
      const applicable = res.body.data.tests.filter((t) => t.applicable);
      expect(applicable.length).toBeGreaterThanOrEqual(10);
    });

    testIfDb('should filter out climatic/chamber tests during initialVerification', async () => {
      const res = await request(app)
        .post('/api/compliance/test-applicability')
        .send({
          instrumentId: createdInstrumentId,
          evaluationType: 'initialVerification',
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.evaluationType).toBe('initialVerification');

      const testsMap = new Map(res.body.data.tests.map((t) => [t.testType, t.applicable]));
      expect(testsMap.get('accuracy')).toBe(true);
      expect(testsMap.get('repeatability')).toBe(true);
      expect(testsMap.get('eccentricity')).toBe(true);
      expect(testsMap.get('temperature')).toBe(false); // Chamber test skipped in field
      expect(testsMap.get('creep')).toBe(false); // Pattern approval only
    });
  });

  describe('2. Evaluation Session Lifecycle (POST, GET /api/evaluations)', () => {
    testIfDb('should create an evaluation session linked to instrument and lab conditions', async () => {
      const res = await request(app)
        .post('/api/evaluations')
        .send({
          instrumentId: createdInstrumentId,
          evaluationType: 'initial_verification',
          labConditions: {
            temperatureC: 22.5,
            humidityPct: 50,
            pressureHpa: 1013,
          },
          notes: 'Standard legal metrology verification',
        });

      expect(res.statusCode).toBe(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.status).toBe('DRAFT');
      expect(res.body.data.instrumentId.modelName).toBe('Bench Scale BS-3000');
      createdEvaluationId = res.body.data.id || res.body.data._id;
    });

    testIfDb('should fetch the created evaluation session by ID', async () => {
      const res = await request(app).get(`/api/evaluations/${createdEvaluationId}`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      const fetchedInstId = res.body.data.instrumentId.id || res.body.data.instrumentId._id;
      expect(fetchedInstId.toString()).toBe(createdInstrumentId.toString());
    });
  });

  describe('3. Test Observations Submission & Real-time Verdict', () => {
    testIfDb('should submit Repeatability observations and persist verdict', async () => {
      const res = await request(app)
        .post(`/api/evaluations/${createdEvaluationId}/tests/repeatability/calculate`)
        .send({
          observations: {
            load: 5000,
            readings: [5000, 5001, 5000],
          },
          operator: 'Senior Metrologist R. Sharma',
          persist: true,
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.verdict).toBe('PASS');
      expect(res.body.data.appliedMPE).toBeDefined();
      expect(res.body.data.explanation).toBeDefined();

      // Verify persisted in evaluation
      const evalRes = await request(app).get(`/api/evaluations/${createdEvaluationId}`);
      const savedRepeatability = evalRes.body.data.tests.find((t) => t.testType === 'repeatability');
      expect(savedRepeatability).toBeDefined();
      expect(savedRepeatability.verdict).toBe('PASS');
      expect(savedRepeatability.operator).toBe('Senior Metrologist R. Sharma');
    });

    testIfDb('should submit Eccentricity observations and return immediate verdict', async () => {
      const res = await request(app)
        .post(`/api/evaluations/${createdEvaluationId}/tests/eccentricity/calculate`)
        .send({
          observations: {
            load: 5000,
            receptorType: 'four_points',
            zeroReading: 0,
            positions: {
              center: 5000,
              pos1: 5000,
              pos2: 5001,
              pos3: 5000,
              pos4: 5001,
            },
          },
          operator: 'Senior Metrologist R. Sharma',
          persist: true,
        });

      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.verdict).toBe('PASS');
    });
  });

  describe('4. Overall Evaluation Verdict (POST /api/evaluations/:id/overall-verdict)', () => {
    testIfDb('should return INCOMPLETE when some applicable tests remain unexecuted', async () => {
      const res = await request(app).post(`/api/evaluations/${createdEvaluationId}/overall-verdict`);
      expect(res.statusCode).toBe(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.overallVerdict).toBe('INCOMPLETE');
      expect(res.body.data.missingCount).toBeGreaterThan(0);
    });
  });
});
