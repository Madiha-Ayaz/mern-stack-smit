import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  Brain,
  Plus,
  Play,
  Clock,
  Award,
  TrendingUp,
  FileText,
  Trash2,
} from 'lucide-react';
import { quizService, notesService } from '../services/apiService';
import toast from 'react-hot-toast';

const Quiz = () => {
  const navigate = useNavigate();
  const [quizzes, setQuizzes] = useState([]);
  const [notes, setNotes] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [formData, setFormData] = useState({
    noteId: '',
    difficulty: 'medium',
    numberOfQuestions: 10,
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      const [quizzesRes, notesRes] = await Promise.all([
        quizService.getQuizzes(),
        notesService.getNotes(),
      ]);

      setQuizzes(quizzesRes.data.quizzes);
      setNotes(notesRes.data.notes);
    } catch (error) {
      toast.error('Failed to load quizzes');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerate = async (e) => {
    e.preventDefault();
    setGenerating(true);

    try {
      const response = await quizService.generate(formData);
      setQuizzes([response.data.quiz, ...quizzes]);
      setShowCreateModal(false);
      toast.success('Quiz generated successfully! 🎉');
      navigate(`/quiz/${response.data.quiz._id}`);
    } catch (error) {
      toast.error(error.response?.data?.message || 'Failed to generate quiz');
    } finally {
      setGenerating(false);
    }
  };

  const handleDelete = async (id, title) => {
    if (!confirm(`Delete "${title}"?`)) return;

    try {
      await quizService.deleteQuiz(id);
      setQuizzes(quizzes.filter((q) => q._id !== id));
      toast.success('Quiz deleted');
    } catch (error) {
      toast.error('Failed to delete quiz');
    }
  };

  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-400 bg-green-500/20';
      case 'medium':
        return 'text-yellow-400 bg-yellow-500/20';
      case 'hard':
        return 'text-red-400 bg-red-500/20';
      default:
        return 'text-gray-400 bg-gray-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading quizzes...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex flex-col md:flex-row md:items-center md:justify-between gap-4"
      >
        <div>
          <h1 className="text-4xl font-bold gradient-text mb-2">AI Quizzes</h1>
          <p className="text-gray-400">Test your knowledge with AI-generated quizzes</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="btn-primary whitespace-nowrap"
        >
          <Plus className="w-5 h-5 inline mr-2" />
          Generate Quiz
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-purple-500/20 rounded-lg">
              <Brain className="w-6 h-6 text-purple-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Total Quizzes</p>
              <p className="text-2xl font-bold text-white">{quizzes.length}</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-green-500/20 rounded-lg">
              <Award className="w-6 h-6 text-green-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Avg Score</p>
              <p className="text-2xl font-bold text-white">--</p>
            </div>
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card"
        >
          <div className="flex items-center gap-3">
            <div className="p-3 bg-blue-500/20 rounded-lg">
              <TrendingUp className="w-6 h-6 text-blue-400" />
            </div>
            <div>
              <p className="text-gray-400 text-sm">Completion Rate</p>
              <p className="text-2xl font-bold text-white">--</p>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Quizzes Grid */}
      {quizzes.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {quizzes.map((quiz, index) => (
            <motion.div
              key={quiz._id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card card-hover group"
            >
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex items-center gap-2">
                  <div className="p-2 bg-purple-500/20 rounded-lg">
                    <Brain className="w-5 h-5 text-purple-400" />
                  </div>
                  <span
                    className={`text-xs px-2 py-1 rounded-full ${getDifficultyColor(
                      quiz.difficulty
                    )}`}
                  >
                    {quiz.difficulty}
                  </span>
                </div>
                <button
                  onClick={() => handleDelete(quiz._id, quiz.title)}
                  className="p-2 glass rounded-lg hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100"
                >
                  <Trash2 className="w-4 h-4 text-red-400" />
                </button>
              </div>

              {/* Content */}
              <h3 className="text-lg font-semibold text-white mb-2 line-clamp-2">
                {quiz.title}
              </h3>

              {/* Stats */}
              <div className="flex items-center gap-4 mb-4 text-sm text-gray-400">
                <div className="flex items-center gap-1">
                  <FileText className="w-4 h-4" />
                  {quiz.totalQuestions} questions
                </div>
                <div className="flex items-center gap-1">
                  <Clock className="w-4 h-4" />
                  {quiz.timeLimit} min
                </div>
              </div>

              {/* Note Reference */}
              {quiz.note && (
                <p className="text-xs text-gray-500 mb-4">
                  Based on: {quiz.note.title}
                </p>
              )}

              {/* Action Button */}
              <button
                onClick={() => navigate(`/quiz/${quiz._id}`)}
                className="w-full btn-primary flex items-center justify-center gap-2"
              >
                <Play className="w-4 h-4" />
                Start Quiz
              </button>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card text-center py-16"
        >
          <Brain className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No quizzes yet</h3>
          <p className="text-gray-400 mb-6">
            Generate your first AI quiz from your study notes
          </p>
          <button onClick={() => setShowCreateModal(true)} className="btn-primary">
            Generate Quiz
          </button>
        </motion.div>
      )}

      {/* Create Quiz Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="card max-w-md w-full"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Generate AI Quiz</h2>

            <form onSubmit={handleGenerate} className="space-y-4">
              {/* Select Note */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Select Note
                </label>
                <select
                  value={formData.noteId}
                  onChange={(e) => setFormData({ ...formData, noteId: e.target.value })}
                  className="input"
                  required
                >
                  <option value="">Choose a note...</option>
                  {notes.map((note) => (
                    <option key={note._id} value={note._id}>
                      {note.title}
                    </option>
                  ))}
                </select>
              </div>

              {/* Difficulty */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Difficulty
                </label>
                <div className="grid grid-cols-3 gap-2">
                  {['easy', 'medium', 'hard'].map((diff) => (
                    <button
                      key={diff}
                      type="button"
                      onClick={() => setFormData({ ...formData, difficulty: diff })}
                      className={`p-3 rounded-lg capitalize transition-all ${
                        formData.difficulty === diff
                          ? 'bg-purple-500/30 border-2 border-purple-500'
                          : 'glass hover:bg-white/10'
                      }`}
                    >
                      {diff}
                    </button>
                  ))}
                </div>
              </div>

              {/* Number of Questions */}
              <div>
                <label className="block text-sm font-medium text-gray-300 mb-2">
                  Number of Questions
                </label>
                <input
                  type="number"
                  min="5"
                  max="20"
                  value={formData.numberOfQuestions}
                  onChange={(e) =>
                    setFormData({ ...formData, numberOfQuestions: parseInt(e.target.value) })
                  }
                  className="input"
                />
              </div>

              {/* Buttons */}
              <div className="flex gap-3 pt-4">
                <button
                  type="button"
                  onClick={() => setShowCreateModal(false)}
                  className="flex-1 btn-secondary"
                  disabled={generating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 btn-primary disabled:opacity-50"
                  disabled={generating}
                >
                  {generating ? 'Generating...' : 'Generate'}
                </button>
              </div>
            </form>
          </motion.div>
        </div>
      )}
    </div>
  );
};

export default Quiz;
