import mongoose from 'mongoose';

/**
 * Attachment Metadata Schema
 * Managed by Member 6 for file upload tracking, linking files to evaluations.
 */
const attachmentSchema = new mongoose.Schema(
  {
    evaluationId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Evaluation',
      required: [true, 'evaluationId is required'],
      index: true,
    },
    originalName: {
      type: String,
      required: [true, 'Original filename is required'],
      trim: true,
    },
    storedFilename: {
      type: String,
      required: [true, 'Stored filename is required'],
      unique: true,
      trim: true,
    },
    filePath: {
      type: String,
      required: [true, 'File path is required'],
    },
    mimeType: {
      type: String,
      required: [true, 'MIME type is required'],
      trim: true,
    },
    size: {
      type: Number,
      required: [true, 'File size in bytes is required'],
      min: [1, 'File size must be greater than 0'],
    },
    type: {
      type: String,
      enum: ['photo', 'nameplate', 'seal', 'diagram', 'document'],
      default: 'photo',
    },
    caption: {
      type: String,
      default: '',
      trim: true,
    },
    uploadedBy: {
      type: String,
      required: [true, 'uploadedBy user identification is required'],
    },
    uploadedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

attachmentSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('Attachment', attachmentSchema);
