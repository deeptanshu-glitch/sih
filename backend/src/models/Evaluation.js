import mongoose from 'mongoose';

/**
 * Test Sub-Document Schema (Interface with Member 3 & Member 4)
 * Member 3 enters observations & operator info.
 * Member 2 calculates and populates calculated, appliedMPE, verdict, and rule references.
 * Member 4 consumes this data directly for PDF/Word reports.
 */
const testSchema = new mongoose.Schema(
  {
    testType: {
      type: String,
      required: [true, 'testType is required'],
      enum: [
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
    },
    observations: {
      type: mongoose.Schema.Types.Mixed,
      required: [true, 'Test observations are required'],
    },
    calculated: {
      type: mongoose.Schema.Types.Mixed,
    },
    appliedMPE: {
      type: mongoose.Schema.Types.Mixed,
    },
    verdict: {
      type: String,
      enum: ['PASS', 'FAIL', 'INCOMPLETE', 'NOT_APPLICABLE'],
      default: 'INCOMPLETE',
    },
    ruleId: {
      type: String,
      trim: true,
    },
    oimlReference: {
      type: String,
      trim: true,
    },
    ruleVersion: {
      type: String,
      default: 'R76-1:2006',
    },
    operator: {
      type: String,
      trim: true,
    },
    performedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { _id: true }
);

/**
 * Evaluation Schema
 * Represents a complete OIML R 76 evaluation / verification session.
 */
const evaluationSchema = new mongoose.Schema(
  {
    instrumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Instrument',
      required: [true, 'instrumentId is required'],
    },
    evaluationType: {
      type: String,
      enum: ['initial_verification', 'subsequent_verification', 'in_service_inspection', 'pattern_approval'],
      default: 'initial_verification',
    },
    status: {
      type: String,
      enum: ['DRAFT', 'IN_PROGRESS', 'PASS', 'FAIL', 'INCOMPLETE'],
      default: 'DRAFT',
    },
    overallVerdict: {
      type: String,
      enum: ['PASS', 'FAIL', 'INCOMPLETE', null],
      default: null,
    },
    tests: [testSchema],
    environmentalConditions: {
      temperature: Number, // In Celsius
      relativeHumidity: Number, // Percentage
      atmosphericPressure: Number, // In hPa
    },
    notes: String,
  },
  {
    timestamps: true,
  }
);

evaluationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('Evaluation', evaluationSchema);
