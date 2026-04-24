const express = require('express');
const { protect } = require('../middleware/auth');
const { callMLService } = require('../utils/mlServiceClient');

const router = express.Router();

// POST /api/ml/parse-resume — extract skills from resume text
router.post('/parse-resume', protect, async (req, res) => {
  try {
    const { resumeText } = req.body;
    if (!resumeText) {
      return res.status(400).json({ success: false, message: 'resumeText is required' });
    }
    const result = await callMLService('/api/ml/resume-parsing', {
      resumeText,
      userId: req.user._id,
    });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'ML service unavailable. Please ensure it is running.' });
  }
});

// POST /api/ml/assess-skill — assess a single skill
router.post('/assess-skill', protect, async (req, res) => {
  try {
    const { skillName, yearsExperience = 0, projectsCompleted = 0, certifications = 0, avgRating = 0 } = req.body;
    const result = await callMLService('/api/ml/skill-assessment', {
      skillName,
      yearsExperience,
      projectsCompleted,
      certifications,
      avgRating,
    });
    res.status(200).json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ success: false, message: 'ML service unavailable. Please ensure it is running.' });
  }
});

// GET /api/ml/health — check if ML service is reachable
router.get('/health', async (req, res) => {
  try {
    const axios = require('axios');
    const ML_URL = process.env.ML_SERVICE_URL || 'http://localhost:5001';
    const response = await axios.get(`${ML_URL}/health`, { timeout: 3000 });
    res.status(200).json({ success: true, mlStatus: response.data });
  } catch {
    res.status(200).json({ success: false, mlStatus: { status: 'OFFLINE' } });
  }
});

module.exports = router;
