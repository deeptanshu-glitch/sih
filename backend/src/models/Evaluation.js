import mongoose from 'mongoose';

/**
 * Test Sub-Document Schema (Interface with OIML R76 Calculation Engine)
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
 * Evaluation / Application Schema
 */
const evaluationSchema = new mongoose.Schema(
  {
    applicationId: {
      type: String,
      unique: true,
      sparse: true,
      required: true,
      default: () => `IND-LM-${new Date().getFullYear()}-${Math.floor(100000 + Math.random() * 900000)}`,
    },
    applicationNumber: {
      type: String,
      trim: true,
    },
    instrumentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Instrument',
      required: [true, 'instrumentId is required'],
    },
    createdBy: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    assignedInspectorId: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    assignedTo: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
    assignedOfficer: {
      type: String,
      default: 'Unassigned',
    },
    evaluationType: {
      type: String,
      enum: ['initial_verification', 'subsequent_verification', 'in_service_inspection', 'pattern_approval', 'typeApproval', 'initialVerification'],
      default: 'pattern_approval',
    },
    status: {
      type: String,
      enum: [
        'DRAFT',
        'SUBMITTED',
        'UNDER_EVALUATION',
        'TESTING',
        'IN_PROGRESS',
        'In Progress',
        'Claimed',
        'CLAIMED',
        'PENDING_REVIEW',
        'Pending Review',
        'UNDER_REVIEW',
        'COMPLETED',
        'Completed',
        'APPROVED',
        'REJECTED',
        'CORRECTION_REQUIRED',
        'PASS',
        'FAIL',
        'INCOMPLETE',
      ],
      default: 'DRAFT',
      index: true,
    },
    overallVerdict: {
      type: String,
      enum: ['PASS', 'FAIL', 'INCOMPLETE', null],
      default: null,
    },
    tests: [testSchema],
    reportNumber: {
      type: String,
      trim: true,
      default: null,
    },
    evaluatorRemarks: {
      type: String,
      default: '',
    },
    reviewerRemarks: {
      type: String,
      default: '',
    },
    reviewDecision: {
      type: String,
      enum: ['APPROVED', 'REJECTED', 'CORRECTION_REQUIRED', null],
      default: null,
    },
    reviewedBy: {
      type: String,
      default: null,
    },
    reviewedAt: {
      type: Date,
      default: null,
    },
    correctionNotes: {
      type: String,
      default: '',
    },
    correctionResponse: {
      type: String,
      default: '',
    },
    applicantName: {
      type: String,
      default: '',
    },
    applicantEmail: {
      type: String,
      default: '',
    },
    auditTrail: [
      {
        action: String,
        performedBy: String,
        role: String,
        timestamp: { type: Date, default: Date.now },
        details: String,
      },
    ],
    environmentalConditions: {
      temperature: Number, // In Celsius
      relativeHumidity: Number, // Percentage
      atmosphericPressure: Number, // In hPa
      supplyVoltage: Number, // In Volts
      labId: String,
      operator: String,
      date: String,
    },
    attachments: [
      {
        fileUrl: { type: String, required: true },
        type: { type: String, default: 'photo' },
        caption: { type: String, default: '' },
        uploadedBy: { type: String, default: '' },
        uploadedAt: { type: Date, default: Date.now },
      },
    ],
    documents: [
      {
        documentType: { type: String, required: true },
        version: { type: String, default: '1.0' },
        uploaderId: { type: mongoose.Schema.Types.Mixed, default: null },
        uploaderName: { type: String, default: 'Authorized Officer' },
        uploadDate: { type: Date, default: Date.now },
        fileName: { type: String, default: '' },
        fileUrl: { type: String, required: true },
        fileSize: { type: Number, default: 0 },
        lifecycleStatus: {
          type: String,
          enum: ['DRAFT', 'SUBMITTED', 'VERIFIED', 'SUPERSEDED', 'ARCHIVED'],
          default: 'VERIFIED',
        },
        notes: { type: String, default: '' },
      },
    ],
    reportFiles: {
      pdfUrl: { type: String, default: null },
      docxUrl: { type: String, default: null },
      reportNumber: { type: String, default: null },
      generatedAt: { type: Date, default: null },
    },
    digitalSignature: {
      signedBy: { type: String, default: null },
      signatureHash: { type: String, default: null },
      signedAt: { type: Date, default: null },
      certificateSerial: { type: String, default: null },
      timestampAuthority: { type: String, default: null },
      status: {
        type: String,
        enum: ['Pending', 'Signed'],
        default: 'Pending',
      },
    },
    signedBy: {
      name: { type: String, default: null },
      designation: { type: String, default: null },
      department: { type: String, default: null },
      signedAt: { type: Date, default: null },
      signatureHash: { type: String, default: null },
      status: {
        type: String,
        enum: ['UNSIGNED', 'SIGNED'],
        default: 'UNSIGNED',
      },
    },
    notes: String,
  },
  {
    timestamps: true,
  }
);

// Pre-validate hook to forcefully assign a unique string if applicationId is falsy BEFORE Mongoose validation & indexing check
evaluationSchema.pre('validate', function (next) {
  if (!this.applicationId || this.applicationId === 'null' || this.applicationId === 'undefined') {
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    this.applicationId = `IND-LM-${year}-${randomSuffix}-${Date.now().toString().slice(-4)}`;
  }
  if (!this.applicationNumber || this.applicationNumber === 'null' || this.applicationNumber === 'undefined') {
    this.applicationNumber = this.applicationId;
  }
  if (typeof next === 'function') next();
});

// Pre-save hook as second-layer fail-safe
evaluationSchema.pre('save', function (next) {
  if (!this.applicationId || this.applicationId === 'null' || this.applicationId === 'undefined') {
    const year = new Date().getFullYear();
    const randomSuffix = Math.floor(100000 + Math.random() * 900000);
    this.applicationId = `IND-LM-${year}-${randomSuffix}-${Date.now().toString().slice(-4)}`;
  }
  if (!this.applicationNumber || this.applicationNumber === 'null' || this.applicationNumber === 'undefined') {
    this.applicationNumber = this.applicationId;
  }
  if (typeof next === 'function') next();
});

evaluationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('Evaluation', evaluationSchema);
