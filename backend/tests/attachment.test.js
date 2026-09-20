import request from 'supertest';
import mongoose from 'mongoose';
import path from 'path';
import fs from 'fs';
import app from '../src/app.js';
import User from '../src/models/User.js';
import Attachment from '../src/models/Attachment.js';

const TEST_DB_URI = process.env.TEST_MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_test_db';

describe('Member 6 Attachment System API Integration Tests', () => {
  let isDbConnected = false;
  let userToken = '';
  let uploadedAttachmentId = '';
  const evalId = new mongoose.Types.ObjectId().toString();

  beforeAll(async () => {
    try {
      await mongoose.connect(TEST_DB_URI, { serverSelectionTimeoutMS: 2000 });
      isDbConnected = mongoose.connection.readyState === 1;
      if (isDbConnected) {
        await User.deleteMany({});
        await Attachment.deleteMany({});

        // Create test user and obtain token
        const res = await request(app)
          .post('/api/auth/signup')
          .send({
            email: 'attachment_test@test.local',
            password: 'Password123!',
            name: 'Attachment Tester',
          });
        userToken = res.body.token;
      }
    } catch (err) {
      isDbConnected = false;
    }
  });

  afterAll(async () => {
    try {
      if (isDbConnected) {
        await User.deleteMany({});
        await Attachment.deleteMany({});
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

  testIfDb('should successfully upload a valid image attachment linked to an evaluation', async () => {
    const fakeImageBuffer = Buffer.from('fake image binary content');

    const res = await request(app)
      .post(`/api/evaluations/${evalId}/attachments`)
      .set('Authorization', `Bearer ${userToken}`)
      .field('type', 'photo')
      .field('caption', 'Front display photo')
      .attach('file', fakeImageBuffer, { filename: 'test_photo.jpg', contentType: 'image/jpeg' });

    expect(res.statusCode).toEqual(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.originalName).toEqual('test_photo.jpg');
    expect(res.body.data.mimeType).toEqual('image/jpeg');
    expect(res.body.data.type).toEqual('photo');

    uploadedAttachmentId = res.body.data.id || res.body.data._id;
  });

  testIfDb('should retrieve list of attachments for the evaluation', async () => {
    const res = await request(app)
      .get(`/api/evaluations/${evalId}/attachments`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.body.success).toBe(true);
    expect(res.body.count).toBeGreaterThanOrEqual(1);
    expect(res.body.data[0].originalName).toEqual('test_photo.jpg');
  });

  testIfDb('should download / stream uploaded attachment file safely', async () => {
    const res = await request(app)
      .get(`/api/attachments/${uploadedAttachmentId}`)
      .set('Authorization', `Bearer ${userToken}`);

    expect(res.statusCode).toEqual(200);
    expect(res.headers['content-type']).toEqual('image/jpeg');
  });

  testIfDb('should REJECT upload with unsupported file type (e.g. .exe file)', async () => {
    const fakeExeBuffer = Buffer.from('binary file content');

    const res = await request(app)
      .post(`/api/evaluations/${evalId}/attachments`)
      .set('Authorization', `Bearer ${userToken}`)
      .field('type', 'document')
      .attach('file', fakeExeBuffer, { filename: 'malicious.exe', contentType: 'application/x-msdownload' });

    expect(res.statusCode).toEqual(400);
    expect(res.body.success).toBe(false);
    expect(res.body.error).toContain('Unsupported file type');
  });

  testIfDb('should REJECT unauthenticated upload request', async () => {
    const fakeBuffer = Buffer.from('fake content');

    const res = await request(app)
      .post(`/api/evaluations/${evalId}/attachments`)
      .attach('file', fakeBuffer, { filename: 'unauth.jpg', contentType: 'image/jpeg' });

    expect(res.statusCode).toEqual(401);
  });
});
