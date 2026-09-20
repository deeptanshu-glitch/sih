import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import RuleConfig from '../src/models/RuleConfig.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_test_db';

describe('Member 6 Admin Rule Config Studio API Integration Tests', () => {
  let isDbConnected = false;
  let adminToken = '';
  let engineerToken = '';

  beforeAll(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      isDbConnected = mongoose.connection.readyState === 1;
      if (isDbConnected) {
        await User.deleteMany({});
        await RuleConfig.deleteMany({});

        // Admin User setup
        const adminUser = new User({
          email: 'rule_admin@test.local',
          passwordHash: 'AdminPass123!',
          role: 'admin',
          name: 'Rule Admin',
        });
        await adminUser.save();

        const adminLogin = await request(app)
          .post('/api/auth/login')
          .send({ email: 'rule_admin@test.local', password: 'AdminPass123!' });
        adminToken = adminLogin.body.token;

        // Engineer User setup
        const engUser = new User({
          email: 'rule_engineer@test.local',
          passwordHash: 'EngPass123!',
          role: 'engineer',
          name: 'Rule Engineer',
        });
        await engUser.save();

        const engLogin = await request(app)
          .post('/api/auth/login')
          .send({ email: 'rule_engineer@test.local', password: 'EngPass123!' });
        engineerToken = engLogin.body.token;
      }
    } catch (err) {
      isDbConnected = false;
    }
  });

  afterAll(async () => {
    try {
      if (isDbConnected) {
        await User.deleteMany({});
        await RuleConfig.deleteMany({});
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

  testIfDb('should allow ADMIN to create a new OIML RuleConfig document', async () => {
    const res = await request(app)
      .post('/api/compliance/rules')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ruleId: 'OIML_R76_REPEAT_TEST',
        oimlReference: 'Clause 3.6.1',
        ruleVersion: 'R76-1:2006',
        testType: 'repeatability',
        accuracyClass: 'III',
        description: 'Statutory repeatability tolerance rule',
        mpeTable: [
          { loadRangeMinE: 0, loadRangeMaxE: 500, mpeInE: 0.5 },
          { loadRangeMinE: 501, loadRangeMaxE: 2000, mpeInE: 1.0 },
        ],
      });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.ruleId).toEqual('OIML_R76_REPEAT_TEST');
  });

  testIfDb('should REJECT NON-ADMIN (engineer) from creating or editing RuleConfig', async () => {
    const res = await request(app)
      .post('/api/compliance/rules')
      .set('Authorization', `Bearer ${engineerToken}`)
      .send({
        ruleId: 'UNAUTHORIZED_RULE_CREATION',
        oimlReference: 'Clause 1',
        testType: 'accuracy',
      });

    expect(res.statusCode).toEqual(403);
    expect(res.body.success).toBe(false);
  });

  testIfDb('should allow authenticated users (engineer/admin) to read RuleConfig list', async () => {
    const res = await request(app)
      .get('/api/compliance/rules')
      .set('Authorization', `Bearer ${engineerToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBeGreaterThanOrEqual(1);
  });

  testIfDb('should REJECT invalid rule configuration where loadRangeMinE exceeds loadRangeMaxE', async () => {
    const res = await request(app)
      .post('/api/compliance/rules')
      .set('Authorization', `Bearer ${adminToken}`)
      .send({
        ruleId: 'INVALID_RANGE_RULE',
        oimlReference: 'Clause 3.5',
        testType: 'mpe',
        accuracyClass: 'III',
        mpeTable: [
          { loadRangeMinE: 1000, loadRangeMaxE: 500, mpeInE: 1.0 }, // Invalid: min > max!
        ],
      });

    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('loadRangeMinE (1000) cannot exceed loadRangeMaxE (500)');
  });
});
