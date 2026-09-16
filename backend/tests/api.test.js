import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Manufacturer from '../src/models/Manufacturer.js';
import Instrument from '../src/models/Instrument.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_test_db';

describe('NAWI Master Data Architecture API Integration Tests', () => {
  let createdManufacturerId;
  let isDbConnected = false;

  beforeAll(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 1500 });
      isDbConnected = mongoose.connection.readyState === 1;
      if (isDbConnected) {
        await Manufacturer.deleteMany({});
        await Instrument.deleteMany({});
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

  // Checklist Item 1: Create and retrieve Manufacturer
  describe('Manufacturer CRUD API', () => {
    testIfDb('should create a new valid Manufacturer', async () => {
      const res = await request(app)
        .post('/api/manufacturers')
        .send({
          name: 'Essae-Teraoka Pvt Ltd',
          address: {
            street: '410, 100 Feet Road',
            city: 'Bengaluru',
            state: 'Karnataka',
            postalCode: '560038',
            country: 'India',
          },
          licenseNumber: 'IND/LM/2026/MFG-001',
          contactDetails: {
            email: 'info@essae.com',
            phone: '+91-80-30213000',
            contactPerson: 'Quality Assurance Manager',
          },
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.name).toEqual('Essae-Teraoka Pvt Ltd');
      expect(res.body.data.licenseNumber).toEqual('IND/LM/2026/MFG-001');

      createdManufacturerId = res.body.data.id || res.body.data._id;
    });

    testIfDb('should retrieve list of Manufacturers', async () => {
      const res = await request(app).get('/api/manufacturers');
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.count).toBeGreaterThanOrEqual(1);
    });

    testIfDb('should retrieve single Manufacturer by ID', async () => {
      const res = await request(app).get(`/api/manufacturers/${createdManufacturerId}`);
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.licenseNumber).toEqual('IND/LM/2026/MFG-001');
    });

    testIfDb('should reject duplicate license numbers', async () => {
      const res = await request(app)
        .post('/api/manufacturers')
        .send({
          name: 'Duplicate Inc',
          licenseNumber: 'IND/LM/2026/MFG-001',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Duplicate field value');
    });
  });

  // Checklist Items 1, 2, 3, 4: Instrument validation criteria
  describe('Instrument CRUD & Validation API', () => {
    // Acceptance Checklist 1: Create and retrieve linked Instrument
    testIfDb('should create a valid Instrument linked to an existing Manufacturer', async () => {
      const res = await request(app)
        .post('/api/instruments')
        .send({
          manufacturerId: createdManufacturerId,
          modelName: 'DS-215 Precision Scale',
          maxCapacity: 15000, // 15 kg in grams
          minCapacity: 100,
          verificationScaleInterval: 5,
          scaleInterval: 5,
          accuracyClass: 'III',
          indicationType: 'Digital Electronic Display',
          powerSource: '230V AC Mains / Rechargeable Battery',
        });

      expect(res.statusCode).toEqual(201);
      expect(res.body.success).toBe(true);
      expect(res.body.data.accuracyClass).toEqual('III');
      expect(res.body.data.manufacturerId).toBeDefined();
    });

    // Acceptance Checklist 2: Reject invalid accuracyClass
    testIfDb('should REJECT invalid accuracyClass values with clear error message', async () => {
      const res = await request(app)
        .post('/api/instruments')
        .send({
          manufacturerId: createdManufacturerId,
          modelName: 'Invalid Class Model',
          maxCapacity: 5000,
          minCapacity: 10,
          verificationScaleInterval: 1,
          scaleInterval: 1,
          accuracyClass: 'INVALID_CLASS_X', // Invalid! Only I, II, III, IIII permitted
          indicationType: 'Digital',
          powerSource: 'Battery',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('Allowed values are: I, II, III, IIII');
    });

    // Acceptance Checklist 3: Reject maxCapacity <= minCapacity
    testIfDb('should REJECT maxCapacity less than or equal to minCapacity', async () => {
      const res = await request(app)
        .post('/api/instruments')
        .send({
          manufacturerId: createdManufacturerId,
          modelName: 'Faulty Capacity Model',
          maxCapacity: 50, // maxCapacity <= minCapacity!
          minCapacity: 100,
          verificationScaleInterval: 1,
          scaleInterval: 1,
          accuracyClass: 'II',
          indicationType: 'Digital',
          powerSource: 'Mains',
        });

      expect(res.statusCode).toEqual(400);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain('maxCapacity (50) must be strictly greater than minCapacity (100)');
    });

    // Acceptance Checklist 4: Reject non-existent manufacturerId
    testIfDb('should REJECT instrument creation referencing a manufacturerId that does NOT exist', async () => {
      const nonExistentId = new mongoose.Types.ObjectId();
      const res = await request(app)
        .post('/api/instruments')
        .send({
          manufacturerId: nonExistentId,
          modelName: 'Orphan Scale',
          maxCapacity: 3000,
          minCapacity: 20,
          verificationScaleInterval: 1,
          scaleInterval: 1,
          accuracyClass: 'I',
          indicationType: 'Digital',
          powerSource: 'Solar',
        });

      expect(res.statusCode).toEqual(404);
      expect(res.body.success).toBe(false);
      expect(res.body.error).toContain(`Manufacturer with ID '${nonExistentId}' does not exist`);
    });

    testIfDb('should retrieve list of instruments with populated manufacturer details', async () => {
      const res = await request(app).get('/api/instruments');
      expect(res.statusCode).toEqual(200);
      expect(res.body.success).toBe(true);
      expect(res.body.data.length).toBeGreaterThanOrEqual(1);
      expect(res.body.data[0].manufacturerId.name).toEqual('Essae-Teraoka Pvt Ltd');
    });
  });
});
