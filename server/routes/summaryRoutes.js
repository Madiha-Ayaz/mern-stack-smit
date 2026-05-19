import express from 'express';
import {
  generateAISummary,
  getNoteSummaries,
  getAllSummaries,
  getSummary,
  deleteSummary
} from '../controllers/summaryController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/generate', generateAISummary);
router.get('/', getAllSummaries);
router.get('/note/:noteId', getNoteSummaries);
router.get('/:id', getSummary);
router.delete('/:id', deleteSummary);

export default router;
