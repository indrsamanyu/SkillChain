const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema(
  {
    firstName: {
      type: String,
      required: true,
      trim: true,
    },
    lastName: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      match: [
        /^\w+([\.-]?\w+)*@\w+([\.-]?\w+)*(\.\w{2,3})+$/,
        'Please provide a valid email',
      ],
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
      select: false,
    },
    role: {
      type: String,
      enum: ['freelancer', 'employer', 'admin'],
      default: 'freelancer',
    },
    profileImage: {
      type: String,
      default: null,
    },
    bio: {
      type: String,
      default: '',
      maxlength: 500,
    },
    // For Freelancers
    skills: [
      {
        name: String,
        proficiency: {
          type: String,
          enum: ['beginner', 'intermediate', 'advanced', 'expert'],
        },
        verificationStatus: {
          type: String,
          enum: ['unverified', 'pending', 'verified', 'expert'],
          default: 'unverified',
        },
        verificationScore: {
          type: Number,
          min: 0,
          max: 100,
          default: 0,
        },
        yearsOfExperience: {
          type: Number,
          default: 0,
        },
      },
    ],
    portfolio: {
      type: String,
      default: null,
    },
    resume: {
      type: String,
      default: null,
    },
    hourlyRate: {
      type: Number,
      default: 0,
    },
    certifications: [String],
    overallRating: {
      type: Number,
      min: 0,
      max: 5,
      default: 0,
    },
    totalReviews: {
      type: Number,
      default: 0,
    },
    completedJobs: {
      type: Number,
      default: 0,
    },

    // For Employers
    companyName: {
      type: String,
      default: null,
    },
    companyDescription: {
      type: String,
      default: null,
    },
    companyWebsite: {
      type: String,
      default: null,
    },
    companySector: {
      type: String,
      default: null,
    },
    companySize: {
      type: String,
      enum: ['1-10', '10-50', '50-200', '200+'],
      default: undefined,
    },

    // Account Status
    isVerified: {
      type: Boolean,
      default: false,
    },
    isActive: {
      type: Boolean,
      default: true,
    },
    lastLogin: {
      type: Date,
      default: null,
    },
    phone: {
      type: String,
      default: null,
    },
    location: {
      country: String,
      city: String,
      timezone: String,
    },
  },
  {
    timestamps: true,
  }
);

// Hash password before saving
userSchema.pre('save', async function (next) {
  if (!this.isModified('password')) {
    return next();
  }

  try {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
    next();
  } catch (error) {
    next(error);
  }
});

// Method to compare passwords
userSchema.methods.comparePassword = async function (enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Method to get user info without password
userSchema.methods.toJSON = function () {
  const obj = this.toObject();
  delete obj.password;
  return obj;
};

module.exports = mongoose.model('User', userSchema);
