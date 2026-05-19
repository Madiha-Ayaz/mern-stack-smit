import express from 'express';
import {
  generateAIQuiz,
  getQuizzes,
  getQuiz,
  submitQuizAttempt,
  getQuizAttempts,
  deleteQuiz
} from '../controllers/quizController.js';
import { protect } from '../middleware/auth.js';

const router = express.Router();

// All routes are protected
router.use(protect);

router.post('/generate', generateAIQuiz);
router.get('/', getQuizzes);
router.get('/:id', getQuiz);
router.post('/:id/submit', submitQuizAttempt);
router.get('/:id/attempts', getQuizAttempts);
router.delete('/:id', deleteQuiz);

export default router;
