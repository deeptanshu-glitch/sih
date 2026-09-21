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

    let targetInstrumentId = instrumentId;

    // If payload contains inline instrument data instead of an existing instrumentId, create Instrument first
    if (!targetInstrumentId && req.body.instrument) {
      const instData = req.body.instrument;
      
      // Find or create Manufacturer
      let mfg;
      const mfgName = instData.manufacturerId?.name || instData.manufacturerName || req.body.applicantName || 'Essae-Teraoka Pvt Ltd';
      const licenseNum = instData.manufacturerId?.licenseNumber || instData.licenseNumber || 'IND/LM/2026/MFG-001';

      mfg = await Manufacturer.findOne({
        $or: [{ licenseNumber: licenseNum }, { name: mfgName }],
      });

      if (!mfg) {
        mfg = await Manufacturer.create({
          name: mfgName,
          licenseNumber: licenseNum,
          contactDetails: {
            email: req.body.applicantEmail || 'applicant@example.com',
            contactPerson: req.body.applicantName || mfgName,
          },
        });
      }

      const newInst = new Instrument({
        modelName: instData.modelName || 'Electronic Scale',
        accuracyClass: instData.accuracyClass || 'III',
        maxCapacity: instData.maxCapacity || 15000,
        minCapacity: instData.minCapacity || 100,
        verificationScaleInterval: instData.verificationScaleInterval || 5,
        scaleInterval: instData.scaleInterval || 5,
        indicationType: instData.indicationType || 'Digital Electronic Display',
        powerSource: instData.powerSource || '230V AC Mains',
        manufacturerId: mfg._id,
      });
      await newInst.save();
      targetInstrumentId = newInst._id;
    }

    if (!targetInstrumentId) {
      return res.status(400).json({
        success: false,
        error: 'instrumentId or instrument specification object is required to start an evaluation session',
      });
    }

    // Support both labConditions & environmentalConditions naming from specs
    const envData = environmentalConditions || {
      temperature: labConditions?.temperatureC || labConditions?.temperature,
      relativeHumidity: labConditions?.humidityPct || labConditions?.relativeHumidity,
      atmosphericPressure: labConditions?.pressureHpa || labConditions?.atmosphericPressure,
    };

    // Count existing evaluations to generate clean sequential Application ID
    const count = await Evaluation.countDocuments();
    const formattedAppId = `APP-2026-${String(count + 1).padStart(3, '0')}`;

    const evaluation = new Evaluation({
      applicationId: req.body.applicationId || formattedAppId,
      instrumentId: targetInstrumentId,
      evaluationType,
      status: req.body.status || 'SUBMITTED',
      overallVerdict: null,
      environmentalConditions: envData,
      notes,
      tests: [],
      createdBy: req.user?.id || req.user?._id || null,
      applicantName: req.body.applicantName || req.user?.name || req.body.instrument?.manufacturerId?.name || '',
      applicantEmail: req.body.applicantEmail || req.user?.email || '',
      assignedOfficer: req.body.assignedOfficer || 'Er. Sunita Verma',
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

    // Return all evaluations for applicant, reviewer, engineer, and admin
    // (In persona-based switching, applications should remain visible across roles)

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
