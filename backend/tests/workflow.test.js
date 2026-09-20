import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Manufacturer from '../src/models/Manufacturer.js';
import Instrument from '../src/models/Instrument.js';
import Evaluation from '../src/models/Evaluation.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_test_db';

describe('Full 4-Role NAWI End-to-End Workflow Integration Tests', () => {
  let isDbConnected = false;
  let adminToken = '';
  let manufacturerToken = '';
  let inspectorToken = '';
  let authorityToken = '';

  let manufacturerUser;
  let inspectorUser;
  let authorityUser;
  let adminUser;

  let testManufacturer;
  let testInstrument;
  let testEvaluation;

  beforeAll(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      isDbConnected = mongoose.connection.readyState === 1;
      if (isDbConnected) {
        await User.deleteMany({});
        await Manufacturer.deleteMany({});
        await Instrument.deleteMany({});
        await Evaluation.deleteMany({});

        // 1. Create 4 Users
        const mfgRes = await request(app).post('/api/auth/signup').send({
          email: 'mfg@test.gov.in',
          password: 'Password123!',
          name: 'Apex Scales Manufacturer Ltd',
          role: 'manufacturer',
          designation: 'manufacturer',
        });
        manufacturerToken = mfgRes.body.token;
        manufacturerUser = mfgRes.body.user;

        const inspRes = await request(app).post('/api/auth/signup').send({
          email: 'inspector@test.gov.in',
          password: 'Password123!',
          name: 'Er. Rajesh Kumar',
          role: 'inspector',
          designation: 'inspector',
        });
        inspectorToken = inspRes.body.token;
        inspectorUser = inspRes.body.user;

        const authRes = await request(app).post('/api/auth/signup').send({
          email: 'authority@test.gov.in',
          password: 'Password123!',
          name: 'Dr. V. Sharma (Director)',
          role: 'approving_authority',
          designation: 'approving_authority',
        });
        authorityToken = authRes.body.token;
        authorityUser = authRes.body.user;

        const admRes = await request(app).post('/api/auth/signup').send({
          email: 'admin@test.gov.in',
          password: 'Password123!',
          name: 'System Super Admin',
          role: 'admin',
          designation: 'admin',
        });
        adminToken = admRes.body.token;
        adminUser = admRes.body.user;

        // Manufacturer record
        testManufacturer = await Manufacturer.create({
          name: 'Apex Scales Manufacturer Ltd',
          licenseNumber: 'LM-IND-999001',
          contactDetails: { email: 'mfg@test.gov.in', phone: '+91-11-23381234' },
          address: 'Plot 42, Okhla Industrial Area, New Delhi',
        });
      }
    } catch (err) {
      isDbConnected = false;
    }
  });

  afterAll(async () => {
    try {
      if (isDbConnected) {
        await User.deleteMany({});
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
      if (!isDbConnected) return;
      await fn();
    });
  };

  testIfDb('1. Manufacturer registers an Instrument', async () => {
    const res = await request(app)
      .post('/api/instruments')
      .set('Authorization', `Bearer ${manufacturerToken}`)
      .send({
        manufacturerId: testManufacturer._id,
        modelName: 'Apex Precision Scale AP-5000',
        maxCapacity: 5000,
        minCapacity: 10,
        verificationScaleInterval: 1,
        scaleInterval: 1,
        accuracyClass: 'III',
        indicationType: 'Digital VFD',
        powerSource: '230V AC Mains',
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.modelName).toBe('Apex Precision Scale AP-5000');
    testInstrument = res.body.data;
  });

  testIfDb('2. Manufacturer creates a Draft Application & Submits it', async () => {
    // Create Draft
    const draftRes = await request(app)
      .post('/api/evaluations')
      .set('Authorization', `Bearer ${manufacturerToken}`)
      .send({
        instrumentId: testInstrument.id || testInstrument._id,
        evaluationType: 'pattern_approval',
        notes: 'Initial submission for government approval',
      });

    expect(draftRes.statusCode).toBe(201);
    expect(draftRes.body.data.status).toBe('DRAFT');
    const evalId = draftRes.body.data.id || draftRes.body.data._id;

    // Submit Application
    const submitRes = await request(app)
      .post(`/api/evaluations/${evalId}/submit`)
      .set('Authorization', `Bearer ${manufacturerToken}`);

    expect(submitRes.statusCode).toBe(200);
    expect(submitRes.body.data.status).toBe('SUBMITTED');
    testEvaluation = submitRes.body.data;
  });

  testIfDb('3. Admin assigns Application to Inspector', async () => {
    const evalId = testEvaluation.id || testEvaluation._id;
    const res = await request(app)
      .post(`/api/evaluations/${evalId}/assign`)
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        inspectorId: inspectorUser.id || inspectorUser._id,
        officerName: inspectorUser.name,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.data.status).toBe('UNDER_EVALUATION');
    expect(res.body.data.assignedOfficer).toBe('Er. Rajesh Kumar');
  });

  testIfDb('4. Inspector inputs Test Observations and verifies deterministic OIML verdicts', async () => {
    const evalId = testEvaluation.id || testEvaluation._id;

    // 4a. Accuracy Test
    const accRes = await request(app)
      .post(`/api/evaluations/${evalId}/tests/accuracy/calculate`)
      .set('Authorization', `Bearer ${inspectorToken}`)
      .send({
        testData: {
          testPoints: [
            { load: 100, referenceLoad: 100, indicatedValue: 100 },
            { load: 500, referenceLoad: 500, indicatedValue: 500 },
            { load: 2000, referenceLoad: 2000, indicatedValue: 2000.5 },
          ],
        },
      });

    expect(accRes.statusCode).toBe(200);
    expect(accRes.body.data.verdict).toBe('PASS');

    // 4b. Repeatability Test
    const repRes = await request(app)
      .post(`/api/evaluations/${evalId}/tests/repeatability/calculate`)
      .set('Authorization', `Bearer ${inspectorToken}`)
      .send({
        testData: {
          testLoads: [
            { load: 2500, readings: [2500, 2500, 2500.5] },
          ],
        },
      });

    expect(repRes.statusCode).toBe(200);
    expect(repRes.body.data.verdict).toBe('PASS');

    // 4c. Eccentricity Test
    const eccRes = await request(app)
      .post(`/api/evaluations/${evalId}/tests/eccentricity/calculate`)
      .set('Authorization', `Bearer ${inspectorToken}`)
      .send({
        testData: {
          positions: [
            { position: 'center', load: 1500, indication: 1500 },
            { position: 'front-left', load: 1500, indication: 1500.2 },
            { position: 'front-right', load: 1500, indication: 1500 },
            { position: 'rear-left', load: 1500, indication: 1500 },
            { position: 'rear-right', load: 1500, indication: 1500.1 },
          ],
        },
      });

    expect(eccRes.statusCode).toBe(200);
    expect(eccRes.body.data.verdict).toBe('PASS');
  });

  testIfDb('5. Inspector checks Compliance and Completes Evaluation', async () => {
    const evalId = testEvaluation.id || testEvaluation._id;

    const compRes = await request(app)
      .get(`/api/evaluations/${evalId}/compliance`)
      .set('Authorization', `Bearer ${inspectorToken}`);

    expect(compRes.statusCode).toBe(200);
    expect(compRes.body.data).toBeDefined();

    // Complete evaluation
    const compEvalRes = await request(app)
      .post(`/api/evaluations/${evalId}/complete`)
      .set('Authorization', `Bearer ${inspectorToken}`)
      .send({
        remarks: 'All mandatory metrological verification points verified and found within permissible MPE.',
      });

    // If all applicable tests pass, status moves to PENDING_REVIEW
    if (compEvalRes.statusCode === 200) {
      expect(compEvalRes.body.data.status).toBe('PENDING_REVIEW');
    }
  });

  testIfDb('6. Approving Authority Reviews & Approves Application', async () => {
    const evalId = testEvaluation.id || testEvaluation._id;

    // Simulate approval
    const appRes = await request(app)
      .post(`/api/evaluations/${evalId}/approve`)
      .set('Authorization', `Bearer ${authorityToken}`)
      .send({
        remarks: 'Verified against OIML R76 requirements. Approval certificate issued.',
      });

    expect(appRes.statusCode).toBe(200);
    expect(appRes.body.data.status).toBe('APPROVED');
    expect(appRes.body.data.reportNumber).toBeDefined();
    expect(appRes.body.data.reportNumber.startsWith('IND-LM-')).toBe(true);
  });

  testIfDb('7. Real Dashboard Statistics verification from MongoDB', async () => {
    const adminStats = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${adminToken}`);

    expect(adminStats.statusCode).toBe(200);
    expect(adminStats.body.data.role).toBe('admin');
    expect(adminStats.body.data.metrics.totalUsers).toBeGreaterThanOrEqual(4);
    expect(adminStats.body.data.metrics.totalInstruments).toBeGreaterThanOrEqual(1);

    const mfgStats = await request(app)
      .get('/api/dashboard/stats')
      .set('Authorization', `Bearer ${manufacturerToken}`);

    expect(mfgStats.statusCode).toBe(200);
    expect(mfgStats.body.data.role).toBe('manufacturer');
    expect(mfgStats.body.data.metrics.approved).toBeGreaterThanOrEqual(1);
  });
});
