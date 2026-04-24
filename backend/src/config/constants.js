module.exports = {
  // User Roles
  ROLES: {
    FREELANCER: 'freelancer',
    EMPLOYER: 'employer',
    ADMIN: 'admin',
  },

  // Application Status
  APPLICATION_STATUS: {
    SUBMITTED: 'submitted',
    REVIEWING: 'reviewing',
    ACCEPTED: 'accepted',
    REJECTED: 'rejected',
    WITHDRAWN: 'withdrawn',
  },

  // Job Status
  JOB_STATUS: {
    OPEN: 'open',
    IN_PROGRESS: 'in_progress',
    COMPLETED: 'completed',
    CANCELLED: 'cancelled',
  },

  // Skill Verification Levels
  VERIFICATION_LEVELS: {
    UNVERIFIED: 'unverified',
    PENDING: 'pending',
    VERIFIED: 'verified',
    EXPERT: 'expert',
  },

  // Error Messages
  ERRORS: {
    INVALID_CREDENTIALS: 'Invalid email or password',
    USER_NOT_FOUND: 'User not found',
    USER_ALREADY_EXISTS: 'User already exists',
    UNAUTHORIZED: 'Unauthorized access',
    INVALID_TOKEN: 'Invalid or expired token',
    VALIDATION_ERROR: 'Validation error',
    SERVER_ERROR: 'Internal server error',
  },

  // Success Messages
  SUCCESS: {
    LOGIN_SUCCESS: 'Login successful',
    REGISTRATION_SUCCESS: 'Registration successful',
    PROFILE_UPDATED: 'Profile updated successfully',
    JOB_CREATED: 'Job created successfully',
  },

  // ML Service Endpoints
  ML_ENDPOINTS: {
    SKILL_ASSESSMENT: '/api/ml/skill-assessment',
    RESUME_PARSING: '/api/ml/resume-parsing',
    JOB_RECOMMENDATION: '/api/ml/job-recommendation',
    CANDIDATE_RANKING: '/api/ml/candidate-ranking',
  },

  // Pagination
  PAGINATION: {
    DEFAULT_PAGE: 1,
    DEFAULT_LIMIT: 10,
    MAX_LIMIT: 100,
  },
};
