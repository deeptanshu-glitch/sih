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

/**
 * Calculation Controller
 * Interfaces with Member 3 (Test Forms), Member 4 (Reporting), and Member 6 (Rule Admin).
 */

// POST /api/evaluations/:evaluationId/tests/:testType/calculate
export async function calculateTestForEvaluation(req, res, next) {
  try {
    const { evaluationId, testType } = req.params;
    const { observations, operator, persist = false } = req.body;

    if (!observations) {
      return res.status(400).json({
        success: false,
        error: 'observations object is required in request body',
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

    // Optionally persist into evaluation.tests (Member 3 interface)
    if (persist) {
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
        operator: operator || req.user?.id || 'Unknown',
        performedAt: new Date(),
      };

      if (existingIndex >= 0) {
        evaluation.tests[existingIndex] = testEntry;
      } else {
        evaluation.tests.push(testEntry);
      }

      await evaluation.save();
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
    const { testType, instrument, instrumentId, observations, mode = 'initial', evaluationType } = req.body;

    if (!testType) {
      return res.status(400).json({ success: false, error: 'testType is required' });
    }
    if (!observations) {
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
      return res.status(400).json({
        success: false,
        error: 'Either instrument object or instrumentId is required',
      });
    }

    const result = await calculateTestCompliance({
      testType,
      instrument: targetInstrument,
      observations,
      mode,
      evaluationType,
    });

    return res.status(200).json({
      success: true,
      data: {
        ...result,
        calculatedAt: result.calculatedAt || new Date().toISOString(),
      },
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/compliance/calculate-mpe
export async function calculateMPEEndpoint(req, res, next) {
  try {
    const { accuracyClass, load, e, mode = 'initial', multiIntervalRanges } = req.body;

    const result = await calculateMPE({
      accuracyClass,
      load,
      e,
      mode,
      multiIntervalRanges,
    });

    return res.status(200).json({
      success: true,
      data: result,
    });
  } catch (err) {
    next(err);
  }
}

// POST /api/compliance/classify
export async function classifyInstrumentEndpoint(req, res, next) {
  try {
    let instrument = req.body.instrument;
    const instrumentId = req.body.instrumentId;

    if (!instrument && instrumentId) {
      if (!mongoose.Types.ObjectId.isValid(instrumentId)) {
        return res.status(400).json({ success: false, error: `Invalid instrumentId: ${instrumentId}` });
      }
      instrument = await Instrument.findById(instrumentId).lean();
      if (!instrument) {
        return res.status(404).json({ success: false, error: `Instrument not found: ${instrumentId}` });
      }
    }

    if (!instrument) {
      return res.status(400).json({
        success: false,
        error: 'instrument configuration or instrumentId is required',
      });
    }

    const classification = await classifyInstrument(instrument);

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
    let instrument = req.body.instrument;
    const instrumentId = req.body.instrumentId;
    const evaluationType = req.body.evaluationType || 'typeApproval';

    if (!instrument && instrumentId) {
      if (!mongoose.Types.ObjectId.isValid(instrumentId)) {
        return res.status(400).json({ success: false, error: `Invalid instrumentId: ${instrumentId}` });
      }
      instrument = await Instrument.findById(instrumentId).lean();
      if (!instrument) {
        return res.status(404).json({ success: false, error: `Instrument not found: ${instrumentId}` });
      }
    }

    if (!instrument) {
      return res.status(400).json({
        success: false,
        error: 'instrument configuration or instrumentId is required',
      });
    }

    const applicability = determineApplicableTests(instrument, evaluationType);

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
      return res.status(404).json({
        success: false,
        error: `Evaluation with ID '${evaluationId}' not found`,
      });
    }

    const verdictResult = calculateEvaluationVerdict({
      instrument: evaluation.instrumentId,
      tests: evaluation.tests || [],
      evaluationType: evaluation.evaluationType,
    });

    // Update evaluation document
    evaluation.overallVerdict = verdictResult.overallVerdict;
    evaluation.status = verdictResult.overallVerdict;
    await evaluation.save();

    return res.status(200).json({
      success: true,
      data: verdictResult,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/compliance/rules (Member 6 Admin RuleConfig Editor)
export async function listRules(req, res, next) {
  try {
    const rules = await getAllRules();
    return res.status(200).json({
      success: true,
      count: rules.length,
      data: rules,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/compliance/rules/:ruleId (Member 6 Admin RuleConfig Editor)
export async function updateRule(req, res, next) {
  try {
    const { ruleId } = req.params;
    const updates = req.body;

    // Disallow modifying ruleId
    delete updates.ruleId;

    let rule = await RuleConfig.findOneAndUpdate(
      { ruleId: ruleId.toUpperCase() },
      { $set: updates },
      { new: true, upsert: true, runValidators: true }
    );

    return res.status(200).json({
      success: true,
      message: `Rule ${ruleId.toUpperCase()} updated successfully`,
      data: rule,
    });
  } catch (err) {
    next(err);
  }
}
