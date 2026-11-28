const mongoose = require('mongoose');

const paymentSchema = new mongoose.Schema(
  {
    userEmail: {
      type: String,
      required: true,
      lowercase: true,
    },
    userName: {
      type: String,
      required: true,
    },
    userRole: {
      type: String,
      enum: ['student', 'tutor', 'admin'],
      required: true,
    },
    planName: {
      type: String,
      required: true,
    },
    amount: {
      type: Number,
      required: true,
    },
    currency: {
      type: String,
      default: 'USD',
    },
    transactionId: {
      type: String,
      required: true,
    },
    stripeSessionId: {
      type: String,
      required: true,
    },
    paymentStatus: {
      type: String,
      enum: ['paid'],
      default: 'paid',
    },
  },
  { timestamps: { createdAt: 'paidAt', updatedAt: 'updatedAt' } }
);

module.exports = mongoose.model('Payment', paymentSchema);
