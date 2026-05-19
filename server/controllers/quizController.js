import Quiz from '../models/Quiz.js';
import QuizAttempt from '../models/QuizAttempt.js';
import Notes from '../models/Notes.js';
import User from '../models/User.js';
import History from '../models/History.js';
import { generateQuiz } from '../services/geminiService.js';

// @desc    Generate AI quiz
// @route   POST /api/quiz/generate
// @access  Private
export const generateAIQuiz = async (req, res) => {
  try {
    const { noteId, difficulty = 'medium', numberOfQuestions = 10 } = req.body;

    if (!noteId) {
      return res.status(400).json({
        status: 'error',
        message: 'Please provide a note ID'
      });
    }

    // Get note
    const note = await Notes.findById(noteId);

    if (!note) {
      return res.status(404).json({
        status: 'error',
        message: 'Note not found'
      });
    }

    // Check ownership
    if (note.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this note'
      });
    }

    // Check if note has text
    if (!note.extractedText || note.extractedText.length < 50) {
      return res.status(400).json({
        status: 'error',
        message: 'Note does not have enough text content for quiz generation'
      });
    }

    // Generate quiz using Gemini AI
    const questions = await generateQuiz(note.extractedText, difficulty, numberOfQuestions);

    // Calculate total points
    const totalPoints = questions.reduce((sum, q) => sum + (q.points || 1), 0);

    // Create quiz
    const quiz = await Quiz.create({
      user: req.user.id,
      note: noteId,
      title: `Quiz: ${note.title}`,
      difficulty,
      questions,
      totalQuestions: questions.length,
      totalPoints,
      timeLimit: questions.length * 2 // 2 minutes per question
    });

    // Update note
    note.quizGenerated = true;
    await note.save();

    // Create history entry
    await History.create({
      user: req.user.id,
      activityType: 'quiz_created',
      title: `Created ${difficulty} quiz`,
      description: `AI quiz for: ${note.title}`,
      relatedNote: note._id,
      relatedQuiz: quiz._id,
      metadata: {
        difficulty,
        totalQuestions: questions.length
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Quiz generated successfully',
      data: { quiz }
    });
  } catch (error) {
    console.error('Generate quiz error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error generating quiz',
      error: error.message
    });
  }
};

// @desc    Get all user quizzes
// @route   GET /api/quiz
// @access  Private
export const getQuizzes = async (req, res) => {
  try {
    const quizzes = await Quiz.find({ user: req.user.id })
      .populate('note', 'title category')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: quizzes.length,
      data: { quizzes }
    });
  } catch (error) {
    console.error('Get quizzes error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching quizzes',
      error: error.message
    });
  }
};

// @desc    Get single quiz
// @route   GET /api/quiz/:id
// @access  Private
export const getQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id).populate('note', 'title category');

    if (!quiz) {
      return res.status(404).json({
        status: 'error',
        message: 'Quiz not found'
      });
    }

    // Check ownership
    if (quiz.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this quiz'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { quiz }
    });
  } catch (error) {
    console.error('Get quiz error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching quiz',
      error: error.message
    });
  }
};

// @desc    Submit quiz attempt
// @route   POST /api/quiz/:id/submit
// @access  Private
export const submitQuizAttempt = async (req, res) => {
  try {
    const { answers, timeTaken } = req.body;
    const quizId = req.params.id;

    const quiz = await Quiz.findById(quizId);

    if (!quiz) {
      return res.status(404).json({
        status: 'error',
        message: 'Quiz not found'
      });
    }

    // Check ownership
    if (quiz.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this quiz'
      });
    }

    // Grade the quiz
    let score = 0;
    const gradedAnswers = answers.map((answer) => {
      const question = quiz.questions.id(answer.questionId);

      // Handle unanswered questions (empty or missing userAnswer)
      const userAnswer = answer.userAnswer || '';
      const isCorrect = userAnswer.trim().toLowerCase() === question.correctAnswer.trim().toLowerCase();
      const points = isCorrect ? (question.points || 1) : 0;
      score += points;

      return {
        questionId: answer.questionId,
        userAnswer: userAnswer,
        correctAnswer: question.correctAnswer,
        isCorrect,
        points
      };
    });

    const percentage = (score / quiz.totalPoints) * 100;
    const passed = percentage >= 60;

    // Create quiz attempt
    const attempt = await QuizAttempt.create({
      user: req.user.id,
      quiz: quizId,
      answers: gradedAnswers,
      score,
      totalPoints: quiz.totalPoints,
      percentage: Math.round(percentage),
      timeTaken,
      passed
    });

    // Update user stats
    const user = await User.findById(req.user.id);
    const totalQuizzes = user.stats.totalQuizzes + 1;
    const currentAverage = user.stats.averageQuizScore || 0;
    const newAverage = ((currentAverage * user.stats.totalQuizzes) + percentage) / totalQuizzes;

    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.totalQuizzes': 1 },
      $set: { 'stats.averageQuizScore': Math.round(newAverage) }
    });

    // Create history entry
    await History.create({
      user: req.user.id,
      activityType: 'quiz_taken',
      title: `Completed: ${quiz.title}`,
      description: `Score: ${percentage.toFixed(0)}% (${score}/${quiz.totalPoints})`,
      relatedQuiz: quiz._id,
      relatedQuizAttempt: attempt._id,
      metadata: {
        score,
        percentage: Math.round(percentage),
        passed
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Quiz submitted successfully',
      data: { attempt }
    });
  } catch (error) {
    console.error('Submit quiz error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error submitting quiz',
      error: error.message
    });
  }
};

// @desc    Get quiz attempts
// @route   GET /api/quiz/:id/attempts
// @access  Private
export const getQuizAttempts = async (req, res) => {
  try {
    const attempts = await QuizAttempt.find({
      user: req.user.id,
      quiz: req.params.id
    }).sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: attempts.length,
      data: { attempts }
    });
  } catch (error) {
    console.error('Get attempts error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching attempts',
      error: error.message
    });
  }
};

// @desc    Delete quiz
// @route   DELETE /api/quiz/:id
// @access  Private
export const deleteQuiz = async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);

    if (!quiz) {
      return res.status(404).json({
        status: 'error',
        message: 'Quiz not found'
      });
    }

    // Check ownership
    if (quiz.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this quiz'
      });
    }

    await quiz.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'Quiz deleted successfully'
    });
  } catch (error) {
    console.error('Delete quiz error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting quiz',
      error: error.message
    });
  }
};
