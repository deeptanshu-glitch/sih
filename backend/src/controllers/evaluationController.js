import mongoose from 'mongoose';
import Evaluation from '../models/Evaluation.js';
import Instrument from '../models/Instrument.js';

/**
 * Evaluation Controller
 * Handles Evaluation session lifecycle for Member 3 (Test Forms), Member 4 (Reporting), and Member 5 (Dashboard).
 */

// POST /api/evaluations
export async function createEvaluation(req, res, next) {
  try {
    const {
      instrumentId,
      evaluationType = 'initial_verification',
      environmentalConditions,
      labConditions,
      notes,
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

    // Support both labConditions & environmentalConditions naming from specs
    const envData = environmentalConditions || {
      temperature: labConditions?.temperatureC || labConditions?.temperature,
      relativeHumidity: labConditions?.humidityPct || labConditions?.relativeHumidity,
      atmosphericPressure: labConditions?.pressureHpa || labConditions?.atmosphericPressure,
    };

    const evaluation = new Evaluation({
      instrumentId,
      evaluationType,
      status: 'DRAFT',
      overallVerdict: null,
      environmentalConditions: envData,
      notes,
      tests: [],
    });

    await evaluation.save();
    const populated = await Evaluation.findById(evaluation._id).populate({
      path: 'instrumentId',
      populate: { path: 'manufacturerId' },
    });

    return res.status(201).json({
      success: true,
      message: 'Evaluation session created successfully',
      data: populated,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/evaluations
export async function getEvaluations(req, res, next) {
  try {
    const { status, instrumentId, evaluationType } = req.query;
    const filter = {};

    if (status) filter.status = status;
    if (evaluationType) filter.evaluationType = evaluationType;
    if (instrumentId && mongoose.Types.ObjectId.isValid(instrumentId)) {
      filter.instrumentId = instrumentId;
    }

    const evaluations = await Evaluation.find(filter)
      .populate({
        path: 'instrumentId',
        populate: { path: 'manufacturerId' },
      })
      .sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      count: evaluations.length,
      data: evaluations,
    });
  } catch (err) {
    next(err);
  }
}

// GET /api/evaluations/:id
export async function getEvaluationById(req, res, next) {
  try {
    const { id } = req.params;

    if (!mongoose.Types.ObjectId.isValid(id)) {
      return res.status(400).json({
        success: false,
        error: `Invalid evaluation ID: ${id}`,
      });
    }

    const evaluation = await Evaluation.findById(id).populate({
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
      data: evaluation,
    });
  } catch (err) {
    next(err);
  }
}

// PUT /api/evaluations/:id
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

    // Prevent overwriting tests array directly via PUT (use calculation routes instead)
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

// DELETE /api/evaluations/:id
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

    return res.status(200).json({
      success: true,
      message: 'Evaluation deleted successfully',
      data: { id },
    });
  } catch (err) {
    next(err);
  }
}
