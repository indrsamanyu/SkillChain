const User = require('../models/User');

// Get user by ID
exports.getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found',
      });
    }
    res.status(200).json({
      success: true,
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Get all freelancers
exports.getAllFreelancers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, skill, minRating = 0 } = req.query;
    const skip = (page - 1) * limit;

    const query = { role: 'freelancer', isActive: true };
    if (skill) {
      query['skills.name'] = new RegExp(skill, 'i');
    }
    if (minRating > 0) {
      query.overallRating = { $gte: minRating };
    }

    const freelancers = await User.find(query)
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password');

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      count: freelancers.length,
      total,
      page: parseInt(page),
      pages: Math.ceil(total / limit),
      freelancers,
    });
  } catch (error) {
    next(error);
  }
};

// Add skill to freelancer
exports.addSkill = async (req, res, next) => {
  try {
    const { name, proficiency, yearsOfExperience } = req.body;

    if (!name || !proficiency) {
      return res.status(400).json({
        success: false,
        message: 'Skill name and proficiency level are required',
      });
    }

    const user = await User.findById(req.user.id);
    if (user.role !== 'freelancer') {
      return res.status(403).json({
        success: false,
        message: 'Only freelancers can add skills',
      });
    }

    user.skills.push({
      name,
      proficiency,
      yearsOfExperience: yearsOfExperience || 0,
      verificationStatus: 'unverified',
      verificationScore: 0,
    });

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Skill added successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Update skill
exports.updateSkill = async (req, res, next) => {
  try {
    const { skillId } = req.params;
    const { proficiency, yearsOfExperience } = req.body;

    const user = await User.findById(req.user.id);
    const skill = user.skills.id(skillId);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    if (proficiency) skill.proficiency = proficiency;
    if (yearsOfExperience) skill.yearsOfExperience = yearsOfExperience;

    await user.save();

    res.status(200).json({
      success: true,
      message: 'Skill updated successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};

// Delete skill
exports.deleteSkill = async (req, res, next) => {
  try {
    const { skillId } = req.params;

    const user = await User.findById(req.user.id);
    const skill = user.skills.id(skillId);

    if (!skill) {
      return res.status(404).json({
        success: false,
        message: 'Skill not found',
      });
    }

    skill.deleteOne();
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Skill deleted successfully',
      user,
    });
  } catch (error) {
    next(error);
  }
};
