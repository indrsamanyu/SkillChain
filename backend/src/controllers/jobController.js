const Job = require('../models/Job');
const Application = require('../models/Application');
const { callMLService } = require('../utils/mlServiceClient');

// Create job
exports.createJob = async (req, res, next) => {
  try {
    const {
      title,
      description,
      category,
      requiredSkills,
      budget,
      duration,
      experienceLevel,
      attachments,
    } = req.body;

    // Validate required fields
    if (!title || !description || !category || !budget || !budget.min || !budget.max) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    const job = await Job.create({
      title,
      description,
      category,
      requiredSkills,
      budget,
      duration,
      experienceLevel,
      attachments,
      employer: req.user.id,
    });

    // Call ML service to analyze and rank candidates
    try {
      const mlScore = await callMLService('/api/ml/job-analysis', {
        jobId: job._id,
        title,
        description,
        requiredSkills,
      });

      if (mlScore) {
        job.aiScores = {
          relevanceScore: mlScore.relevanceScore || 0,
          complexityScore: mlScore.complexityScore || 0,
        };
        await job.save();
      }
    } catch (mlError) {
      console.error('ML Service Error:', mlError);
      // Continue without ML scoring
    }

    res.status(201).json({
      success: true,
      message: 'Job created successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// Get all jobs
exports.getAllJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, category, status = 'open' } = req.query;
    const skip = (page - 1) * limit;

    const query = { status };
    if (category) {
      query.category = category;
    }

    const jobs = await Job.find(query)
      .populate('employer', 'firstName lastName profileImage companyName')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// Get job by ID
exports.getJobById = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id)
      .populate('employer', 'firstName lastName profileImage companyName bio')
      .populate('assignedFreelancer', 'firstName lastName profileImage overallRating');

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    res.status(200).json({
      success: true,
      job,
    });
  } catch (error) {
    next(error);
  }
};

// Update job
exports.updateJob = async (req, res, next) => {
  try {
    let job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Check if user is the job owner
    if (job.employer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to update this job',
      });
    }

    // Update allowed fields
    const updateFields = [
      'description',
      'requiredSkills',
      'budget',
      'duration',
      'experienceLevel',
      'status',
    ];
    updateFields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = req.body[field];
      }
    });

    job = await job.save();

    res.status(200).json({
      success: true,
      message: 'Job updated successfully',
      job,
    });
  } catch (error) {
    next(error);
  }
};

// Delete job
exports.deleteJob = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Check if user is the job owner
    if (job.employer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to delete this job',
      });
    }

    await Job.findByIdAndDelete(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Job deleted successfully',
    });
  } catch (error) {
    next(error);
  }
};

// Get jobs by employer
exports.getEmployerJobs = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const query = { employer: req.user.id };
    if (status) {
      query.status = status;
    }

    const jobs = await Job.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await Job.countDocuments(query);

    res.status(200).json({
      success: true,
      count: jobs.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      jobs,
    });
  } catch (error) {
    next(error);
  }
};

// Get ML match score for a job (freelancer vs job)
exports.getJobMatchScore = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }

    const freelancer = req.user;
    const mlScore = await callMLService('/api/ml/job-recommendation', {
      freelancerId: freelancer._id,
      freelancerProfile: {
        skills: freelancer.skills || [],
        overallRating: freelancer.overallRating || 0,
        completedJobs: freelancer.completedJobs || 0,
      },
      jobRequirements: {
        skills: job.requiredSkills || [],
        budget: job.budget,
        experienceLevel: job.experienceLevel,
      },
    });

    res.status(200).json({
      success: true,
      jobId: job._id,
      matchScore: mlScore.recommendationScore || 0,
      isRecommended: mlScore.isRecommended || false,
      reasoning: mlScore.reasoning || '',
    });
  } catch (error) {
    // Return 0 gracefully if ML is offline
    res.status(200).json({ success: true, jobId: req.params.id, matchScore: 0, isRecommended: false });
  }
};

// Get stored AI scores for a job (complexity / relevance)
exports.getJobAiScores = async (req, res, next) => {
  try {
    const job = await Job.findById(req.params.id).select('aiScores title');
    if (!job) {
      return res.status(404).json({ success: false, message: 'Job not found' });
    }
    res.status(200).json({ success: true, jobId: job._id, aiScores: job.aiScores || {} });
  } catch (error) {
    next(error);
  }
};

