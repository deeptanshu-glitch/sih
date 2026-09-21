import User from '../models/User.js';
import Instrument from '../models/Instrument.js';
import Evaluation from '../models/Evaluation.js';

export async function seedInitialData() {
  try {
    const userCount = await User.countDocuments();
    if (userCount === 0) {
      console.log('Seeding initial canonical users into MongoDB...');

      const adminUser = await User.create({
        name: 'Shri Rajesh Kumar',
        email: 'admin@doca.gov.in',
        passwordHash: 'Admin@123456',
        role: 'admin',
        organization: 'Directorate of Legal Metrology, GoI',
        designation: 'Director of Legal Metrology',
        phone: '+91 11 2338 4000',
        isActive: true,
      });

      const mfrUser = await User.create({
        name: 'Apex Weighing Systems Ltd',
        email: 'manufacturer@scales.com',
        passwordHash: 'Mfr@123456',
        role: 'manufacturer',
        organization: 'Apex Weighing Instruments Pvt Ltd',
        designation: 'Authorized Compliance Officer',
        phone: '+91 80 4123 9000',
        isActive: true,
      });

      const inspectorUser = await User.create({
        name: 'Er. Amitav Sen',
        email: 'inspector@legalmetrology.gov.in',
        passwordHash: 'Insp@123456',
        role: 'inspector',
        organization: 'Regional Reference Standards Laboratory (RRSL)',
        designation: 'Senior Testing Inspector',
        phone: '+91 33 2412 8888',
        isActive: true,
      });

      const reviewerUser = await User.create({
        name: 'Dr. Meenakshi Sundaram',
        email: 'reviewer@doca.gov.in',
        passwordHash: 'Reviewer@123456',
        role: 'approving_authority',
        organization: 'Statutory Model Approval Review Board',
        designation: 'Joint Secretary & Approving Authority',
        phone: '+91 11 2338 9999',
        isActive: true,
      });

      console.log('Canonical users created successfully.');

      // Seed initial Instrument
      const inst = await Instrument.create({
        modelName: 'Apex Precision Table-top Scale APX-15K',
        instrumentType: 'Electronic Non-Automatic Weighing Instrument',
        accuracyClass: 'III',
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        scaleInterval: 5,
        unit: 'g',
        indicationType: 'Digital VFD Display',
        powerSource: '230V AC Mains / Internal Battery',
        installationType: 'Benchtop / Fixed',
        tare: 'Subtractive Tare Device',
        zeroSetting: 'Semi-automatic Zero-Setting',
        serialNumber: 'APX-2026-0089',
        manufacturerId: mfrUser._id,
        createdBy: mfrUser._id,
      });

      // Seed initial Evaluation Application
      await Evaluation.create({
        applicationNumber: 'IND/DOCA/2026/00142',
        instrumentId: inst._id,
        applicantId: mfrUser._id,
        applicantName: 'Apex Weighing Systems Ltd',
        assignedInspectorId: inspectorUser._id,
        assignedOfficer: 'Er. Amitav Sen',
        evaluationType: 'pattern_approval',
        status: 'UNDER_EVALUATION',
        tests: [
          {
            testType: 'accuracy',
            testedBy: 'Er. Amitav Sen',
            testedAt: new Date(),
            verdict: 'PASS',
            mpeLimit: 5,
            observations: [
              { load: 0, indication: 0, error: 0, mpe: 2.5, pass: true },
              { load: 2500, indication: 2500, error: 0, mpe: 2.5, pass: true },
              { load: 5000, indication: 5001, error: 1, mpe: 5, pass: true },
              { load: 10000, indication: 10002, error: 2, mpe: 7.5, pass: true },
              { load: 15000, indication: 15003, error: 3, mpe: 7.5, pass: true },
            ],
            summary: 'Accuracy test conforms with OIML R76 MPE boundaries.',
          },
        ],
      });

      console.log('Initial sample instrument and evaluation application seeded.');
    }
  } catch (err) {
    console.warn('Initial data seeding error:', err.message);
  }
}
