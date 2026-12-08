import mongoose from 'mongoose';

const registrationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, maxlength: 80 },
    // Stored normalised (E.164 style, e.g. +919876543210) so duplicates are caught reliably.
    mobile: { type: String, required: true, unique: true, trim: true },
    email: { type: String, required: true, unique: true, trim: true, lowercase: true },
  },
  { timestamps: { createdAt: true, updatedAt: false } }
);

registrationSchema.index({ createdAt: -1 });

export const Registration = mongoose.model('Registration', registrationSchema);
