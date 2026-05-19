import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  History as HistoryIcon,
  FileText,
  Brain,
  Trash2,
  Search,
  Filter,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import { historyService } from '../services/apiService';
import toast from 'react-hot-toast';

const History = () => {
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [stats, setStats] = useState({});

  useEffect(() => {
    fetchHistory();
    fetchStats();
  }, [filterType]);

  const fetchHistory = async () => {
    try {
      const params = {
        activityType: filterType !== 'all' ? filterType : undefined,
        limit: 50,
      };
      const response = await historyService.getHistory(params);
      setHistory(response.data.history);
    } catch (error) {
      toast.error('Failed to load history');
    } finally {
      setLoading(false);
    }
  };

  const fetchStats = async () => {
    try {
      const response = await historyService.getStats();
      setStats(response.data.stats);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this history item?')) return;

    try {
      await historyService.deleteHistoryItem(id);
      setHistory(history.filter((item) => item._id !== id));
      toast.success('History item deleted');
    } catch (error) {
      toast.error('Failed to delete history item');
    }
  };

  const handleClearAll = async () => {
    if (!confirm('Clear all history? This cannot be undone.')) return;

    try {
      await historyService.clearHistory();
      setHistory([]);
      toast.success('History cleared');
    } catch (error) {
      toast.error('Failed to clear history');
    }
  };

  const filteredHistory = history.filter((item) =>
    item.title.toLowerCase().includes(searchTerm.toLowerCase())
  );

  const getActivityIcon = (type) => {
    switch (type) {
      case 'note_upload':
        return <FileText className="w-5 h-5 text-blue-400" />;
      case 'summary_generated':
        return <Brain className="w-5 h-5 text-purple-400" />;
      case 'quiz_taken':
        return <TrendingUp className="w-5 h-5 text-green-400" />;
      case 'quiz_created':
        return <Brain className="w-5 h-5 text-orange-400" />;
      default:
        return <HistoryIcon className="w-5 h-5 text-gray-400" />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'note_upload':
        return 'bg-blue-500/20';
      case 'summary_generated':
        return 'bg-purple-500/20';
      case 'quiz_taken':
        return 'bg-green-500/20';
      case 'quiz_created':
        return 'bg-orange-500/20';
      default:
        return 'bg-gray-500/20';
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading history...</p>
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
          <h1 className="text-4xl font-bold gradient-text mb-2">Activity History</h1>
          <p className="text-gray-400">Track your learning journey</p>
        </div>
        <button onClick={handleClearAll} className="btn-secondary text-red-400">
          <Trash2 className="w-5 h-5 inline mr-2" />
          Clear All
        </button>
      </motion.div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="card text-center"
        >
          <div className="w-10 h-10 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <FileText className="w-5 h-5 text-blue-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.note_upload || 0}</p>
          <p className="text-xs text-gray-400">Notes Uploaded</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <div className="w-10 h-10 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <Brain className="w-5 h-5 text-purple-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.summary_generated || 0}</p>
          <p className="text-xs text-gray-400">Summaries</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card text-center"
        >
          <div className="w-10 h-10 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <TrendingUp className="w-5 h-5 text-green-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.quiz_taken || 0}</p>
          <p className="text-xs text-gray-400">Quizzes Taken</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card text-center"
        >
          <div className="w-10 h-10 bg-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-2">
            <Brain className="w-5 h-5 text-orange-400" />
          </div>
          <p className="text-2xl font-bold text-white">{stats.quiz_created || 0}</p>
          <p className="text-xs text-gray-400">Quizzes Created</p>
        </motion.div>
      </div>

      {/* Filters */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.5 }}
        className="card"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder="Search history..."
              className="input pl-11"
            />
          </div>

          {/* Filter */}
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
            <select
              value={filterType}
              onChange={(e) => setFilterType(e.target.value)}
              className="input pl-11"
            >
              <option value="all">All Activities</option>
              <option value="note_upload">Notes Uploaded</option>
              <option value="summary_generated">Summaries Generated</option>
              <option value="quiz_taken">Quizzes Taken</option>
              <option value="quiz_created">Quizzes Created</option>
            </select>
          </div>
        </div>
      </motion.div>

      {/* History Timeline */}
      {filteredHistory.length > 0 ? (
        <div className="space-y-4">
          {filteredHistory.map((item, index) => (
            <motion.div
              key={item._id}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className="card card-hover group"
            >
              <div className="flex items-start gap-4">
                {/* Icon */}
                <div className={`p-3 rounded-lg ${getActivityColor(item.activityType)}`}>
                  {getActivityIcon(item.activityType)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex-1">
                      <h3 className="text-white font-semibold mb-1">{item.title}</h3>
                      <p className="text-sm text-gray-400 mb-2">{item.description}</p>
                      <div className="flex items-center gap-2 text-xs text-gray-500">
                        <Calendar className="w-3 h-3" />
                        {new Date(item.createdAt).toLocaleString()}
                      </div>
                    </div>

                    {/* Delete Button */}
                    <button
                      onClick={() => handleDelete(item._id)}
                      className="p-2 glass rounded-lg hover:bg-red-500/20 transition-all opacity-0 group-hover:opacity-100"
                    >
                      <Trash2 className="w-4 h-4 text-red-400" />
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="card text-center py-16"
        >
          <HistoryIcon className="w-20 h-20 text-gray-600 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-white mb-2">No history yet</h3>
          <p className="text-gray-400">
            {searchTerm
              ? 'No matching activities found'
              : 'Your learning activities will appear here'}
          </p>
        </motion.div>
      )}
    </div>
  );
};

export default History;
