import mongoose from 'mongoose';
import Evaluation from '../models/Evaluation.js';
import Instrument from '../models/Instrument.js';
import User from '../models/User.js';
import { calculateEvaluationVerdict } from '../services/compliance/evaluationVerdictEngine.js';
import { logAudit } from '../utils/auditLogger.js';
import { sendNotification } from '../utils/notifier.js';

// POST /api/evaluations (Create Application / Evaluation Draft)
export async function createEvaluation(req, res, next) {
  try {
    // 1. Aggressively sanitize applicationId from incoming payload
    if (!req.body.applicationId || req.body.applicationId === 'null' || req.body.applicationId === 'undefined') {
      delete req.body.applicationId;
    }
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    req.body.applicationId = req.body.applicationId || `IND-LM-${year}-${randomSuffix}`;
    req.body.applicationNumber = req.body.applicationNumber || req.body.applicationId;

    const {
      instrumentId,
      evaluationType = 'pattern_approval',
      environmentalConditions,
      labConditions,
      notes,
      applicationId,
      applicationNumber,
    } = req.body;

    if (!instrumentId) {
      return res.status(400).json({
        success: false,
        error: 'instrumentId is required to start an evaluation session',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(instrumentId)) {
      return res.status(400).json({
        success: false,
        error: `Invalid instrumentId: ${instrumentId}`,
      });
    }

    const instrument = await Instrument.findById(instrumentId);
    if (!instrument) {
      return res.status(404).json({
        success: false,
        error: `Instrument with ID '${instrumentId}' not found`,
      });
    }

    const envData = environmentalConditions || {
      temperature: labConditions?.temperatureC || labConditions?.temperature || 23,
      relativeHumidity: labConditions?.humidityPct || labConditions?.relativeHumidity || 55,
      atmosphericPressure: labConditions?.pressureHpa || labConditions?.atmosphericPressure || 1013,
    };

    const finalAppId = applicationId || `IND-LM-${year}-${randomSuffix}`;
    const finalAppNumber = applicationNumber || finalAppId;

    const evaluation = new Evaluation({
      applicationId: finalAppId,
      applicationNumber: finalAppNumber,
      instrumentId,
      createdBy: req.user?.id || req.user?.userId || null,
      applicantName: req.user?.name || req.user?.organization || 'Applicant',
      applicantEmail: req.user?.email || '',
      evaluationType,
      status: 'DRAFT',
      overallVerdict: null,
      environmentalConditions: envData,
      notes,
      tests: [],
      auditTrail: [
        {
          action: 'APPLICATION_CREATED',
          performedBy: req.user?.name || req.user?.email || 'User',
          role: req.user?.role || 'manufacturer',
          details: `Application draft initiated (${finalAppId})`,
        },
      ],
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'APPLICATION_CREATED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { applicationNumber: evaluation.applicationNumber, instrumentId },
      req,
    });

    const populated = await Evaluation.findById(evaluation._id).populate({
      path: 'instrumentId',
      populate: { path: 'manufacturerId' },
    });

    return res.status(201).json({
      success: true,
      message: 'Evaluation / Application draft created successfully',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/evaluations (List with RBAC, Advanced Search, Filters & Pagination)
export async function getEvaluations(req, res, next) {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const {
      status,
      instrumentId,
      evaluationType,
      search,
      applicationNumber,
      applicationId,
      manufacturer,
      manufacturerName,
      model,
      modelName,
      accuracyClass,
      dateFrom,
      dateTo,
      startDate,
      endDate,
      myAssigned,
      unassigned,
      availablePool,
    } = req.query;

    const filter = {};

    // RBAC filtering
    if (req.user && req.user.role === 'manufacturer') {
      filter.$or = [
        { createdBy: req.user.id || req.user.userId },
        { applicantEmail: req.user.email },
      ];
    } else if (req.user && (req.user.role === 'inspector' || req.user.role === 'engineer')) {
      if (unassigned === 'true' || availablePool === 'true') {
        filter.$and = [
          { $or: [{ assignedInspectorId: null }, { assignedInspectorId: { $exists: false } }] },
          { $or: [{ assignedTo: null }, { assignedTo: { $exists: false } }] },
        ];
      } else if (myAssigned === 'true') {
        const uId = req.user.id || req.user.userId;
        filter.$or = [
          { assignedInspectorId: uId },
          { assignedTo: uId },
        ];
      }
    } else if (unassigned === 'true' || availablePool === 'true') {
      filter.$and = [
        { $or: [{ assignedInspectorId: null }, { assignedInspectorId: { $exists: false } }] },
        { $or: [{ assignedTo: null }, { assignedTo: { $exists: false } }] },
      ];
    }

    if (status && status !== 'all') {
      if (status === 'PENDING_REVIEW' || status === 'UNDER_REVIEW') {
        filter.status = { $in: ['PENDING_REVIEW', 'UNDER_REVIEW'] };
      } else if (status === 'UNDER_EVALUATION' || status === 'TESTING' || status === 'IN_PROGRESS') {
        filter.status = { $in: ['UNDER_EVALUATION', 'TESTING', 'IN_PROGRESS'] };
      } else {
        filter.status = status;
      }
    }

    if (evaluationType) filter.evaluationType = evaluationType;
    if (instrumentId && mongoose.Types.ObjectId.isValid(instrumentId)) {
      filter.instrumentId = instrumentId;
    }

    const appNo = applicationNumber || applicationId;
    if (appNo && appNo.trim()) {
      filter.applicationNumber = { $regex: appNo.trim(), $options: 'i' };
    }

    // Date range filter
    const fromDate = dateFrom || startDate;
    const toDate = dateTo || endDate;
    if (fromDate || toDate) {
      filter.createdAt = {};
      if (fromDate) filter.createdAt.$gte = new Date(fromDate);
      if (toDate) {
        const dEnd = new Date(toDate);
        dEnd.setHours(23, 59, 59, 999);
        filter.createdAt.$lte = dEnd;
      }
    }

    // Instrument-based filtering (model, manufacturer, accuracyClass)
    const instFilters = {};
    const mfgName = manufacturer || manufacturerName;
    const mdlName = model || modelName;

    if (accuracyClass && accuracyClass !== 'ALL' && accuracyClass !== 'all') {
      instFilters.accuracyClass = accuracyClass;
    }
    if (mdlName && mdlName.trim()) {
      instFilters.modelName = { $regex: mdlName.trim(), $options: 'i' };
    }

    if (Object.keys(instFilters).length > 0 || (mfgName && mfgName.trim())) {
      let instQuery = { ...instFilters };
      if (mfgName && mfgName.trim()) {
        const matchingMfg = await mongoose.model('Manufacturer').find({
          name: { $regex: mfgName.trim(), $options: 'i' },
        }).select('_id');
        const mfgIds = matchingMfg.map(m => m._id);
        instQuery.$or = [
          { manufacturerId: { $in: mfgIds } },
          { manufacturerName: { $regex: mfgName.trim(), $options: 'i' } },
        ];
      }

      const matchingInstruments = await Instrument.find(instQuery).select('_id');
      const instrumentIds = matchingInstruments.map(i => i._id);
      
      if (filter.instrumentId) {
        filter.instrumentId = { $in: instrumentIds.filter(id => id.toString() === filter.instrumentId.toString()) };
      } else {
        filter.instrumentId = { $in: instrumentIds };
      }
    }

    // General search keyword
    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      const searchOr = [
        { applicationNumber: searchRegex },
        { applicantName: searchRegex },
        { applicantEmail: searchRegex },
        { reportNumber: searchRegex },
      ];

      if (filter.$or) {
        filter.$and = filter.$and || [];
        filter.$and.push({ $or: filter.$or }, { $or: searchOr });
        delete filter.$or;
      } else {
        filter.$or = searchOr;
      }
    }

    const [evaluations, total] = await Promise.all([
      Evaluation.find(filter)
        .populate({
          path: 'instrumentId',
          populate: { path: 'manufacturerId' },
        })
        .populate('assignedInspectorId', 'name email designation organization')
        .populate('createdBy', 'name email organization')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Evaluation.countDocuments(filter),
    ]);

    return res.status(200).json({
      success: true,
      count: evaluations.length,
      data: evaluations,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/evaluations/:id (Get Single Application / Evaluation)
export async function getEvaluationById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    const evaluation = await Evaluation.findById(id)
      .populate({
        path: 'instrumentId',
        populate: { path: 'manufacturerId' },
      })
      .populate('assignedInspectorId', 'name email designation organization')
      .populate('createdBy', 'name email organization');

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    // IDOR Protection for Manufacturer
    if (req.user && req.user.role === 'manufacturer') {
      const isCreator = evaluation.createdBy && (evaluation.createdBy._id ? evaluation.createdBy._id.toString() : evaluation.createdBy.toString()) === req.user.id;
      const isEmailMatch = evaluation.applicantEmail === req.user.email;
      if (!isCreator && !isEmailMatch) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You can only view your own applications.',
        });
      }
    }

    return res.status(200).json({
      success: true,
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/submit (Submit Draft for Evaluation)
export async function submitApplication(req, res, next) {
  try {
    const { id } = req.params;
    const evaluation = await Evaluation.findById(id);

    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }

    if (!['DRAFT', 'CORRECTION_REQUIRED'].includes(evaluation.status)) {
      return res.status(400).json({
        success: false,
        error: `Cannot submit application in status '${evaluation.status}'`,
      });
    }

    evaluation.status = 'SUBMITTED';
    evaluation.auditTrail.push({
      action: 'APPLICATION_SUBMITTED',
      performedBy: req.user?.name || req.user?.email || 'Manufacturer',
      role: req.user?.role || 'manufacturer',
      details: 'Application submitted for government evaluation',
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'APPLICATION_SUBMITTED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { applicationNumber: evaluation.applicationNumber },
      req,
    });

    // Notify Admins
    const adminUsers = await User.find({ role: 'admin' });
    for (const admin of adminUsers) {
      await sendNotification({
        recipient: admin._id,
        recipientRole: 'admin',
        type: 'APPLICATION_SUBMITTED',
        title: 'New Application Submitted',
        message: `Application ${evaluation.applicationNumber} has been submitted by ${evaluation.applicantName}.`,
        entityType: 'Evaluation',
        entityId: evaluation._id.toString(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Application submitted successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/assign (Admin assigns inspector)
export async function assignInspector(req, res, next) {
  try {
    const { id } = req.params;
    const { inspectorId, officerName } = req.body;

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Application not found' });
    }

    let inspector = null;
    if (inspectorId && mongoose.Types.ObjectId.isValid(inspectorId)) {
      inspector = await User.findById(inspectorId);
    }

    evaluation.assignedInspectorId = inspector ? inspector._id : (mongoose.Types.ObjectId.isValid(inspectorId) ? inspectorId : null);
    evaluation.assignedOfficer = officerName || inspector?.name || 'Er. Assigned Metrologist';
    evaluation.status = 'UNDER_EVALUATION';

    evaluation.auditTrail.push({
      action: 'EVALUATION_ASSIGNED',
      performedBy: req.user?.name || req.user?.email || 'Admin',
      role: req.user?.role || 'admin',
      details: `Assigned to inspector: ${evaluation.assignedOfficer}`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'EVALUATION_ASSIGNED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { assignedOfficer: evaluation.assignedOfficer, inspectorId },
      req,
    });

    // Notify Inspector
    if (inspector) {
      await sendNotification({
        recipient: inspector._id,
        recipientRole: 'inspector',
        type: 'EVALUATION_ASSIGNED',
        title: 'New Evaluation Assignment',
        message: `You have been assigned to evaluate NAWI application ${evaluation.applicationNumber}.`,
        entityType: 'Evaluation',
        entityId: evaluation._id.toString(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Inspector assigned successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// POST / PUT / PATCH /api/evaluations/:id/claim or /api/applications/:id/claim (Testing Engineer claims an unassigned application from the Available Pool)
export async function claimEvaluation(req, res, next) {
  try {
    const id = req.params.id || req.params.evaluationId || req.body?.id || req.body?.evaluationId || req.body?.applicationId || req.query?.id;

    if (!id) {
      return res.status(400).json({
        success: false,
        error: 'Evaluation ID is required',
      });
    }

    let evaluation = null;
    if (mongoose.Types.ObjectId.isValid(id)) {
      evaluation = await Evaluation.findById(id);
    }
    if (!evaluation) {
      evaluation = await Evaluation.findOne({
        $or: [
          { applicationNumber: id },
          { reportNumber: id },
        ],
      });
    }

    if (!evaluation) {
      return res.status(404).json({ success: false, error: `Application / Evaluation '${id}' not found` });
    }

    const currentUserId = req.user?.id || req.user?.userId;
    const existingAssignee = evaluation.assignedInspectorId || evaluation.assignedTo;
    if (existingAssignee && existingAssignee.toString() !== currentUserId?.toString()) {
      return res.status(400).json({
        success: false,
        error: `Application is already claimed/assigned to another inspector (${evaluation.assignedOfficer || 'Another Inspector'}).`,
      });
    }

    evaluation.assignedInspectorId = currentUserId;
    evaluation.assignedTo = currentUserId;
    evaluation.assignedOfficer = req.user?.name || 'Testing Engineer';
    if (evaluation.status === 'SUBMITTED' || evaluation.status === 'DRAFT' || evaluation.status === 'Claimed') {
      evaluation.status = 'UNDER_EVALUATION';
    }

    evaluation.auditTrail.push({
      action: 'EVALUATION_CLAIMED',
      performedBy: req.user?.name || req.user?.email || 'Testing Engineer',
      role: req.user?.role || 'engineer',
      details: `Claimed by testing engineer: ${evaluation.assignedOfficer}`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'EVALUATION_CLAIMED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { assignedOfficer: evaluation.assignedOfficer, inspectorId: currentUserId, assignedTo: currentUserId },
      req,
    });

    const populated = await Evaluation.findById(evaluation._id)
      .populate({
        path: 'instrumentId',
        populate: { path: 'manufacturerId' },
      })
      .populate('assignedInspectorId', 'name email designation organization')
      .populate('createdBy', 'name email organization');

    return res.status(200).json({
      success: true,
      message: 'Evaluation successfully claimed and added to your active testing workbench',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/evaluations/:id/compliance (Get Real OIML Compliance Breakdown & canComplete)
export async function getComplianceStatus(req, res, next) {
  try {
    const { id } = req.params;
    const evaluation = await Evaluation.findById(id).populate('instrumentId');

    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Evaluation not found' });
    }

    const compliance = calculateEvaluationVerdict({
      instrument: evaluation.instrumentId,
      tests: evaluation.tests || [],
      evaluationType: evaluation.evaluationType || 'typeApproval',
    });

    const canComplete = compliance.missingCount === 0 && compliance.incompleteCount === 0;

    return res.status(200).json({
      success: true,
      data: {
        ...compliance,
        canComplete,
        evaluationStatus: evaluation.status,
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST/PUT /api/evaluations/:id/complete (Inspector completes testing and submits for authority review)
export async function completeEvaluation(req, res, next) {
  try {
    const { id } = req.params;
    const { remarks, tests, reportData } = req.body;

    const evaluation = await Evaluation.findById(id).populate('instrumentId');
    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Evaluation not found' });
    }

    // If tests were sent in payload, merge/sync into evaluation
    if (Array.isArray(tests) && tests.length > 0) {
      tests.forEach((t) => {
        const existingIdx = evaluation.tests.findIndex((et) => et.testType === t.testType);
        if (existingIdx >= 0) {
          evaluation.tests[existingIdx] = { ...evaluation.tests[existingIdx].toObject(), ...t };
        } else {
          evaluation.tests.push(t);
        }
      });
    }

    // Verify compliance
    const compliance = calculateEvaluationVerdict({
      instrument: evaluation.instrumentId,
      tests: evaluation.tests || [],
      evaluationType: evaluation.evaluationType || 'typeApproval',
    });

    if (compliance.missingCount > 0 || compliance.incompleteCount > 0) {
      return res.status(400).json({
        success: false,
        error: `Cannot complete evaluation: ${compliance.missingCount} required tests missing and ${compliance.incompleteCount} incomplete.`,
        data: compliance,
        canComplete: false,
      });
    }

    evaluation.overallVerdict = compliance.overallVerdict;
    evaluation.status = 'PENDING_REVIEW';
    evaluation.evaluatorRemarks = remarks || evaluation.evaluatorRemarks || 'All mandatory OIML R76 test routines completed.';
    if (reportData && typeof reportData === 'object') {
      evaluation.reportNumber = reportData.reportNumber || evaluation.reportNumber;
    }
    evaluation.auditTrail.push({
      action: 'EVALUATION_COMPLETED',
      performedBy: req.user?.name || req.user?.email || 'Inspector',
      role: req.user?.role || 'inspector',
      details: `Evaluation completed with overall verdict: ${compliance.overallVerdict}`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'EVALUATION_COMPLETED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { overallVerdict: compliance.overallVerdict },
      req,
    });

    // Notify Approving Authorities
    const authorities = await User.find({ role: { $in: ['approving_authority', 'reviewer'] } });
    for (const auth of authorities) {
      await sendNotification({
        recipient: auth._id,
        recipientRole: 'approving_authority',
        type: 'EVALUATION_COMPLETED',
        title: 'Evaluation Ready for Review',
        message: `Application ${evaluation.applicationNumber} has completed testing (Verdict: ${compliance.overallVerdict}) and awaits review.`,
        entityType: 'Evaluation',
        entityId: evaluation._id.toString(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Evaluation completed and submitted for Authority review',
      data: evaluation,
      compliance,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/approve (Approving Authority approves application)
export async function approveApplication(req, res, next) {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    const evaluation = await Evaluation.findById(id).populate('instrumentId');
    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Evaluation not found' });
    }

    if (evaluation.overallVerdict === 'FAIL') {
      return res.status(400).json({
        success: false,
        error: 'Cannot approve an application with FAIL overall verdict',
      });
    }

    const year = new Date().getFullYear();
    const rand = Math.floor(1000 + Math.random() * 9000);
    const reportNum = `IND-LM-${year}-${rand}`;

    evaluation.status = 'APPROVED';
    evaluation.reviewDecision = 'APPROVED';
    evaluation.reviewedBy = req.user?.name || req.user?.email || 'Approving Authority';
    evaluation.reviewedAt = new Date();
    evaluation.reviewerRemarks = remarks || 'Model complies with OIML R76 standards. Pattern approval granted.';
    evaluation.reportNumber = reportNum;
    evaluation.reportFiles = evaluation.reportFiles || {};
    evaluation.reportFiles.reportNumber = reportNum;

    evaluation.auditTrail.push({
      action: 'APPLICATION_APPROVED',
      performedBy: evaluation.reviewedBy,
      role: req.user?.role || 'approving_authority',
      details: `Application approved. Certificate ${reportNum} issued.`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'APPLICATION_APPROVED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { reportNumber: reportNum },
      req,
    });

    // Notify Manufacturer
    if (evaluation.createdBy) {
      await sendNotification({
        recipient: evaluation.createdBy,
        recipientRole: 'manufacturer',
        type: 'APPLICATION_APPROVED',
        title: 'Application APPROVED',
        message: `Congratulations! Your NAWI application ${evaluation.applicationNumber} has been APPROVED under Certificate ${reportNum}.`,
        entityType: 'Evaluation',
        entityId: evaluation._id.toString(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Application approved and certificate issued successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/reject (Approving Authority rejects application)
export async function rejectApplication(req, res, next) {
  try {
    const { id } = req.params;
    const { remarks } = req.body;

    if (!remarks || !remarks.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Remarks are mandatory when rejecting an application',
      });
    }

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Evaluation not found' });
    }

    evaluation.status = 'REJECTED';
    evaluation.reviewDecision = 'REJECTED';
    evaluation.reviewedBy = req.user?.name || req.user?.email || 'Approving Authority';
    evaluation.reviewedAt = new Date();
    evaluation.reviewerRemarks = remarks.trim();

    evaluation.auditTrail.push({
      action: 'APPLICATION_REJECTED',
      performedBy: evaluation.reviewedBy,
      role: req.user?.role || 'approving_authority',
      details: `Application rejected. Reason: ${remarks.trim()}`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'APPLICATION_REJECTED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { remarks: remarks.trim() },
      req,
    });

    if (evaluation.createdBy) {
      await sendNotification({
        recipient: evaluation.createdBy,
        recipientRole: 'manufacturer',
        type: 'APPLICATION_REJECTED',
        title: 'Application REJECTED',
        message: `Your NAWI application ${evaluation.applicationNumber} was REJECTED. Reason: ${remarks.trim()}`,
        entityType: 'Evaluation',
        entityId: evaluation._id.toString(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Application rejected successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/request-correction (Request Correction from Manufacturer)
export async function requestCorrection(req, res, next) {
  try {
    const { id } = req.params;
    const { notes, remarks } = req.body;
    const noteText = notes || remarks;

    if (!noteText || !noteText.trim()) {
      return res.status(400).json({
        success: false,
        error: 'Correction notes/remarks are mandatory when requesting corrections',
      });
    }

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Evaluation not found' });
    }

    evaluation.status = 'CORRECTION_REQUIRED';
    evaluation.reviewDecision = 'CORRECTION_REQUIRED';
    evaluation.correctionNotes = noteText.trim();
    evaluation.reviewedBy = req.user?.name || req.user?.email || 'Approving Authority';
    evaluation.reviewedAt = new Date();

    evaluation.auditTrail.push({
      action: 'CORRECTION_REQUESTED',
      performedBy: evaluation.reviewedBy,
      role: req.user?.role || 'approving_authority',
      details: `Correction requested: ${noteText.trim()}`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'CORRECTION_REQUESTED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { correctionNotes: noteText.trim() },
      req,
    });

    if (evaluation.createdBy) {
      await sendNotification({
        recipient: evaluation.createdBy,
        recipientRole: 'manufacturer',
        type: 'CORRECTION_REQUESTED',
        title: 'Correction Required for Application',
        message: `Correction requested on ${evaluation.applicationNumber}: ${noteText.trim()}`,
        entityType: 'Evaluation',
        entityId: evaluation._id.toString(),
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Correction requested successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/correction-response (Manufacturer responds to correction)
export async function submitCorrectionResponse(req, res, next) {
  try {
    const { id } = req.params;
    const { response, remarks } = req.body;
    const respText = response || remarks;

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) {
      return res.status(404).json({ success: false, error: 'Evaluation not found' });
    }

    evaluation.correctionResponse = respText || 'Corrections addressed by applicant';
    evaluation.status = 'SUBMITTED';

    evaluation.auditTrail.push({
      action: 'CORRECTION_SUBMITTED',
      performedBy: req.user?.name || req.user?.email || 'Manufacturer',
      role: req.user?.role || 'manufacturer',
      details: `Correction response: ${respText}`,
    });

    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'CORRECTION_SUBMITTED',
      entity: 'Evaluation',
      entityId: evaluation._id,
      details: { correctionResponse: respText },
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Correction response submitted successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/evaluations/:id (General Update)
export async function updateEvaluation(req, res, next) {
  try {
    const { id } = req.params;
    const updates = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    delete updates.tests;

    const evaluation = await Evaluation.findByIdAndUpdate(
      id,
      { $set: updates },
      { new: true, runValidators: true }
    ).populate({
      path: 'instrumentId',
      populate: { path: 'manufacturerId' },
    });

    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Evaluation updated successfully',
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// DELETE /api/evaluations/:id (Admin delete)
export async function deleteEvaluation(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    const evaluation = await Evaluation.findByIdAndDelete(id);
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    await logAudit({
      user: req.user,
      action: 'APPLICATION_DELETED',
      entity: 'Evaluation',
      entityId: id,
      req,
    });

    return res.status(200).json({
      success: true,
      message: 'Evaluation deleted successfully',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
}

// Document Vault Controllers

// GET /api/evaluations/:id/documents
export async function getVaultDocuments(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    const evaluation = await Evaluation.findById(id).select('documents applicationNumber');
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    return res.status(200).json({
      success: true,
      count: evaluation.documents ? evaluation.documents.length : 0,
      data: evaluation.documents || [],
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:id/documents
export async function addVaultDocument(req, res, next) {
  try {
    const { id } = req.params;
    const { documentType, notes, fileUrl: providedUrl, fileName: providedName, fileSize: providedSize } = req.body;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    let fileUrl = providedUrl;
    let fileName = providedName || 'document.pdf';
    let fileSize = providedSize || 0;

    if (req.file) {
      const stored = await import('../services/attachmentStorageService.js').then(m => m.default.storeFile(req.file));
      fileUrl = stored.fileUrl;
      fileName = req.file.originalname;
      fileSize = stored.size;
    }

    if (!fileUrl) {
      fileUrl = `/api/attachments/sample_${Date.now()}.pdf`;
    }

    // Determine version
    const existingDocsOfType = (evaluation.documents || []).filter(
      d => d.documentType?.toLowerCase() === (documentType || 'Technical Manual').toLowerCase()
    );

    let nextVersion = '1.0';
    if (existingDocsOfType.length > 0) {
      const highestVer = existingDocsOfType.reduce((max, d) => {
        const v = parseFloat(d.version) || 1.0;
        return v > max ? v : max;
      }, 1.0);
      nextVersion = (highestVer + 0.1).toFixed(1);

      // Optionally mark previous version as SUPERSEDED
      existingDocsOfType.forEach(d => {
        if (d.lifecycleStatus === 'VERIFIED' || d.lifecycleStatus === 'SUBMITTED') {
          d.lifecycleStatus = 'SUPERSEDED';
        }
      });
    }

    const newDoc = {
      documentType: documentType || 'Technical Specification',
      version: nextVersion,
      uploaderId: req.user?.id || req.user?.userId || null,
      uploaderName: req.user?.name || req.user?.organization || 'Authorized Officer',
      uploadDate: new Date(),
      fileName: fileName,
      fileUrl: fileUrl,
      fileSize: fileSize,
      lifecycleStatus: 'VERIFIED',
      notes: notes || '',
    };

    evaluation.documents.push(newDoc);
    await evaluation.save();

    await logAudit({
      user: req.user,
      action: 'VAULT_DOCUMENT_ADDED',
      entity: 'Evaluation',
      entityId: id,
      details: `Added ${newDoc.documentType} v${newDoc.version}`,
      req,
    });

    return res.status(201).json({
      success: true,
      message: 'Document added to vault successfully',
      data: evaluation.documents[evaluation.documents.length - 1],
    });
  } catch (err) {
    next(err);
  }
}

// PATCH /api/evaluations/:id/documents/:docId/status
export async function updateVaultDocumentStatus(req, res, next) {
  try {
    const { id, docId } = req.params;
    const { lifecycleStatus } = req.body;

    const allowedStatuses = ['DRAFT', 'SUBMITTED', 'VERIFIED', 'SUPERSEDED', 'ARCHIVED'];
    if (!allowedStatuses.includes(lifecycleStatus)) {
      return res.status(400).json({
        success: false,
        error: `Invalid lifecycleStatus. Allowed: ${allowedStatuses.join(', ')}`,
      });
    }

    const evaluation = await Evaluation.findById(id);
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    const doc = evaluation.documents.id(docId);
    if (!doc) {
      return res.status(404).json({
        success: false,
        error: `Document with ID '${docId}' not found in vault`,
      });
    }

    doc.lifecycleStatus = lifecycleStatus;
    await evaluation.save();

    return res.status(200).json({
      success: true,
      message: 'Document lifecycle status updated successfully',
      data: doc,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/evaluations/:id/audit-logs (Get full audit history for an evaluation)
export async function getEvaluationAuditLogs(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    const evaluation = await Evaluation.findById(id).select('auditTrail applicationNumber status createdAt');
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${id}' not found`,
      });
    }

    const AuditLog = (await import('../models/AuditLog.js')).default;
    const dbLogs = await AuditLog.find({
      $or: [
        { evaluationId: id },
        { entityId: id },
      ],
    })
      .sort({ timestamp: -1 })
      .lean();

    // Format logs into unified timeline
    const formattedLogs = (dbLogs && dbLogs.length > 0)
      ? dbLogs.map(l => ({
          id: l._id ? l._id.toString() : l.id,
          action: l.action,
          actionType: l.actionType || 'status_change',
          performedBy: l.userName || l.userEmail || 'Authorized Officer',
          role: l.userRole || 'SYSTEM',
          userId: l.userId,
          timestamp: l.timestamp || l.createdAt,
          previousStatus: l.previousStatus,
          newStatus: l.newStatus,
          remarks: l.remarks || l.details?.remarks || l.details?.notes || (typeof l.details === 'string' ? l.details : ''),
          details: l.details,
          status: l.status || 'SUCCESS',
        }))
      : (evaluation.auditTrail || []).map((t, idx) => ({
          id: `trail-${idx}`,
          action: t.action,
          actionType: t.action.toLowerCase().includes('submit') ? 'submission' : t.action.toLowerCase().includes('assign') ? 'assignment' : t.action.toLowerCase().includes('approve') ? 'approval' : 'status_change',
          performedBy: t.performedBy || 'System Officer',
          role: t.role || 'USER',
          timestamp: t.timestamp,
          remarks: t.details || '',
          details: t.details,
          status: 'SUCCESS',
        })).reverse();

    return res.status(200).json({
      success: true,
      count: formattedLogs.length,
      data: formattedLogs,
    });
  } catch (err) {
    next(err);
  }
}


