import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useParams, useNavigate } from 'react-router-dom';
import {
  Clock,
  CheckCircle,
  XCircle,
  ArrowLeft,
  ArrowRight,
  Flag,
  Brain,
  Award,
  TrendingUp,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { quizService } from '../services/apiService';
import toast from 'react-hot-toast';

const QuizTake = () => {
  const { quizId } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [loading, setLoading] = useState(true);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeLeft, setTimeLeft] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);
  const [startTime] = useState(Date.now());

  useEffect(() => {
    fetchQuiz();
  }, [quizId]);

  useEffect(() => {
    if (timeLeft > 0 && !submitted) {
      const timer = setTimeout(() => setTimeLeft(timeLeft - 1), 1000);
      return () => clearTimeout(timer);
    } else if (timeLeft === 0 && quiz && !submitted) {
      handleSubmit();
    }
  }, [timeLeft, submitted]);

  const fetchQuiz = async () => {
    try {
      const response = await quizService.getQuiz(quizId);
      setQuiz(response.data.quiz);
      setTimeLeft(response.data.quiz.timeLimit * 60);
    } catch (error) {
      toast.error('Failed to load quiz');
      navigate('/quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (questionId, answer) => {
    setAnswers({ ...answers, [questionId]: answer });
  };

  const handleSubmit = async () => {
    const timeTaken = Math.floor((Date.now() - startTime) / 1000);

    const formattedAnswers = quiz.questions.map((q) => ({
      questionId: q._id,
      userAnswer: answers[q._id] || '',
    }));

    try {
      const response = await quizService.submitQuiz(quizId, {
        answers: formattedAnswers,
        timeTaken,
      });

      setResult(response.data.attempt);
      setSubmitted(true);

      // Celebration effect
      if (response.data.attempt.passed) {
        confetti({
          particleCount: 100,
          spread: 70,
          origin: { y: 0.6 },
        });
      }

      toast.success('Quiz submitted!');
    } catch (error) {
      toast.error('Failed to submit quiz');
    }
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  const getAnswerStatus = (questionId) => {
    if (!result) return null;
    const answer = result.answers.find((a) => a.questionId === questionId);
    return answer?.isCorrect;
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading quiz...</p>
        </div>
      </div>
    );
  }

  if (submitted && result) {
    return (
      <div className="max-w-4xl mx-auto space-y-6">
        {/* Results Header */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="card text-center bg-gradient-to-r from-purple-600/20 to-pink-600/20 border border-purple-500/30"
        >
          <div className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 mb-4">
            <Award className="w-10 h-10 text-white" />
          </div>
          <h1 className="text-4xl font-bold gradient-text mb-2">
            {result.passed ? 'Congratulations! 🎉' : 'Quiz Complete'}
          </h1>
          <p className="text-gray-300 text-lg">
            You scored {result.percentage}% ({result.score}/{result.totalPoints} points)
          </p>
        </motion.div>

        {/* Stats */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="card text-center"
          >
            <TrendingUp className="w-8 h-8 text-blue-400 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Score</p>
            <p className="text-3xl font-bold text-white">{result.percentage}%</p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="card text-center"
          >
            <CheckCircle className="w-8 h-8 text-green-400 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Correct</p>
            <p className="text-3xl font-bold text-white">
              {result.answers.filter((a) => a.isCorrect).length}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="card text-center"
          >
            <Clock className="w-8 h-8 text-purple-400 mx-auto mb-2" />
            <p className="text-gray-400 text-sm">Time Taken</p>
            <p className="text-3xl font-bold text-white">{formatTime(result.timeTaken)}</p>
          </motion.div>
        </div>

        {/* Review Answers */}
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-white">Review Answers</h2>
          {quiz.questions.map((question, index) => {
            const userAnswer = result.answers.find((a) => a.questionId === question._id);
            const isCorrect = userAnswer?.isCorrect;

            return (
              <motion.div
                key={question._id}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className={`card ${
                  isCorrect
                    ? 'border-2 border-green-500/30 bg-green-500/5'
                    : 'border-2 border-red-500/30 bg-red-500/5'
                }`}
              >
                <div className="flex items-start gap-3 mb-4">
                  {isCorrect ? (
                    <CheckCircle className="w-6 h-6 text-green-400 flex-shrink-0 mt-1" />
                  ) : (
                    <XCircle className="w-6 h-6 text-red-400 flex-shrink-0 mt-1" />
                  )}
                  <div className="flex-1">
                    <p className="text-white font-semibold mb-2">
                      {index + 1}. {question.question}
                    </p>

                    {question.type === 'mcq' && (
                      <div className="space-y-2">
                        {question.options.map((option, i) => (
                          <div
                            key={i}
                            className={`p-3 rounded-lg ${
                              option === question.correctAnswer
                                ? 'bg-green-500/20 border border-green-500/50'
                                : option === userAnswer?.userAnswer
                                ? 'bg-red-500/20 border border-red-500/50'
                                : 'glass'
                            }`}
                          >
                            <p className="text-gray-300">{option}</p>
                          </div>
                        ))}
                      </div>
                    )}

                    {question.explanation && (
                      <div className="mt-3 p-3 glass rounded-lg">
                        <p className="text-sm text-gray-400 mb-1">Explanation:</p>
                        <p className="text-sm text-gray-300">{question.explanation}</p>
                      </div>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>

        {/* Actions */}
        <div className="flex gap-4">
          <button onClick={() => navigate('/quiz')} className="flex-1 btn-secondary">
            Back to Quizzes
          </button>
          <button onClick={() => window.location.reload()} className="flex-1 btn-primary">
            Retake Quiz
          </button>
        </div>
      </div>
    );
  }

  const question = quiz.questions[currentQuestion];
  const progress = ((currentQuestion + 1) / quiz.questions.length) * 100;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center justify-between"
      >
        <button
          onClick={() => navigate('/quiz')}
          className="p-2 glass rounded-lg hover:bg-white/10 transition-all"
        >
          <ArrowLeft className="w-5 h-5" />
        </button>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2 px-4 py-2 glass rounded-lg">
            <Clock className="w-5 h-5 text-blue-400" />
            <span className="text-white font-semibold">{formatTime(timeLeft)}</span>
          </div>
          <button
            onClick={handleSubmit}
            className="btn-primary flex items-center gap-2"
          >
            <Flag className="w-5 h-5" />
            Submit
          </button>
        </div>
      </motion.div>

      {/* Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-2">
          <p className="text-gray-400">
            Question {currentQuestion + 1} of {quiz.questions.length}
          </p>
          <p className="text-gray-400">{Math.round(progress)}% Complete</p>
        </div>
        <div className="w-full h-2 bg-gray-700 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${progress}%` }}
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
          />
        </div>
      </motion.div>

      {/* Question */}
      <AnimatePresence mode="wait">
        <motion.div
          key={currentQuestion}
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -20 }}
          className="card"
        >
          <div className="flex items-start gap-3 mb-6">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <div className="flex-1">
              <p className="text-2xl font-bold text-white mb-2">{question.question}</p>
              <p className="text-sm text-gray-400">
                {question.type === 'mcq' ? 'Multiple Choice' : 'True/False'}
              </p>
            </div>
          </div>

          {/* Options */}
          <div className="space-y-3">
            {question.options.map((option, index) => (
              <button
                key={index}
                onClick={() => handleAnswer(question._id, option)}
                className={`w-full p-4 rounded-lg text-left transition-all ${
                  answers[question._id] === option
                    ? 'bg-purple-500/30 border-2 border-purple-500'
                    : 'glass hover:bg-white/10 border-2 border-transparent'
                }`}
              >
                <p className="text-white font-medium">{option}</p>
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>

      {/* Navigation */}
      <div className="flex gap-4">
        <button
          onClick={() => setCurrentQuestion(Math.max(0, currentQuestion - 1))}
          disabled={currentQuestion === 0}
          className="flex-1 btn-secondary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <ArrowLeft className="w-5 h-5 inline mr-2" />
          Previous
        </button>
        <button
          onClick={() =>
            setCurrentQuestion(Math.min(quiz.questions.length - 1, currentQuestion + 1))
          }
          disabled={currentQuestion === quiz.questions.length - 1}
          className="flex-1 btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Next
          <ArrowRight className="w-5 h-5 inline ml-2" />
        </button>
      </div>
    </div>
  );
};

export default QuizTake;
