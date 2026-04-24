const mongoose = require('mongoose');

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      required: true,
    },
    category: {
      type: String,
      required: true,
      enum: [
        'Web Development',
        'Mobile Development',
        'Data Science',
        'AI/ML',
        'Cloud Architecture',
        'DevOps',
        'UI/UX Design',
        'Digital Marketing',
        'Writing',
        'Consulting',
        'Other',
      ],
    },
    requiredSkills: [
      {
        skillName: String,
        proficiencyLevel: {
          type: String,
          enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        },
      },
    ],
    budget: {
      min: {
        type: Number,
        required: true,
      },
      max: {
        type: Number,
        required: true,
      },
      currency: {
        type: String,
        default: 'USD',
      },
      type: {
        type: String,
        enum: ['fixed', 'hourly'],
        default: 'fixed',
      },
    },
    duration: {
      type: String,
      enum: ['Less than 1 week', '1-2 weeks', '1 month', '3 months', '6 months', 'Ongoing'],
    },
    experienceLevel: {
      type: String,
      enum: ['Entry Level', 'Intermediate', 'Expert'],
      default: 'Intermediate',
    },
    status: {
      type: String,
      enum: ['open', 'in_progress', 'completed', 'cancelled'],
      default: 'open',
    },
    employer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    assignedFreelancer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    attachments: [String],
    visibility: {
      type: String,
      enum: ['public', 'private'],
      default: 'public',
    },
    proposalsCount: {
      type: Number,
      default: 0,
    },
    aiScores: {
      relevanceScore: {
        type: Number,
        min: 0,
        max: 100,
      },
      complexityScore: {
        type: Number,
        min: 0,
        max: 100,
      },
      recommendedFreelancers: [
        {
          freelancerId: mongoose.Schema.Types.ObjectId,
          matchScore: Number,
        },
      ],
    },
  },
  {
    timestamps: true,
  }
);

module.exports = mongoose.model('Job', jobSchema);
