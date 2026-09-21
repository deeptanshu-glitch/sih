import mongoose from 'mongoose';
import crypto from 'crypto';
import path from 'path';
import fs from 'fs';
import Evaluation from '../models/Evaluation.js';
import { transformEvaluationToReportData } from '../services/reports/reportDataTransformer.js';
import { generatePdfReport } from '../services/reports/pdfReportGenerator.js';
import { generateDocxReport } from '../services/reports/docxReportGenerator.js';

const UPLOADS_DIR = path.resolve(process.cwd(), 'uploads', 'reports');

// Ensure uploads/reports folder exists
if (!fs.existsSync(UPLOADS_DIR)) {
  fs.mkdirSync(UPLOADS_DIR, { recursive: true });
}

/**
 * Helper to fetch fully populated evaluation
 * Supports mock local sessions (eval-local-*) for testing & offline mode
 */
async function fetchPopulatedEvaluation(evaluationId) {
  if (typeof evaluationId === 'string' && evaluationId.startsWith('eval-local-')) {
    const mockEval = {
      _id: evaluationId,
      id: evaluationId,
      evaluationType: 'initial_verification',
      status: 'PASS',
      overallVerdict: 'PASS',
      notes: 'Local offline evaluation session for OIML R-76 metrological verification.',
      createdAt: new Date().toISOString(),
      instrumentId: {
        _id: 'inst-001',
        id: 'inst-001',
        modelName: 'Essae DS-215 Precision Counter Scale',
        serialNumber: `SN-2026-${evaluationId.slice(-5).toUpperCase()}`,
        instrumentType: 'Electronic Non-Automatic Weighing Scale',
        accuracyClass: 'III',
        maxCapacity: 15000,
        minCapacity: 100,
        verificationScaleInterval: 5,
        scaleInterval: 5,
        unit: 'g',
        indicationType: 'Digital Electronic Display (7-Segment LED)',
        powerSource: '230V AC Mains / Internal Rechargeable Battery',
        manufacturerId: {
          _id: 'mfg-001',
          name: 'Essae-Teraoka Pvt Ltd',
          address: 'Plot 22, Peenya Industrial Area, Bengaluru, Karnataka, India',
          licenseNumber: 'IND/LM/2026/MFG-001',
          contactPerson: 'Er. K. R. Ramanathan',
          email: 'compliance@essae.com',
          phone: '+91 80 2839 4500',
        },
      },
      environmentalConditions: {
        labId: 'LM-LAB-CENTRAL-01',
        temperatureC: 23.2,
        humidityPct: 52,
        pressureHpa: 1012,
        supplyVoltage: 230,
        operator: 'R. Sharma (Senior Metrologist)',
        date: new Date().toISOString().split('T')[0],
      },
      labConditions: {
        labId: 'LM-LAB-CENTRAL-01',
        temperatureC: 23.2,
        humidityPct: 52,
        pressureHpa: 1012,
        supplyVoltage: 230,
        operator: 'R. Sharma (Senior Metrologist)',
        date: new Date().toISOString().split('T')[0],
      },
      tests: [
        {
          testType: 'accuracy',
          verdict: 'PASS',
          appliedMPE: 5,
          oimlReference: 'OIML R 76-1 Clause 3.5.1 & A.4.4',
          operator: 'R. Sharma',
          observations: {
            points: [
              { load: 100, indication: 100.0, deltaL: 2.5 },
              { load: 2500, indication: 2500.0, deltaL: 2.5 },
              { load: 10000, indication: 10000.0, deltaL: 2.5 },
              { load: 15000, indication: 15000.0, deltaL: 2.5 },
            ],
          },
          calculated: {
            zeroError: 0,
            points: [
              { load: 100, direction: 'increasing', indication: 100.0, deltaL: 2.5, P: 100.0, E: 0.0, Ec: 0.0, appliedMPE: 2.5, verdict: 'PASS' },
              { load: 2500, direction: 'increasing', indication: 2500.0, deltaL: 2.5, P: 2500.0, E: 0.0, Ec: 0.0, appliedMPE: 5.0, verdict: 'PASS' },
              { load: 10000, direction: 'increasing', indication: 10000.0, deltaL: 2.5, P: 10000.0, E: 0.0, Ec: 0.0, appliedMPE: 7.5, verdict: 'PASS' },
              { load: 15000, direction: 'increasing', indication: 15000.0, deltaL: 2.5, P: 15000.0, E: 0.0, Ec: 0.0, appliedMPE: 7.5, verdict: 'PASS' },
            ],
          },
        },
        {
          testType: 'repeatability',
          verdict: 'PASS',
          appliedMPE: 5,
          oimlReference: 'OIML R 76-1 Clause 3.6.1 & A.4.10',
          operator: 'R. Sharma',
          observations: { load: 7500, readings: [7500.0, 7500.0, 7500.0] },
          calculated: {
            spread: 0.0,
            allowableSpread: 5.0,
            runs: [
              { runIndex: 1, indication: 7500.0, deltaL: 2.5, P: 7500.0 },
              { runIndex: 2, indication: 7500.0, deltaL: 2.5, P: 7500.0 },
              { runIndex: 3, indication: 7500.0, deltaL: 2.5, P: 7500.0 },
            ],
          },
        },
        {
          testType: 'eccentricity',
          verdict: 'PASS',
          appliedMPE: 5,
          oimlReference: 'OIML R 76-1 Clause 3.6.2 & A.4.7',
          operator: 'R. Sharma',
          observations: { load: 5000 },
          calculated: {
            maxEccentricityError: 0.0,
            points: [
              { position: 'Center (Position 1)', load: 5000, indication: 5000.0, deltaL: 2.5, P: 5000.0, error: 0.0, appliedMPE: 5.0, verdict: 'PASS' },
              { position: 'Corner 1 (Top-Left)', load: 5000, indication: 5000.0, deltaL: 2.5, P: 5000.0, error: 0.0, appliedMPE: 5.0, verdict: 'PASS' },
              { position: 'Corner 2 (Top-Right)', load: 5000, indication: 5000.0, deltaL: 2.5, P: 5000.0, error: 0.0, appliedMPE: 5.0, verdict: 'PASS' },
              { position: 'Corner 3 (Bottom-Right)', load: 5000, indication: 5000.0, deltaL: 2.5, P: 5000.0, error: 0.0, appliedMPE: 5.0, verdict: 'PASS' },
              { position: 'Corner 4 (Bottom-Left)', load: 5000, indication: 5000.0, deltaL: 2.5, P: 5000.0, error: 0.0, appliedMPE: 5.0, verdict: 'PASS' },
            ],
          },
        },
      ],
      attachments: [
        {
          _id: 'att-mock-1',
          fileUrl: '',
          type: 'nameplate',
          caption: 'Model Inscription Plate & Markings',
          uploadedBy: 'R. Sharma',
          uploadedAt: new Date(),
        },
      ],
      reportFiles: {
        pdfUrl: null,
        docxUrl: null,
        reportNumber: null,
        generatedAt: null,
      },
      signedBy: {
        name: null,
        designation: null,
        department: null,
        signedAt: null,
        signatureHash: null,
        status: 'UNSIGNED',
      },
      async save() {
        return this;
      },
      toObject() {
        return { ...this };
      },
    };
    return mockEval;
  }

  if (!mongoose.Types.ObjectId.isValid(evaluationId)) {
    throw new Error(`Invalid evaluation ID: ${evaluationId}`);
  }

  const evaluation = await Evaluation.findById(evaluationId).populate({
    path: 'instrumentId',
    populate: { path: 'manufacturerId' },
  });

  if (!evaluation) {
    throw new Error(`Evaluation with ID '${evaluationId}' not found`);
  }

  return evaluation;
}

/**
 * POST /api/evaluations/:id/generate-report
 * Generates both formal PDF and editable Word (.docx) reports.
 * Updates evaluation.reportFiles in database.
 */
export async function generateReport(req, res, next) {
  try {
    const { id } = req.params;
    const evaluation = await fetchPopulatedEvaluation(id);

    // Transform into standard unified payload
    const reportData = transformEvaluationToReportData(evaluation);

    const safeReportId = reportData.reportNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
    const pdfFilename = `${safeReportId}.pdf`;
    const docxFilename = `${safeReportId}.docx`;

    const pdfPath = path.join(UPLOADS_DIR, pdfFilename);
    const docxPath = path.join(UPLOADS_DIR, docxFilename);

    // Generate both files simultaneously with zero-drift data
    await Promise.all([
      generatePdfReport(reportData, pdfPath),
      generateDocxReport(reportData, docxPath),
    ]);

    const reportFiles = {
      pdfUrl: `/reports/${pdfFilename}`,
      docxUrl: `/reports/${docxFilename}`,
      reportNumber: reportData.reportNumber,
      generatedAt: new Date(),
    };

    evaluation.reportFiles = reportFiles;
    evaluation.reportNumber = reportData.reportNumber;
    if (evaluation.status === 'DRAFT') {
      evaluation.status = 'IN_PROGRESS';
    }
    await evaluation.save();

    return res.status(200).json({
      success: true,
      message: 'OIML R-76 Test Report (PDF & DOCX) generated successfully',
      data: {
        reportNumber: reportData.reportNumber,
        certificateId: reportData.certificateId,
        reportFiles: evaluation.reportFiles,
        summary: reportData.summary,
        signedBy: evaluation.signedBy,
        generatedAt: evaluation.reportFiles.generatedAt,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/evaluations/:id/report/pdf
 * Streams or downloads the official PDF report
 */
export async function downloadPdfReport(req, res, next) {
  try {
    const { id } = req.params;
    const { download, role } = req.query;
    const evaluation = await fetchPopulatedEvaluation(id);

    const requesterRole = req.user?.role || role;
    const isApplicant = requesterRole === 'applicant' || requesterRole === 'manufacturer';
    const isSigned = evaluation.signedBy?.status === 'SIGNED';
    const isApproved = evaluation.status === 'APPROVED' || evaluation.status === 'PASS';

    // Applicant or public access requires completion of evaluation and digital sign-off by Authority
    if (isApplicant && !isSigned && !isApproved) {
      return res.status(403).json({
        success: false,
        error: 'Statutory Test Report / Certificate is not accessible until the evaluation is completed by the engineer and digitally signed by the Approving Authority.',
      });
    }

    const reportData = transformEvaluationToReportData(evaluation);

    const safeReportId = reportData.reportNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
    const pdfFilename = `${safeReportId}.pdf`;
    const pdfPath = path.join(UPLOADS_DIR, pdfFilename);

    let pdfBuffer;
    if (fs.existsSync(pdfPath)) {
      pdfBuffer = fs.readFileSync(pdfPath);
    } else {
      pdfBuffer = await generatePdfReport(reportData, pdfPath);
      evaluation.reportFiles = {
        ...evaluation.reportFiles,
        pdfUrl: `/reports/${pdfFilename}`,
        reportNumber: reportData.reportNumber,
        generatedAt: new Date(),
      };
      await evaluation.save();
    }

    const disposition = download === 'true' ? 'attachment' : 'inline';
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `${disposition}; filename="${pdfFilename}"`);
    res.setHeader('Content-Length', pdfBuffer.length);
    return res.send(pdfBuffer);
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/evaluations/:id/report/docx
 * Streams or downloads the editable MS Word (.docx) report
 */
export async function downloadDocxReport(req, res, next) {
  try {
    const { id } = req.params;
    const { role } = req.query;
    const evaluation = await fetchPopulatedEvaluation(id);

    const requesterRole = req.user?.role || role;
    const isApplicant = requesterRole === 'applicant' || requesterRole === 'manufacturer';
    const isSigned = evaluation.signedBy?.status === 'SIGNED';
    const isApproved = evaluation.status === 'APPROVED' || evaluation.status === 'PASS';

    // Applicant or public access requires completion of evaluation and digital sign-off by Authority
    if (isApplicant && !isSigned && !isApproved) {
      return res.status(403).json({
        success: false,
        error: 'Statutory Test Report / Certificate is not accessible until the evaluation is completed by the engineer and digitally signed by the Approving Authority.',
      });
    }

    const reportData = transformEvaluationToReportData(evaluation);

    const safeReportId = reportData.reportNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
    const docxFilename = `${safeReportId}.docx`;
    const docxPath = path.join(UPLOADS_DIR, docxFilename);

    let docxBuffer;
    if (fs.existsSync(docxPath)) {
      docxBuffer = fs.readFileSync(docxPath);
    } else {
      docxBuffer = await generateDocxReport(reportData, docxPath);
      evaluation.reportFiles = {
        ...evaluation.reportFiles,
        docxUrl: `/reports/${docxFilename}`,
        reportNumber: reportData.reportNumber,
        generatedAt: new Date(),
      };
      await evaluation.save();
    }

    res.setHeader('Content-Type', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
    res.setHeader('Content-Disposition', `attachment; filename="${docxFilename}"`);
    res.setHeader('Content-Length', docxBuffer.length);
    return res.send(docxBuffer);
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/evaluations/:id/sign-report
 * Applies digital signature & seal, then regenerates signed reports
 */
export async function signReport(req, res, next) {
  try {
    const { id } = req.params;
    const { name, designation, department = 'Legal Metrology Lab / DoCA', notes } = req.body;

    if (!name || !designation) {
      return res.status(400).json({
        success: false,
        error: 'Signatory name and designation are required for formal report sign-off',
      });
    }

    const evaluation = await fetchPopulatedEvaluation(id);

    // Generate cryptographic verification signature hash
    const signaturePayload = `${evaluation._id}-${name}-${designation}-${Date.now()}`;
    const signatureHash = 'SHA256-' + crypto.createHash('sha256').update(signaturePayload).digest('hex').substring(0, 16).toUpperCase();

    evaluation.signedBy = {
      name,
      designation,
      department,
      signedAt: new Date(),
      signatureHash,
      status: 'SIGNED',
    };

    if (notes) {
      evaluation.notes = evaluation.notes ? `${evaluation.notes}\n${notes}` : notes;
    }

    // Regenerate report files with signature included
    const reportData = transformEvaluationToReportData(evaluation);
    const safeReportId = reportData.reportNumber.replace(/[^a-zA-Z0-9-_]/g, '_');
    const pdfFilename = `${safeReportId}.pdf`;
    const docxFilename = `${safeReportId}.docx`;
    const pdfPath = path.join(UPLOADS_DIR, pdfFilename);
    const docxPath = path.join(UPLOADS_DIR, docxFilename);

    await Promise.all([
      generatePdfReport(reportData, pdfPath),
      generateDocxReport(reportData, docxPath),
    ]);

    evaluation.reportFiles = {
      pdfUrl: `/reports/${pdfFilename}`,
      docxUrl: `/reports/${docxFilename}`,
      reportNumber: reportData.reportNumber,
      generatedAt: new Date(),
    };

    await evaluation.save();

    return res.status(200).json({
      success: true,
      message: 'Report successfully signed and re-generated with cryptographic seal',
      data: {
        signedBy: evaluation.signedBy,
        reportFiles: evaluation.reportFiles,
      },
    });
  } catch (err) {
    next(err);
  }
}

/**
 * POST /api/evaluations/:id/attachments
 * Adds photographic evidence or markings attachment
 */
export async function addAttachment(req, res, next) {
  try {
    const { id } = req.params;
    const { fileUrl, type = 'photo', caption, uploadedBy = 'Testing Metrologist' } = req.body;

    if (!fileUrl) {
      return res.status(400).json({
        success: false,
        error: 'fileUrl is required for attachment',
      });
    }

    const evaluation = await fetchPopulatedEvaluation(id);

    evaluation.attachments.push({
      fileUrl,
      type,
      caption: caption || '',
      uploadedBy,
      uploadedAt: new Date(),
    });

    await evaluation.save();

    return res.status(201).json({
      success: true,
      message: 'Attachment successfully linked to evaluation record',
      data: evaluation.attachments,
    });
  } catch (err) {
    next(err);
  }
}

/**
 * GET /api/evaluations/:id/report/data
 * Returns the normalized report payload for frontend interactive live certificate viewer
 */
export async function getReportData(req, res, next) {
  try {
    const { id } = req.params;
    const evaluation = await fetchPopulatedEvaluation(id);
    const reportData = transformEvaluationToReportData(evaluation);

    return res.status(200).json({
      success: true,
      data: reportData,
    });
  } catch (err) {
    next(err);
  }
}
