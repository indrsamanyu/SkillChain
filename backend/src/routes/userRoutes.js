const express = require('express');
const {
  getUserById,
  getAllFreelancers,
  addSkill,
  updateSkill,
  deleteSkill,
} = require('../controllers/userController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.get('/freelancers', getAllFreelancers);
router.get('/:id', getUserById);
router.post('/skills', protect, addSkill);
router.put('/skills/:skillId', protect, updateSkill);
router.delete('/skills/:skillId', protect, deleteSkill);

module.exports = router;
