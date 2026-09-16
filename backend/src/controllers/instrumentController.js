import Instrument from '../models/Instrument.js';
import Manufacturer from '../models/Manufacturer.js';
import mongoose from 'mongoose';

const PERMITTED_ACCURACY_CLASSES = ['I', 'II', 'III', 'IIII'];

// @desc    Create a new instrument
// @route   POST /api/instruments
export const createInstrument = async (req, res, next) => {
  try {
    const {
      manufacturerId,
      modelName,
      maxCapacity,
      minCapacity,
      verificationScaleInterval,
      scaleInterval,
      accuracyClass,
      indicationType,
      powerSource,
    } = req.body;

    // 1. Validate manufacturerId presence & existence
    if (!manufacturerId) {
      return res.status(400).json({
        success: false,
        error: 'manufacturerId is required',
      });
    }

    if (!mongoose.Types.ObjectId.isValid(manufacturerId)) {
      return res.status(400).json({
        success: false,
        error: `Invalid manufacturerId format '${manufacturerId}'`,
      });
    }

    const manufacturerExists = await Manufacturer.findById(manufacturerId);
    if (!manufacturerExists) {
      return res.status(404).json({
        success: false,
        error: `Manufacturer with ID '${manufacturerId}' does not exist`,
      });
    }

    // 2. Validate accuracyClass
    if (accuracyClass && !PERMITTED_ACCURACY_CLASSES.includes(accuracyClass)) {
      return res.status(400).json({
        success: false,
        error: `Invalid accuracyClass '${accuracyClass}'. Allowed values are: ${PERMITTED_ACCURACY_CLASSES.join(', ')}`,
      });
    }

    // 3. Validate maxCapacity > minCapacity
    if (maxCapacity !== undefined && minCapacity !== undefined) {
      if (Number(maxCapacity) <= Number(minCapacity)) {
        return res.status(400).json({
          success: false,
          error: `maxCapacity (${maxCapacity}) must be strictly greater than minCapacity (${minCapacity})`,
        });
      }
    }

    const instrument = await Instrument.create({
      manufacturerId,
      modelName,
      maxCapacity,
      minCapacity,
      verificationScaleInterval,
      scaleInterval,
      accuracyClass,
      indicationType,
      powerSource,
    });

    const populatedInstrument = await Instrument.findById(instrument._id).populate(
      'manufacturerId',
      'name licenseNumber contactDetails'
    );

    res.status(201).json({
      success: true,
      data: populatedInstrument,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all instruments
// @route   GET /api/instruments
export const getInstruments = async (req, res, next) => {
  try {
    const instruments = await Instrument.find().populate(
      'manufacturerId',
      'name licenseNumber contactDetails address'
    );

    res.status(200).json({
      success: true,
      count: instruments.length,
      data: instruments,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single instrument by ID
// @route   GET /api/instruments/:id
export const getInstrumentById = async (req, res, next) => {
  try {
    const instrument = await Instrument.findById(req.params.id).populate(
      'manufacturerId',
      'name licenseNumber contactDetails address'
    );

    if (!instrument) {
      return res.status(404).json({
        success: false,
        error: `Instrument not found with id of ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: instrument,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update instrument
// @route   PUT /api/instruments/:id
export const updateInstrument = async (req, res, next) => {
  try {
    const existingInstrument = await Instrument.findById(req.params.id);
    if (!existingInstrument) {
      return res.status(404).json({
        success: false,
        error: `Instrument not found with id of ${req.params.id}`,
      });
    }

    const {
      manufacturerId,
      maxCapacity,
      minCapacity,
      accuracyClass,
    } = req.body;

    // Validate updated manufacturerId if supplied
    if (manufacturerId) {
      if (!mongoose.Types.ObjectId.isValid(manufacturerId)) {
        return res.status(400).json({
          success: false,
          error: `Invalid manufacturerId format '${manufacturerId}'`,
        });
      }
      const manufacturerExists = await Manufacturer.findById(manufacturerId);
      if (!manufacturerExists) {
        return res.status(404).json({
          success: false,
          error: `Manufacturer with ID '${manufacturerId}' does not exist`,
        });
      }
    }

    // Validate accuracyClass if supplied
    if (accuracyClass && !PERMITTED_ACCURACY_CLASSES.includes(accuracyClass)) {
      return res.status(400).json({
        success: false,
        error: `Invalid accuracyClass '${accuracyClass}'. Allowed values are: ${PERMITTED_ACCURACY_CLASSES.join(', ')}`,
      });
    }

    // Validate maxCapacity & minCapacity logic
    const effectiveMax = maxCapacity !== undefined ? Number(maxCapacity) : existingInstrument.maxCapacity;
    const effectiveMin = minCapacity !== undefined ? Number(minCapacity) : existingInstrument.minCapacity;

    if (effectiveMax <= effectiveMin) {
      return res.status(400).json({
        success: false,
        error: `maxCapacity (${effectiveMax}) must be strictly greater than minCapacity (${effectiveMin})`,
      });
    }

    const updatedInstrument = await Instrument.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    ).populate('manufacturerId', 'name licenseNumber contactDetails address');

    res.status(200).json({
      success: true,
      data: updatedInstrument,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete instrument
// @route   DELETE /api/instruments/:id
export const deleteInstrument = async (req, res, next) => {
  try {
    const instrument = await Instrument.findById(req.params.id);
    if (!instrument) {
      return res.status(404).json({
        success: false,
        error: `Instrument not found with id of ${req.params.id}`,
      });
    }

    await instrument.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Instrument deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
