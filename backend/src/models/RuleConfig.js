import mongoose from 'mongoose';

/**
 * RuleConfig Schema
 * Represents deterministic OIML R 76-1:2006 metrological rules.
 * Editable by Member 6 (Admin), consumed by Member 2 (Calculation Engine).
 */
const ruleConfigSchema = new mongoose.Schema(
  {
    ruleId: {
      type: String,
      required: [true, 'Rule ID is required'],
      unique: true,
      trim: true,
      uppercase: true,
    },
    oimlReference: {
      type: String,
      required: [true, 'OIML clause reference is required'],
      trim: true,
    },
    ruleVersion: {
      type: String,
      required: [true, 'Rule standard version is required'],
      default: 'R76-1:2006',
      trim: true,
    },
    testType: {
      type: String,
      required: [true, 'Test type is required'],
      enum: [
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
      ],
      trim: true,
    },
    accuracyClass: {
      type: String,
      enum: ['I', 'II', 'III', 'IIII', 'ALL'],
      default: 'ALL',
    },
    instrumentType: {
      type: String,
      default: 'ALL',
    },
    parameters: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    limits: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    conditions: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    applicability: {
      type: mongoose.Schema.Types.Mixed,
      default: {},
    },
    description: {
      type: String,
      trim: true,
    },
    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

ruleConfigSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('RuleConfig', ruleConfigSchema);
