const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    tuitionId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Tuition',
      required: true,
    },
    tuitionTitle: {
      type: String,
      required: true,
    },
    subject: {
      type: String,
      required: true,
    },
    monthlyFee: {
      type: Number,
      required: true,
    },
    tutorEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    studentName: {
      type: String,
      required: true,
    },
    studentEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    studentPhone: {
      type: String,
      required: [true, 'Phone number is required'],
    },
    preferredSchedule: {
      type: String,
      required: [true, 'Preferred schedule is required'],
    },
    studentNote: {
      type: String,
      default: '',
    },
    status: {
      type: String,
      enum: ['pending', 'accepted', 'rejected'],
      default: 'pending',
    },
  },
  { timestamps: { createdAt: 'appliedAt', updatedAt: 'updatedAt' } }
);

module.exports = mongoose.model('Application', applicationSchema);
