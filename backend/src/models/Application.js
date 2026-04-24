const mongoose = require('mongoose');

const applicationSchema = new mongoose.Schema(
  {
    job: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Job',
      required: true,
    },
    freelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    proposalText: {
      type: String,
      required: true,
      maxlength: 5000,
    },
    bidAmount: {
      type: Number,
      required: true,
    },
    bidCurrency: {
      type: String,
      default: 'USD',
    },
    estimatedDuration: {
      type: String,
      default: null,
    },
    attachments: [String],
    status: {
      type: String,
      enum: ['submitted', 'reviewing', 'accepted', 'rejected', 'withdrawn'],
      default: 'submitted',
    },
    aiScore: {
      relevanceScore: Number,
      skillMatchScore: Number,
      ratingScore: Number,
      overallScore: Number,
    },
    feedback: {
      type: String,
      default: null,
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Application', applicationSchema);
