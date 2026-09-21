import mongoose from 'mongoose';

const notificationSchema = new mongoose.Schema(
  {
    recipient: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
      index: true,
    },
    recipientRole: {
      type: String,
      enum: ['admin', 'manufacturer', 'inspector', 'approving_authority', 'reviewer', 'engineer', 'all'],
      default: 'all',
      index: true,
    },
    type: {
      type: String,
      required: true,
      enum: [
        'APPLICATION_SUBMITTED',
        'EVALUATION_ASSIGNED',
        'TEST_SUBMITTED',
        'EVALUATION_COMPLETED',
        'CORRECTION_REQUESTED',
        'APPLICATION_APPROVED',
        'APPLICATION_REJECTED',
        'USER_REGISTERED',
        'SYSTEM_ALERT',
      ],
      default: 'SYSTEM_ALERT',
    },
    title: {
      type: String,
      required: true,
      trim: true,
    },
    message: {
      type: String,
      required: true,
      trim: true,
    },
    entityType: {
      type: String,
      enum: ['Evaluation', 'Instrument', 'User', 'Report', 'System'],
      default: 'Evaluation',
    },
    entityId: {
      type: String,
      default: '',
    },
    isRead: {
      type: Boolean,
      default: false,
      index: true,
    },
    readAt: {
      type: Date,
      default: null,
    },
  },
  {
    timestamps: true,
  }
);

notificationSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('Notification', notificationSchema);
