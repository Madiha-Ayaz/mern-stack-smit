import express from 'express';
import {
  getHistory,
  getHistoryItem,
  deleteHistoryItem,
  clearHistory,
  getHistoryStats
} from '../controllers/historyController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.get('/', getHistory);
router.get('/stats', getHistoryStats);
router.get('/:id', getHistoryItem);
router.delete('/:id', deleteHistoryItem);
router.delete('/', clearHistory);

export default router;
