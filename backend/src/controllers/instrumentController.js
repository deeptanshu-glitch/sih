import Instrument from '../models/Instrument.js';
import Manufacturer from '../models/Manufacturer.js';
import mongoose from 'mongoose';
import { logAudit } from '../utils/auditLogger.js';

const PERMITTED_ACCURACY_CLASSES = ['I', 'II', 'III', 'IIII'];

// Helper to find or create default manufacturer profile for a user
async function resolveManufacturer(req) {
  if (req.body.manufacturerId && mongoose.Types.ObjectId.isValid(req.body.manufacturerId)) {
    const exists = await Manufacturer.findById(req.body.manufacturerId);
    if (exists) return exists._id;
  }

  // If user has organization or manufacturer link
  if (req.user) {
    let mfr = await Manufacturer.findOne({
      $or: [
        { 'contactDetails.email': req.user.email },
        { name: req.user.organization || req.user.name },
      ],
    });
    if (!mfr) {
      mfr = await Manufacturer.create({
        name: req.user.organization || req.user.name || 'Registered Legal Manufacturer',
        licenseNumber: `LM-IND-${Date.now().toString().slice(-6)}`,
        contactDetails: {
          email: req.user.email || 'manufacturer@legalmetrology.gov.in',
          phone: '+91-11-23386000',
        },
        address: 'Legal Metrology Industrial Estate, New Delhi, India',
      });
    }
    return mfr._id;
  }
  return null;
}

// @desc    Create a new instrument
// @route   POST /api/instruments
export const createInstrument = async (req, res, next) => {
  try {
    let {
      manufacturerId,
      modelName,
      maxCapacity,
      minCapacity,
      verificationScaleInterval,
      scaleInterval,
      accuracyClass,
      indicationType,
      powerSource,
      instrumentType,
      unit,
      installationType,
      tare,
      zeroSetting,
      serialNumber,
      isDraft,
    } = req.body;

    // Resolve manufacturerId if missing but user authenticated
    if (!manufacturerId) {
      manufacturerId = await resolveManufacturer(req);
    }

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
      createdBy: req.user?.id || req.user?._id || null,
      modelName,
      instrumentType: instrumentType || 'Electronic Non-Automatic Weighing Instrument',
      maxCapacity,
      minCapacity,
      verificationScaleInterval,
      scaleInterval,
      unit: unit || 'kg',
      accuracyClass,
      indicationType: indicationType || 'Digital',
      powerSource: powerSource || '230V AC / 50Hz Mains',
      installationType: installationType || 'Benchtop / Fixed',
      tare: tare || 'Subtractive Tare Device',
      zeroSetting: zeroSetting || 'Semi-automatic Zero-Setting',
      serialNumber: serialNumber || '',
      isDraft: Boolean(isDraft),
    });

    const populatedInstrument = await Instrument.findById(instrument._id).populate(
      'manufacturerId',
      'name licenseNumber contactDetails address'
    );

    await logAudit({
      user: req.user,
      action: 'INSTRUMENT_CREATED',
      entity: 'Instrument',
      entityId: instrument._id,
      details: { modelName, accuracyClass, maxCapacity },
      req,
    });

    res.status(201).json({
      success: true,
      data: populatedInstrument,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all instruments with search, filter, pagination
// @route   GET /api/instruments
export const getInstruments = async (req, res, next) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const { search, accuracyClass, manufacturerId } = req.query;
    const query = {};

    // RBAC: If role is manufacturer, only show own instruments
    if (req.user && req.user.role === 'manufacturer') {
      const userMfr = await Manufacturer.findOne({
        $or: [
          { 'contactDetails.email': req.user.email },
          { name: req.user.organization || req.user.name },
        ],
      });
      query.$or = [
        { createdBy: req.user.id || req.user.userId },
        ...(userMfr ? [{ manufacturerId: userMfr._id }] : []),
      ];
    } else if (manufacturerId && mongoose.Types.ObjectId.isValid(manufacturerId)) {
      query.manufacturerId = manufacturerId;
    }

    if (accuracyClass && accuracyClass !== 'all') {
      query.accuracyClass = accuracyClass;
    }

    if (search && search.trim()) {
      const searchRegex = new RegExp(search.trim(), 'i');
      query.$or = [
        { modelName: searchRegex },
        { instrumentType: searchRegex },
        { serialNumber: searchRegex },
      ];
    }

    const [instruments, total] = await Promise.all([
      Instrument.find(query)
        .populate('manufacturerId', 'name licenseNumber contactDetails address')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit),
      Instrument.countDocuments(query),
    ]);

    res.status(200).json({
      success: true,
      count: instruments.length,
      data: instruments,
      meta: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit) || 1,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get current user's own instruments
// @route   GET /api/instruments/my
export const getMyInstruments = async (req, res, next) => {
  try {
    const userId = req.user?.id || req.user?.userId;
    const userMfr = await Manufacturer.findOne({
      $or: [
        { 'contactDetails.email': req.user?.email },
        { name: req.user?.organization || req.user?.name },
      ],
    });

    const query = {
      $or: [
        { createdBy: userId },
        ...(userMfr ? [{ manufacturerId: userMfr._id }] : []),
      ],
    };

    const instruments = await Instrument.find(query)
      .populate('manufacturerId', 'name licenseNumber contactDetails address')
      .sort({ createdAt: -1 });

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

    // IDOR protection: Manufacturer cannot view other manufacturer's instrument unless created by them
    if (req.user && req.user.role === 'manufacturer') {
      const isCreator = instrument.createdBy && instrument.createdBy.toString() === req.user.id;
      const userMfr = await Manufacturer.findOne({ 'contactDetails.email': req.user.email });
      const isOwnerMfr = userMfr && instrument.manufacturerId && instrument.manufacturerId._id.toString() === userMfr._id.toString();
      
      if (!isCreator && !isOwnerMfr) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You can only view your own registered instruments.',
        });
      }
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

    // IDOR Protection: Manufacturer can only update their own instrument
    if (req.user && req.user.role === 'manufacturer') {
      const isCreator = existingInstrument.createdBy && existingInstrument.createdBy.toString() === req.user.id;
      if (!isCreator) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You can only update your own instruments.',
        });
      }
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

    await logAudit({
      user: req.user,
      action: 'INSTRUMENT_UPDATED',
      entity: 'Instrument',
      entityId: req.params.id,
      details: { modelName: updatedInstrument.modelName },
      req,
    });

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

    // IDOR protection
    if (req.user && req.user.role === 'manufacturer') {
      const isCreator = instrument.createdBy && instrument.createdBy.toString() === req.user.id;
      if (!isCreator) {
        return res.status(403).json({
          success: false,
          error: 'Access denied. You can only delete your own instruments.',
        });
      }
    }

    await instrument.deleteOne();

    await logAudit({
      user: req.user,
      action: 'INSTRUMENT_DELETED',
      entity: 'Instrument',
      entityId: req.params.id,
      req,
    });

    res.status(200).json({
      success: true,
      data: {},
      message: 'Instrument deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
