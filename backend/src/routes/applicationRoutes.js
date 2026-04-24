const express = require('express');
const {
  submitApplication,
  getJobApplications,
  getMyApplications,
  acceptApplication,
  rejectApplication,
} = require('../controllers/applicationController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.post('/', protect, authorize('freelancer'), submitApplication);
router.get('/my-applications', protect, authorize('freelancer'), getMyApplications);
router.get('/job/:jobId', protect, authorize('employer', 'admin'), getJobApplications);
router.put('/:applicationId/accept', protect, authorize('employer', 'admin'), acceptApplication);
router.put('/:applicationId/reject', protect, authorize('employer', 'admin'), rejectApplication);

module.exports = router;
