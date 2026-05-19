import express from 'express';
import {
  getProfile,
  updateProfile,
  uploadAvatar,
  updatePreferences,
  getStatistics,
  getMotivation,
  addAchievement
} from '../controllers/profileController.js';
import { protect } from '../middleware/auth.js';
import upload from '../middleware/upload.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getProfile);
router.put('/', updateProfile);
router.post('/avatar', upload.single('avatar'), uploadAvatar);
router.put('/preferences', updatePreferences);
router.get('/stats', getStatistics);
router.get('/motivation', getMotivation);
router.post('/achievement', addAchievement);

export default router;
