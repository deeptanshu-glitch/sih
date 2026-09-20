import mongoose from 'mongoose';
import RuleConfig from '../models/RuleConfig.js';
import { DEFAULT_OIML_RULES } from '../services/compliance/ruleConfig.js';

const VALID_TEST_TYPES = [
  'general',
  'classification',
  'mpe',
  'accuracy',
  'repeatability',
  'eccentricity',
  'discrimination',
  'warm_up',
  'zero_setting',
  'tare',
  'creep',
  'zero_return',
  'temperature',
  'temperature_effect_zero',
  'tilt',
  'power_supply',
  'span_stability',
];

const VALID_ACCURACY_CLASSES = ['I', 'II', 'III', 'IIII', 'ALL'];

/**
 * Validate rule configuration payload
 */
export function validateRuleConfigPayload(body) {
  const errors = [];

  if (!body.ruleId || typeof body.ruleId !== 'string' || body.ruleId.trim() === '') {
    errors.push('ruleId is required and must be a string');
  }

  if (!body.oimlReference || typeof body.oimlReference !== 'string') {
    errors.push('oimlReference is required and must be a string');
  }

  if (!body.testType || !VALID_TEST_TYPES.includes(body.testType)) {
    errors.push(`testType is required and must be one of: [${VALID_TEST_TYPES.join(', ')}]`);
  }

  if (body.accuracyClass && !VALID_ACCURACY_CLASSES.includes(body.accuracyClass)) {
    errors.push(`accuracyClass must be one of: [${VALID_ACCURACY_CLASSES.join(', ')}]`);
  }

  // Validate load ranges / MPE table structure if provided
  if (body.mpeTable && Array.isArray(body.mpeTable)) {
    body.mpeTable.forEach((row, idx) => {
      if (typeof row.loadRangeMinE !== 'number' || typeof row.loadRangeMaxE !== 'number') {
        errors.push(`mpeTable row ${idx}: loadRangeMinE and loadRangeMaxE must be numbers`);
      } else if (row.loadRangeMinE > row.loadRangeMaxE) {
        errors.push(`mpeTable row ${idx}: loadRangeMinE (${row.loadRangeMinE}) cannot exceed loadRangeMaxE (${row.loadRangeMaxE})`);
      }
      if (typeof row.mpeInE !== 'number' || row.mpeInE < 0) {
        errors.push(`mpeTable row ${idx}: mpeInE must be a non-negative number`);
      }
    });
  }

  return errors;
}

/**
 * Get all OIML Rule Configurations (Authenticated)
 */
export async function getAllRules(req, res, next) {
  try {
    let rules = [];
    if (mongoose.connection.readyState === 1) {
      const { testType, accuracyClass, active } = req.query || {};

      const filter = {};
      if (testType) filter.testType = testType;
      if (accuracyClass) filter.accuracyClass = accuracyClass;
      if (active !== undefined) filter.active = active === 'true';

      rules = await RuleConfig.find(filter).sort({ ruleId: 1 }).maxTimeMS(2000);
    }

    if (!rules || rules.length === 0) {
      rules = DEFAULT_OIML_RULES;
    }

    return res.status(200).json({
      success: true,
      count: rules.length,
      data: rules,
    });
  } catch (error) {
    return res.status(200).json({
      success: true,
      count: DEFAULT_OIML_RULES.length,
      data: DEFAULT_OIML_RULES,
    });
  }
}

/**
 * Get single OIML Rule Configuration by ruleId (Authenticated)
 */
export async function getRuleById(req, res, next) {
  try {
    const { ruleId } = req.params;
    let rule = null;

    if (mongoose.connection.readyState === 1) {
      rule = await RuleConfig.findOne({ ruleId: ruleId.toUpperCase() });
    }

    if (!rule) {
      rule = DEFAULT_OIML_RULES.find((r) => r.ruleId === ruleId.toUpperCase());
    }

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: `Rule configuration with ID '${ruleId}' not found`,
      });
    }

    return res.status(200).json({
      success: true,
      data: rule,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Create new OIML Rule Configuration (Admin Only)
 */
export async function createRule(req, res, next) {
  try {
    const errors = validateRuleConfigPayload(req.body);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Invalid rule configuration: ${errors.join('; ')}`,
      });
    }

    const { ruleId } = req.body;
    const existing = await RuleConfig.findOne({ ruleId: ruleId.toUpperCase() });
    if (existing) {
      return res.status(409).json({
        success: false,
        error: `Rule configuration with ID '${ruleId}' already exists`,
      });
    }

    const newRule = new RuleConfig({
      ...req.body,
      ruleId: ruleId.toUpperCase(),
    });

    await newRule.save();

    return res.status(201).json({
      success: true,
      message: 'Rule configuration created successfully',
      data: newRule,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Update existing OIML Rule Configuration (Admin Only)
 */
export async function updateRule(req, res, next) {
  try {
    const { ruleId } = req.params;
    const existing = await RuleConfig.findOne({ ruleId: ruleId.toUpperCase() });

    if (!existing) {
      return res.status(404).json({
        success: false,
        error: `Rule configuration '${ruleId}' not found`,
      });
    }

    const mergedPayload = { ...existing.toObject(), ...req.body };
    const errors = validateRuleConfigPayload(mergedPayload);
    if (errors.length > 0) {
      return res.status(400).json({
        success: false,
        error: `Invalid rule configuration update: ${errors.join('; ')}`,
      });
    }

    Object.assign(existing, req.body);
    await existing.save();

    return res.status(200).json({
      success: true,
      message: 'Rule configuration updated successfully',
      data: existing,
    });
  } catch (error) {
    next(error);
  }
}

/**
 * Delete OIML Rule Configuration (Admin Only)
 */
export async function deleteRule(req, res, next) {
  try {
    const { ruleId } = req.params;
    const rule = await RuleConfig.findOneAndDelete({ ruleId: ruleId.toUpperCase() });

    if (!rule) {
      return res.status(404).json({
        success: false,
        error: `Rule configuration '${ruleId}' not found`,
      });
    }

    return res.status(200).json({
      success: true,
      message: 'Rule configuration deleted successfully',
    });
  } catch (error) {
    next(error);
  }
}
