const mongoose = require('mongoose');

const reviewSchema = new mongoose.Schema(
  {
    studentName: { type: String, required: true },
    studentEmail: { type: String, required: true },
    rating: { type: Number, min: 1, max: 5, required: true },
    comment: { type: String, required: true, trim: true },
    createdAt: { type: Date, default: Date.now },
  },
  { _id: true }
);

const tuitionSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, 'Tuition title is required'],
      trim: true,
    },
    subject: {
      type: String,
      required: [true, 'Subject is required'],
      trim: true,
    },
    classLevel: {
      type: String,
      required: [true, 'Class level is required'],
      trim: true,
    },
    mode: {
      type: String,
      enum: ['Online', 'Offline'],
      required: [true, 'Mode is required'],
    },
    location: {
      type: String,
      required: [true, 'Location is required'],
      trim: true,
    },
    monthlyFee: {
      type: Number,
      required: [true, 'Monthly fee is required'],
      min: 0,
    },
    daysPerWeek: {
      type: Number,
      required: [true, 'Days per week is required'],
      min: 1,
      max: 7,
    },
    bannerImage: {
      type: String,
      default: 'https://images.unsplash.com/photo-1522202176988-66273c2fd55f?w=800&q=80',
    },
    description: {
      type: String,
      required: [true, 'Description is required'],
    },
    tutorName: {
      type: String,
      required: true,
    },
    tutorEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    approvalStatus: {
      type: String,
      enum: ['pending', 'approved', 'rejected'],
      default: 'pending',
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    reviews: [reviewSchema],
  },
  { timestamps: { createdAt: 'createdAt', updatedAt: 'updatedAt' } }
);

module.exports = mongoose.model('Tuition', tuitionSchema);
