import mongoose from 'mongoose';
import Instrument from '../models/Instrument.js';
import Evaluation from '../models/Evaluation.js';
import RuleConfig from '../models/RuleConfig.js';
import { calculateMPE } from '../services/compliance/mpeEngine.js';
import { classifyInstrument } from '../services/compliance/classificationEngine.js';
import { determineApplicableTests } from '../services/compliance/applicabilityEngine.js';
import { calculateTestCompliance } from '../services/compliance/calculationEngine.js';
import { calculateEvaluationVerdict } from '../services/compliance/evaluationVerdictEngine.js';
import { getAllRules, getRule, DEFAULT_OIML_RULES } from '../services/compliance/ruleConfig.js';
import { logAudit } from '../utils/auditLogger.js';

/**
 * Calculation Controller
 * Interfaces with Member 3 (Test Forms), Member 4 (Reporting), and Member 6 (Rule Admin).
 */

// POST /api/evaluations/:evaluationId/tests/:testType/calculate
export async function calculateTestForEvaluation(req, res, next) {
  try {
    const { evaluationId, testType } = req.params;
    const observations = req.body.observations || req.body.testData;
    const { operator, persist = true } = req.body;

    if (!observations) {
      return res.status(400).json({
        success: false,
        error: 'observations or testData object is required in request body',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(evaluationId)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${evaluationId}`,
      });
    }

    const evaluation = await Evaluation.findById(evaluationId).populate('instrumentId');
    if (!evaluation) {
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${evaluationId}' not found`,
      });
    }

    const instrument = evaluation.instrumentId;
    if (!instrument) {
      return res.status(400).json({
        success: false,
        error: 'Evaluation has no linked instrument configuration',
      });
    }

    const isService =
      evaluation.evaluationType === 'in_service_inspection' ||
      evaluation.evaluationType === 'inService' ||
      evaluation.evaluationType === 'subsequent_verification';
    const mode = isService ? 'service' : 'initial';

    // Calculate deterministic compliance
    const result = await calculateTestCompliance({
      testType,
      instrument,
      observations,
      mode,
      evaluationType: evaluation.evaluationType,
    });

    const responsePayload = {
      ...result,
      evaluationId,
      instrumentId: instrument._id || instrument.id,
      calculatedAt: result.calculatedAt || new Date().toISOString(),
    };

    // Persist into evaluation.tests
    if (persist !== false) {
      const existingIndex = evaluation.tests.findIndex((t) => t.testType === testType);
      const testEntry = {
        testType,
        observations,
        calculated: result.calculated,
        appliedMPE: result.appliedMPE,
        verdict: result.verdict,
        ruleId: result.ruleId,
        oimlReference: result.oimlReference,
        ruleVersion: result.ruleVersion,
        operator: operator || req.user?.name || req.user?.email || 'Inspector',
        performedAt: new Date(),
      };

      if (existingIndex >= 0) {
        evaluation.tests[existingIndex] = testEntry;
      } else {
        evaluation.tests.push(testEntry);
      }

      evaluation.auditTrail.push({
        action: 'TEST_RECORDED',
        performedBy: req.user?.name || req.user?.email || 'Inspector',
        role: req.user?.role || 'inspector',
        details: `Recorded test ${testType} with verdict ${result.verdict}`,
      });

      await evaluation.save();

      await logAudit({
        user: req.user,
        action: 'TEST_SUBMITTED',
        entity: 'Evaluation',
        entityId: evaluation._id,
        details: { testType, verdict: result.verdict },
        req,
      });
    }

    return res.status(200).json({
      success: true,
      data: responsePayload,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/compliance/calculate
export async function calculateStandaloneTest(req, res, next) {
  try {
    const { testType, instrument, instrumentId, observations, testData, mode = 'initial', evaluationType } = req.body;
    const obs = observations || testData;

    if (!testType) {
      return res.status(400).json({ success: false, error: 'testType is required' });
    }
    if (!obs) {
      return res.status(400).json({ success: false, error: 'observations object is required' });
    }

    let targetInstrument = instrument;
    if (!targetInstrument && instrumentId) {
      if (!mongoose.Types.ObjectId.isValid(instrumentId)) {
        return res.status(400).json({ success: false, error: `Invalid instrumentId: ${instrumentId}` });
      }
      targetInstrument = await Instrument.findById(instrumentId).lean();
      if (!targetInstrument) {
        return res.status(404).json({ success: false, error: `Instrument not found: ${instrumentId}` });
      }
    }

    if (!targetInstrument) {
      return res.status(400).json({ success: false, error: 'Valid instrument or instrumentId is required' });
    }

    const result = await calculateTestCompliance({
      testType,
      instrument: targetInstrument,
      observations: obs,
      mode,
      evaluationType,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/compliance/calculate-mpe
export async function calculateMPEEndpoint(req, res, next) {
  try {
    const { load, accuracyClass, verificationScaleInterval, e, mode = 'initial' } = req.body;
    const effE = verificationScaleInterval !== undefined ? verificationScaleInterval : e;

    if (load === undefined || !accuracyClass || effE === undefined) {
      return res.status(400).json({
        success: false,
        error: 'Missing required parameters: load, accuracyClass, and verificationScaleInterval (or e) are required',
      });
    }

    const mpeResult = await calculateMPE({
      load: Number(load),
      accuracyClass: String(accuracyClass).toUpperCase(),
      e: Number(effE),
      mode,
    });

    return res.status(200).json({
      success: true,
      data: mpeResult,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/compliance/classify
export async function classifyInstrumentEndpoint(req, res, next) {
  try {
    const instrument = req.body;
    if (!instrument || !instrument.maxCapacity || !instrument.verificationScaleInterval) {
      return res.status(400).json({
        success: false,
        error: 'maxCapacity and verificationScaleInterval are required to classify instrument',
      });
    }

    const classification = classifyInstrument(instrument);
    return res.status(200).json({
      success: true,
      data: classification,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/compliance/test-applicability
export async function testApplicabilityEndpoint(req, res, next) {
  try {
    const { instrumentId, instrument, evaluationType = 'typeApproval' } = req.body;

    let targetInstrument = instrument;
    if (!targetInstrument && instrumentId) {
      if (!mongoose.Types.ObjectId.isValid(instrumentId)) {
        return res.status(400).json({ success: false, error: `Invalid instrumentId: ${instrumentId}` });
      }
      targetInstrument = await Instrument.findById(instrumentId).lean();
      if (!targetInstrument) {
        return res.status(404).json({ success: false, error: `Instrument with ID '${instrumentId}' not found` });
      }
    }

    if (!targetInstrument) {
      return res.status(400).json({ success: false, error: 'Valid instrument or instrumentId is required' });
    }

    const applicability = determineApplicableTests(targetInstrument, evaluationType);
    return res.status(200).json({
      success: true,
      data: applicability,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/evaluations/:evaluationId/overall-verdict
export async function calculateEvaluationOverallVerdictEndpoint(req, res, next) {
  try {
    const { evaluationId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(evaluationId)) {
      return res.status(400).json({ success: false, error: `Invalid evaluation ID: ${evaluationId}` });
    }

    const evaluation = await Evaluation.findById(evaluationId).populate('instrumentId');
    if (!evaluation) {
      return res.status(404).json({ success: false, error: `Evaluation not found: ${evaluationId}` });
    }

    const verdictResult = calculateEvaluationVerdict({
      instrument: evaluation.instrumentId,
      tests: evaluation.tests || [],
      evaluationType: evaluation.evaluationType || 'typeApproval',
    });

    // Update evaluation verdict in DB
    evaluation.overallVerdict = verdictResult.overallVerdict;
    await evaluation.save();

    return res.status(200).json({
      success: true,
      data: {
        ...verdictResult,
        evaluationId,
      },
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/compliance/rules
export async function listRules(req, res, next) {
  try {
    const { testType } = req.query;
    const filter = testType ? { testType } : {};
    const rules = await RuleConfig.find(filter).sort({ ruleId: 1 });
    return res.status(200).json({
      success: true,
      count: rules.length,
      data: rules,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/compliance/rules/:ruleId
export async function updateRule(req, res, next) {
  try {
    const { ruleId } = req.params;
    const updates = req.body;

    const updated = await RuleConfig.findOneAndUpdate(
      { ruleId },
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({
        success: false,
        error: `Rule with ID '${ruleId}' not found`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Rule updated successfully',
      data: updated,
    });
  } catch (err) {
    next(err);
  }
}
