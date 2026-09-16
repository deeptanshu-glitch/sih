import Manufacturer from '../models/Manufacturer.js';
import Instrument from '../models/Instrument.js';

// @desc    Create a new manufacturer
// @route   POST /api/manufacturers
export const createManufacturer = async (req, res, next) => {
  try {
    const { name, address, licenseNumber, contactDetails } = req.body;

    const existing = await Manufacturer.findOne({ licenseNumber });
    if (existing) {
      return res.status(400).json({
        success: false,
        error: `Manufacturer with license number '${licenseNumber}' already exists`,
      });
    }

    const manufacturer = await Manufacturer.create({
      name,
      address,
      licenseNumber,
      contactDetails,
    });

    res.status(201).json({
      success: true,
      data: manufacturer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all manufacturers
// @route   GET /api/manufacturers
export const getManufacturers = async (req, res, next) => {
  try {
    const manufacturers = await Manufacturer.find();
    res.status(200).json({
      success: true,
      count: manufacturers.length,
      data: manufacturers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single manufacturer by ID
// @route   GET /api/manufacturers/:id
export const getManufacturerById = async (req, res, next) => {
  try {
    const manufacturer = await Manufacturer.findById(req.params.id);
    if (!manufacturer) {
      return res.status(404).json({
        success: false,
        error: `Manufacturer not found with id of ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: manufacturer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update manufacturer
// @route   PUT /api/manufacturers/:id
export const updateManufacturer = async (req, res, next) => {
  try {
    const manufacturer = await Manufacturer.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!manufacturer) {
      return res.status(404).json({
        success: false,
        error: `Manufacturer not found with id of ${req.params.id}`,
      });
    }

    res.status(200).json({
      success: true,
      data: manufacturer,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete manufacturer
// @route   DELETE /api/manufacturers/:id
export const deleteManufacturer = async (req, res, next) => {
  try {
    const manufacturer = await Manufacturer.findById(req.params.id);
    if (!manufacturer) {
      return res.status(404).json({
        success: false,
        error: `Manufacturer not found with id of ${req.params.id}`,
      });
    }

    // Check if any instruments reference this manufacturer
    const linkedInstruments = await Instrument.countDocuments({ manufacturerId: req.params.id });
    if (linkedInstruments > 0) {
      return res.status(400).json({
        success: false,
        error: `Cannot delete manufacturer. ${linkedInstruments} instrument(s) are linked to this manufacturer.`,
      });
    }

    await manufacturer.deleteOne();

    res.status(200).json({
      success: true,
      data: {},
      message: 'Manufacturer deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};
