const Application = require('../models/Application');
const Job = require('../models/Job');
const User = require('../models/User');
const { callMLService } = require('../utils/mlServiceClient');

// Submit application
exports.submitApplication = async (req, res, next) => {
  try {
    const { jobId, proposalText, bidAmount, bidCurrency, estimatedDuration, attachments } =
      req.body;

    // Validate required fields
    if (!jobId || !proposalText || !bidAmount) {
      return res.status(400).json({
        success: false,
        message: 'Please provide all required fields',
      });
    }

    // Check if job exists
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    // Check if already applied
    const existingApplication = await Application.findOne({
      job: jobId,
      freelancer: req.user.id,
    });

    if (existingApplication) {
      return res.status(400).json({
        success: false,
        message: 'You have already applied for this job',
      });
    }

    const application = await Application.create({
      job: jobId,
      freelancer: req.user.id,
      proposalText,
      bidAmount,
      bidCurrency: bidCurrency || 'USD',
      estimatedDuration,
      attachments: attachments || [],
    });

    // Call ML service to score this application
    try {
      const freelancer = await User.findById(req.user.id);
      const mlScore = await callMLService('/api/ml/candidate-ranking', {
        applicationId: application._id,
        jobId,
        freelancerId: req.user.id,
        freelancerProfile: {
          skills: freelancer.skills,
          overallRating: freelancer.overallRating,
          completedJobs: freelancer.completedJobs,
        },
        jobRequirements: {
          skills: job.requiredSkills,
          budget: job.budget,
          experienceLevel: job.experienceLevel,
        },
      });

      if (mlScore) {
        application.aiScore = {
          relevanceScore: mlScore.relevanceScore || 0,
          skillMatchScore: mlScore.skillMatchScore || 0,
          ratingScore: mlScore.ratingScore || 0,
          overallScore: mlScore.overallScore || 0,
        };
        await application.save();
      }
    } catch (mlError) {
      console.error('ML Service Error:', mlError);
      // Continue without ML scoring
    }

    // Increment proposals count
    job.proposalsCount += 1;
    await job.save();

    res.status(201).json({
      success: true,
      message: 'Application submitted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// Get applications for a job
exports.getJobApplications = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    // Check if user owns the job
    const job = await Job.findById(jobId);
    if (!job) {
      return res.status(404).json({
        success: false,
        message: 'Job not found',
      });
    }

    if (job.employer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to view applications for this job',
      });
    }

    const query = { job: jobId };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('freelancer', 'firstName lastName profileImage overallRating skills')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-aiScore.overallScore');

    const total = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      count: applications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// Get freelancer's applications
exports.getMyApplications = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, status } = req.query;
    const skip = (page - 1) * limit;

    const query = { freelancer: req.user.id };
    if (status) {
      query.status = status;
    }

    const applications = await Application.find(query)
      .populate('job', 'title description budget category employer')
      .skip(skip)
      .limit(parseInt(limit))
      .sort('-createdAt');

    const total = await Application.countDocuments(query);

    res.status(200).json({
      success: true,
      count: applications.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      applications,
    });
  } catch (error) {
    next(error);
  }
};

// Accept application
exports.acceptApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;

    const application = await Application.findById(applicationId).populate('job');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check if user is the job owner
    if (application.job.employer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to accept this application',
      });
    }

    application.status = 'accepted';
    await application.save();

    // Update job with assigned freelancer
    application.job.assignedFreelancer = application.freelancer;
    application.job.status = 'in_progress';
    await application.job.save();

    // Reject other applications for the same job
    await Application.updateMany(
      { job: application.job._id, _id: { $ne: applicationId } },
      { status: 'rejected', feedback: 'Other proposal was accepted' }
    );

    res.status(200).json({
      success: true,
      message: 'Application accepted successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};

// Reject application
exports.rejectApplication = async (req, res, next) => {
  try {
    const { applicationId } = req.params;
    const { feedback } = req.body;

    const application = await Application.findById(applicationId).populate('job');

    if (!application) {
      return res.status(404).json({
        success: false,
        message: 'Application not found',
      });
    }

    // Check if user is the job owner
    if (application.job.employer.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'Not authorized to reject this application',
      });
    }

    application.status = 'rejected';
    if (feedback) {
      application.feedback = feedback;
    }
    await application.save();

    res.status(200).json({
      success: true,
      message: 'Application rejected successfully',
      application,
    });
  } catch (error) {
    next(error);
  }
};
