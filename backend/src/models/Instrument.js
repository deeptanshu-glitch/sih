import mongoose from 'mongoose';

const PERMITTED_ACCURACY_CLASSES = ['I', 'II', 'III', 'IIII'];

const instrumentSchema = new mongoose.Schema(
  {
    manufacturerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Manufacturer',
      required: [true, 'Manufacturer reference (manufacturerId) is required'],
      validate: {
        validator: async function (value) {
          if (!mongoose.Types.ObjectId.isValid(value)) return false;
          const Manufacturer = mongoose.model('Manufacturer');
          const count = await Manufacturer.countDocuments({ _id: value });
          return count > 0;
        },
        message: 'Referenced manufacturer does not exist',
      },
    },
    modelName: {
      type: String,
      required: [true, 'Model name is required'],
      trim: true,
    },
    maxCapacity: {
      type: Number,
      required: [true, 'Maximum capacity (maxCapacity) is required'],
      validate: {
        validator: function (value) {
          // When creating or updating via save()
          const minCap = this.minCapacity !== undefined ? this.minCapacity : this.getUpdate ? this.getUpdate().minCapacity : undefined;
          if (minCap !== undefined && minCap !== null) {
            return value > minCap;
          }
          return true;
        },
        message: 'maxCapacity must be strictly greater than minCapacity',
      },
    },
    minCapacity: {
      type: Number,
      required: [true, 'Minimum capacity (minCapacity) is required'],
      min: [0, 'minCapacity cannot be negative'],
    },
    verificationScaleInterval: {
      type: Number,
      required: [true, 'Verification scale interval e is required'],
      gt: [0, 'Verification scale interval e must be greater than 0'],
    },
    scaleInterval: {
      type: Number,
      required: [true, 'Scale interval d is required'],
      gt: [0, 'Scale interval d must be greater than 0'],
    },
    accuracyClass: {
      type: String,
      required: [true, 'Accuracy class is required'],
      enum: {
        values: PERMITTED_ACCURACY_CLASSES,
        message: 'Invalid accuracyClass "{VALUE}". Must be one of: I, II, III, IIII',
      },
    },
    indicationType: {
      type: String,
      required: [true, 'Indication type is required'],
      trim: true,
    },
    powerSource: {
      type: String,
      required: [true, 'Power source is required'],
      trim: true,
    },
  },
  {
    timestamps: true,
  }
);

// Pre-validate hook to enforce maxCapacity > minCapacity for both save & queries
instrumentSchema.pre('validate', function () {
  if (this.maxCapacity !== undefined && this.minCapacity !== undefined) {
    if (this.maxCapacity <= this.minCapacity) {
      this.invalidate('maxCapacity', `maxCapacity (${this.maxCapacity}) must be strictly greater than minCapacity (${this.minCapacity})`);
    }
  }
});

instrumentSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('Instrument', instrumentSchema);
