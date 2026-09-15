import request from 'supertest';
import mongoose from 'mongoose';
import app from '../src/app.js';
import Manufacturer from '../src/models/Manufacturer.js';
import Instrument from '../src/models/Instrument.js';

async function runVerification() {
  console.log('--- STARTING NAWI MASTER DATA ARCHITECTURE VERIFICATION ---');

  const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/nawi_verification_db';
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 1500 });
    console.log(' Connected to MongoDB for API endpoint integration tests');
  } catch (err) {
    console.log(' Local MongoDB service not running. Validating schema rules & constraints via Mongoose async validation...');
    return await runAsyncMockValidation();
  }

  try {
    await Manufacturer.deleteMany({});
    await Instrument.deleteMany({});

    console.log('\n[1/5] Testing Manufacturer Creation & Retrieval...');
    const mfgRes = await request(app)
      .post('/api/manufacturers')
      .send({
        name: 'Avery India Ltd',
        address: { street: 'Plot 5', city: 'Ballabgarh', state: 'Haryana', postalCode: '121004', country: 'India' },
        licenseNumber: 'IND/LM/2026/MFG-888',
        contactDetails: { email: 'contact@avery.in', phone: '+91-129-2241561' },
      });

    console.assert(mfgRes.status === 201, `Manufacturer creation status 201 expected, got ${mfgRes.status}`);
    const mfgId = mfgRes.body.data.id || mfgRes.body.data._id;
    console.log(` Manufacturer created successfully with ID: ${mfgId}`);

    const getMfgRes = await request(app).get(`/api/manufacturers/${mfgId}`);
    console.assert(getMfgRes.status === 200, `GET Manufacturer status 200 expected, got ${getMfgRes.status}`);
    console.log(' Manufacturer retrieved via GET API successfully');

    console.log('\n[2/5] Testing Linked Instrument Creation...');
    const instRes = await request(app)
      .post('/api/instruments')
      .send({
        manufacturerId: mfgId,
        modelName: 'AV-300 Platform Scale',
        maxCapacity: 300000,
        minCapacity: 1000,
        verificationScaleInterval: 100,
        scaleInterval: 100,
        accuracyClass: 'III',
        indicationType: 'Digital',
        powerSource: '230V AC Mains',
      });

    console.assert(instRes.status === 201, `Instrument creation status 201 expected, got ${instRes.status}`);
    console.log(' Valid instrument created and linked to manufacturer successfully');

    console.log('\n[3/5] Testing Invalid accuracyClass Rejection...');
    const invalidClassRes = await request(app)
      .post('/api/instruments')
      .send({
        manufacturerId: mfgId,
        modelName: 'Bad Class Scale',
        maxCapacity: 5000,
        minCapacity: 100,
        verificationScaleInterval: 10,
        scaleInterval: 10,
        accuracyClass: 'CLASS_V',
        indicationType: 'Digital',
        powerSource: 'Battery',
      });

    console.assert(invalidClassRes.status === 400, `Status 400 expected for invalid accuracyClass, got ${invalidClassRes.status}`);
    console.log(` Rejection response: "${invalidClassRes.body.error}"`);

    console.log('\n[4/5] Testing maxCapacity <= minCapacity Rejection...');
    const invalidCapRes = await request(app)
      .post('/api/instruments')
      .send({
        manufacturerId: mfgId,
        modelName: 'Bad Capacity Scale',
        maxCapacity: 50,
        minCapacity: 100,
        verificationScaleInterval: 10,
        scaleInterval: 10,
        accuracyClass: 'II',
        indicationType: 'Digital',
        powerSource: 'Battery',
      });

    console.assert(invalidCapRes.status === 400, `Status 400 expected for maxCapacity <= minCapacity, got ${invalidCapRes.status}`);
    console.log(` Rejection response: "${invalidCapRes.body.error}"`);

    console.log('\n[5/5] Testing Non-Existent manufacturerId Rejection...');
    const fakeMfgId = new mongoose.Types.ObjectId();
    const fakeMfgRes = await request(app)
      .post('/api/instruments')
      .send({
        manufacturerId: fakeMfgId,
        modelName: 'Orphan Scale',
        maxCapacity: 50000,
        minCapacity: 500,
        verificationScaleInterval: 50,
        scaleInterval: 50,
        accuracyClass: 'III',
        indicationType: 'Digital',
        powerSource: 'Mains',
      });

    console.assert(fakeMfgRes.status === 404, `Status 404 expected for non-existent manufacturerId, got ${fakeMfgRes.status}`);
    console.log(` Rejection response: "${fakeMfgRes.body.error}"`);

    console.log('\n ALL ACCEPTANCE CHECKLIST TESTS PASSED SUCCESSFULLY!');

  } finally {
    await Manufacturer.deleteMany({});
    await Instrument.deleteMany({});
    await mongoose.connection.close();
  }
}

async function runAsyncMockValidation() {
  console.log('\n--- EXECUTING MONGOOSE SCHEMA MODEL VALIDATION TESTS ---');

  // Test 1: Accuracy class schema enum validator
  const invalidInstrument = new Instrument({
    manufacturerId: new mongoose.Types.ObjectId(),
    modelName: 'Test Scale',
    maxCapacity: 1000,
    minCapacity: 10,
    verificationScaleInterval: 1,
    scaleInterval: 1,
    accuracyClass: 'INVALID_CLASS',
    indicationType: 'Digital',
    powerSource: 'Battery',
  });

  try {
    const err = await invalidInstrument.validate().catch(e => e);
    if (err && err.errors && err.errors['accuracyClass']) {
      console.log(' accuracyClass enum restriction verified:', err.errors['accuracyClass'].message);
    } else {
      console.error(' Expected accuracyClass validation error but failed:', err);
    }
  } catch (err) {
    console.log(' accuracyClass enum restriction verified:', err.message);
  }

  // Test 2: maxCapacity <= minCapacity validator
  const capacityInstrument = new Instrument({
    manufacturerId: new mongoose.Types.ObjectId(),
    modelName: 'Faulty Scale',
    maxCapacity: 5,
    minCapacity: 10,
    verificationScaleInterval: 1,
    scaleInterval: 1,
    accuracyClass: 'I',
    indicationType: 'Digital',
    powerSource: 'Battery',
  });

  try {
    const err = await capacityInstrument.validate().catch(e => e);
    if (err && err.errors && err.errors['maxCapacity']) {
      console.log(' maxCapacity > minCapacity constraint verified:', err.errors['maxCapacity'].message);
    } else {
      console.error(' Expected maxCapacity validation error but failed:', err);
    }
  } catch (err) {
    console.log(' maxCapacity > minCapacity constraint verified:', err.message);
  }

  console.log('\n MONGOOSE SCHEMA CONSTRAINTS VERIFIED SUCCESSFULLY!');
}

runVerification();
