import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import User from '../src/models/User.js';
import RuleConfig from '../src/models/RuleConfig.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_test_db';

describe('Member 6 Authentication & Authorization API Integration Tests', () => {
  let isDbConnected = false;
  let adminToken = '';
  let reviewerToken = '';
  let engineerToken = '';

  beforeAll(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      isDbConnected = mongoose.connection.readyState === 1;
      if (isDbConnected) {
        await User.deleteMany({});
        await RuleConfig.deleteMany({ ruleId: { $in: ['TEST_ADMIN_RULE', 'UNAUTHORIZED_RULE', 'UNAUTHORIZED_RULE_2'] } });
      }
    } catch (err) {
      isDbConnected = false;
    }
  });

  afterAll(async () => {
    try {
      if (isDbConnected) {
        await User.deleteMany({});
        await RuleConfig.deleteMany({ ruleId: { $in: ['TEST_ADMIN_RULE', 'UNAUTHORIZED_RULE', 'UNAUTHORIZED_RULE_2'] } });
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

  describe('1. Signup API', () => {
    testIfDb('should successfully register a new engineer user', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'engineer@test.local',
          password: 'Password123!',
          name: 'Er. Test Engineer',
          role: 'admin', // SECURITY TEST: Should be ignored and forced to 'engineer'
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toEqual('engineer@test.local');
      expect(res.body.user.role).toEqual('engineer'); // Security rule check
      expect(res.body.user.passwordHash).toBeUndefined(); // Never return password hash!
      expect(res.body.token).toBeDefined();

      engineerToken = res.body.token;
    });

    testIfDb('should reject duplicate email signup', async () => {
      const res = await request(app)
        .post('/api/auth/signup')
        .send({
          email: 'engineer@test.local',
          password: 'AnotherPassword123',
          name: 'Duplicate Engineer',
        });

      expect(res.statusCode).toEqual(409);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('already exists');
    });

    testIfDb('should verify password is securely hashed in database', async () => {
      const userInDb = await User.findOne({ email: 'engineer@test.local' }).select('+passwordHash');
      expect(userInDb).not.toBeNull();
      expect(userInDb.passwordHash).not.toEqual('Password123!');
      expect(userInDb.passwordHash.startsWith('$2a$') || userInDb.passwordHash.startsWith('$2b$')).toBe(true);
    });
  });

  describe('2. Login API', () => {
    testIfDb('should successfully login with valid credentials', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'engineer@test.local',
          password: 'Password123!',
        });

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.token).toBeDefined();
      expect(res.body.user.passwordHash).toBeUndefined();
    });

    testIfDb('should reject login with invalid password', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'engineer@test.local',
          password: 'WrongPassword!',
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Invalid email or password');
    });

    testIfDb('should reject login with invalid email', async () => {
      const res = await request(app)
        .post('/api/auth/login')
        .send({
          email: 'nonexistent@test.local',
          password: 'Password123!',
        });

      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('3. JWT Authentication & Profile Endpoint', () => {
    testIfDb('should accept valid JWT token and return user profile', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', `Bearer ${engineerToken}`);

      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.user.email).toEqual('engineer@test.local');
    });

    testIfDb('should reject invalid JWT token', async () => {
      const res = await request(app)
        .get('/api/auth/me')
        .set('Authorization', 'Bearer invalid_malformed_token_string');

      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });

    testIfDb('should reject unauthenticated request missing token', async () => {
      const res = await request(app).get('/api/auth/me');
      expect(res.statusCode).toEqual(401);
      expect(res.body.success).toBe(false);
    });
  });

  describe('4. Role-Based Access Control (RBAC)', () => {
    beforeAll(async () => {
      if (isDbConnected) {
        // Create Admin user & token
        const adminUser = new User({
          email: 'admin@test.local',
          passwordHash: 'AdminPass123!',
          role: 'admin',
          name: 'Admin User',
        });
        await adminUser.save();

        const adminLoginRes = await request(app)
          .post('/api/auth/login')
          .send({ email: 'admin@test.local', password: 'AdminPass123!' });
        adminToken = adminLoginRes.body.token;

        // Create Reviewer user & token
        const reviewerUser = new User({
          email: 'reviewer@test.local',
          passwordHash: 'ReviewerPass123!',
          role: 'reviewer',
          name: 'Reviewer User',
        });
        await reviewerUser.save();

        const reviewerLoginRes = await request(app)
          .post('/api/auth/login')
          .send({ email: 'reviewer@test.local', password: 'ReviewerPass123!' });
        reviewerToken = reviewerLoginRes.body.token;
      }
    });

    testIfDb('should allow ADMIN user to access admin-only rule creation endpoint', async () => {
      const res = await request(app)
        .post('/api/compliance/rules')
        .set('Authorization', `Bearer ${adminToken}`)
        .send({
          ruleId: 'TEST_ADMIN_RULE',
          oimlReference: 'OIML R 76-1:2006 Clause 3.1',
          testType: 'accuracy',
          accuracyClass: 'III',
          description: 'Admin created rule test',
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
    });

    testIfDb('should REJECT ENGINEER user from accessing admin-only rule creation', async () => {
      const res = await request(app)
        .post('/api/compliance/rules')
        .set('Authorization', `Bearer ${engineerToken}`)
        .send({
          ruleId: 'UNAUTHORIZED_RULE',
          oimlReference: 'Clause X',
          testType: 'accuracy',
        });

      expect(res.statusCode).toEqual(403);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Access denied');
    });

    testIfDb('should REJECT REVIEWER user from accessing admin-only rule creation', async () => {
      const res = await request(app)
        .post('/api/compliance/rules')
        .set('Authorization', `Bearer ${reviewerToken}`)
        .send({
          ruleId: 'UNAUTHORIZED_RULE_2',
          oimlReference: 'Clause X',
          testType: 'accuracy',
        });

      expect(res.statusCode).toEqual(403);
      expect(res.body.success).toBe(false);
    });
  });
});
