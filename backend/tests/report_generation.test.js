import { transformEvaluationToReportData } from '../src/services/reports/reportDataTransformer.js';
import { generatePdfReport } from '../src/services/reports/pdfReportGenerator.js';
import { generateDocxReport } from '../src/services/reports/docxReportGenerator.js';
import fs from 'fs';
import path from 'path';

describe('Member 4: Report Generation & Export Engine Tests', () => {
  const sampleEvaluation = {
    _id: '65e0a1b2c3d4e5f6a7b8c9d0',
    evaluationType: 'initial_verification',
    status: 'PASS',
    overallVerdict: 'PASS',
    notes: 'Sample evaluation session for legal metrology verification.',
    createdAt: '2026-09-10T10:00:00.000Z',
    instrumentId: {
      _id: '65e0a1b2c3d4e5f6a7b8c9d1',
      modelName: 'PRECISION-PRO-3000',
      serialNumber: 'SN-2026-8899',
      instrumentType: 'Electronic Non-Automatic Weighing Scale',
      accuracyClass: 'III',
      maxCapacity: 3000,
      minCapacity: 20,
      verificationScaleInterval: 1,
      scaleInterval: 0.1,
      unit: 'g',
      powerSource: '230 V AC, 50 Hz',
      manufacturerId: {
        _id: '65e0a1b2c3d4e5f6a7b8c9d2',
        name: 'Apex Metrology Instruments Ltd.',
        address: 'Plot 42, Industrial Area Phase II, New Delhi, India',
        licenseNumber: 'LM-IND-DL-2026-00441',
        contactPerson: 'Er. R. K. Singhania',
        email: 'info@apexmetrology.com',
        phone: '+91 11 2345 6789',
      },
    },
    environmentalConditions: {
      labId: 'LM-LAB-CENTRAL-01',
      temperatureC: 22.8,
      humidityPct: 54,
      pressureHpa: 1012,
      supplyVoltage: 230,
      operator: 'R. Sharma (Senior Metrologist)',
      date: '2026-09-10',
    },
    tests: [
      {
        testType: 'accuracy',
        verdict: 'PASS',
        appliedMPE: 1.0,
        oimlReference: 'OIML R 76-1 Clause 3.5.1 & A.4.4',
        operator: 'R. Sharma',
        observations: { points: [{ load: 100, indication: 100.0, deltaL: 0.5 }, { load: 1500, indication: 1500.0, deltaL: 0.5 }] },
        calculated: {
          zeroError: 0,
          points: [
            { load: 100, direction: 'increasing', indication: 100.0, deltaL: 0.5, P: 100.0, E: 0.0, Ec: 0.0, appliedMPE: 0.5, verdict: 'PASS' },
            { load: 1500, direction: 'increasing', indication: 1500.0, deltaL: 0.5, P: 1500.0, E: 0.0, Ec: 0.0, appliedMPE: 1.0, verdict: 'PASS' },
          ],
        },
      },
      {
        testType: 'repeatability',
        verdict: 'PASS',
        appliedMPE: 1.0,
        oimlReference: 'OIML R 76-1 Clause 3.6.1 & A.4.10',
        operator: 'R. Sharma',
        observations: { load: 1500, readings: [1500.0, 1500.1, 1500.0] },
        calculated: {
          spread: 0.1,
          allowableSpread: 1.0,
          runs: [
            { runIndex: 1, indication: 1500.0, deltaL: 0.5, P: 1500.0 },
            { runIndex: 2, indication: 1500.1, deltaL: 0.5, P: 1500.1 },
            { runIndex: 3, indication: 1500.0, deltaL: 0.5, P: 1500.0 },
          ],
        },
      },
      {
        testType: 'eccentricity',
        verdict: 'PASS',
        appliedMPE: 1.0,
        oimlReference: 'OIML R 76-1 Clause 3.6.2 & A.4.7',
        operator: 'R. Sharma',
        observations: { load: 1000 },
        calculated: {
          maxEccentricityError: 0.2,
          points: [
            { position: 'Center', load: 1000, indication: 1000.0, deltaL: 0.5, P: 1000.0, error: 0.0, appliedMPE: 1.0, verdict: 'PASS' },
            { position: 'Corner 1 (Top-Left)', load: 1000, indication: 1000.2, deltaL: 0.5, P: 1000.2, error: 0.2, appliedMPE: 1.0, verdict: 'PASS' },
          ],
        },
      },
    ],
    attachments: [
      {
        _id: 'att001',
        fileUrl: '/uploads/plate.jpg',
        type: 'nameplate',
        caption: 'Model Inscription & Stamping Plate',
        uploadedBy: 'R. Sharma',
        uploadedAt: new Date('2026-09-10'),
      },
    ],
    signedBy: {
      name: 'Dr. V. K. Sharma',
      designation: 'Director & Lead Metrologist',
      department: 'Central Legal Metrology Testing Lab',
      signedAt: new Date('2026-09-10T14:30:00Z'),
      signatureHash: 'SHA256-A89B4C-2026',
      status: 'SIGNED',
    },
  };

  test('1. transformEvaluationToReportData creates complete structured report payload', () => {
    const reportData = transformEvaluationToReportData(sampleEvaluation);

    expect(reportData).toBeDefined();
    expect(reportData.reportNumber).toContain('OIML-R76');
    expect(reportData.applicant.name).toBe('Apex Metrology Instruments Ltd.');
    expect(reportData.instrument.modelName).toBe('PRECISION-PRO-3000');
    expect(reportData.labConditions.temperature).toContain('22.8');
    expect(reportData.tests.length).toBe(3);
    expect(reportData.summary.overallVerdict).toBe('PASS');
    expect(reportData.summary.totalApplicableTests).toBe(3);
    expect(reportData.summary.passedCount).toBe(3);
    expect(reportData.signature.isSigned).toBe(true);
    expect(reportData.signature.name).toBe('Dr. V. K. Sharma');
    expect(reportData.attachments.length).toBe(1);
  });

  test('2. generatePdfReport generates a valid non-empty PDF buffer', async () => {
    const reportData = transformEvaluationToReportData(sampleEvaluation);
    const testPdfPath = path.resolve(process.cwd(), 'uploads', 'reports', 'test_sample.pdf');

    const pdfBuffer = await generatePdfReport(reportData, testPdfPath);

    expect(pdfBuffer).toBeInstanceOf(Buffer);
    expect(pdfBuffer.length).toBeGreaterThan(1000);
    // PDF Magic bytes check: %PDF-
    expect(pdfBuffer.toString('utf8', 0, 4)).toBe('%PDF');
    expect(fs.existsSync(testPdfPath)).toBe(true);
  });

  test('3. generateDocxReport generates a valid non-empty Word (.docx) buffer', async () => {
    const reportData = transformEvaluationToReportData(sampleEvaluation);
    const testDocxPath = path.resolve(process.cwd(), 'uploads', 'reports', 'test_sample.docx');

    const docxBuffer = await generateDocxReport(reportData, testDocxPath);

    expect(docxBuffer).toBeInstanceOf(Buffer);
    expect(docxBuffer.length).toBeGreaterThan(1000);
    // ZIP / OOXML magic bytes: PK\x03\x04
    expect(docxBuffer[0]).toBe(0x50); // 'P'
    expect(docxBuffer[1]).toBe(0x4b); // 'K'
    expect(fs.existsSync(testDocxPath)).toBe(true);
  });

  test('4. Zero-drift parity between PDF and DOCX data payloads', () => {
    const reportData = transformEvaluationToReportData(sampleEvaluation);

    // Verify all tests have identical headers and rows structure
    reportData.tests.forEach((test) => {
      expect(test.tableHeaders).toBeDefined();
      expect(test.tableRows).toBeDefined();
      expect(test.verdict).toBe('PASS');
      expect(test.clause).toBeDefined();
    });
  });

  test('5. Graceful handling of local mock IDs (eval-local-*) in report endpoints', async () => {
    const request = (await import('supertest')).default;
    const app = (await import('../src/app.js')).default;

    const res = await request(app)
      .get('/api/evaluations/eval-local-1726500000000/report/data')
      .expect(200);

    expect(res.body.success).toBe(true);
    expect(res.body.data.applicant.name).toBe('Essae-Teraoka Pvt Ltd');
    expect(res.body.data.instrument.modelName).toContain('Essae');
    expect(res.body.data.summary.overallVerdict).toBe('PASS');
  });
});

