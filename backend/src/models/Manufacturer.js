import mongoose from 'mongoose';

const manufacturerSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, 'Manufacturer name is required'],
      trim: true,
    },
    address: {
      street: { type: String, trim: true },
      city: { type: String, trim: true },
      state: { type: String, trim: true },
      postalCode: { type: String, trim: true },
      country: { type: String, trim: true },
      fullAddress: { type: String, trim: true },
    },
    licenseNumber: {
      type: String,
      required: [true, 'License number is required'],
      unique: true,
      trim: true,
    },
    contactDetails: {
      email: {
        type: String,
        trim: true,
        lowercase: true,
        match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
      },
      phone: { type: String, trim: true },
      contactPerson: { type: String, trim: true },
    },
  },
  {
    timestamps: true,
  }
);

// Format output to convert _id to id if desired
manufacturerSchema.set('toJSON', {
  virtuals: true,
  versionKey: false,
  transform: (doc, ret) => {
    delete ret._id;
  },
});

export default mongoose.model('Manufacturer', manufacturerSchema);
