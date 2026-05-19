import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import {
  FileText,
  Brain,
  TrendingUp,
  Clock,
  Upload,
  Sparkles,
  Award,
  Target,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { notesService, quizService, historyService } from '../services/apiService';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

const Dashboard = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({
    totalNotes: 0,
    totalSummaries: 0,
    totalQuizzes: 0,
    averageQuizScore: 0,
  });
  const [recentNotes, setRecentNotes] = useState([]);
  const [recentActivity, setRecentActivity] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      const [notesRes, historyRes] = await Promise.all([
        notesService.getNotes({ sort: '-createdAt', limit: 5 }),
        historyService.getHistory({ limit: 5 }),
      ]);

      setRecentNotes(notesRes.data.notes);
      setRecentActivity(historyRes.data.history);
      setStats(user?.stats || {});
    } catch (error) {
      console.error('Failed to fetch dashboard data:', error);
    } finally {
      setLoading(false);
    }
  };

  const chartData = [
    { name: 'Mon', study: 45 },
    { name: 'Tue', study: 52 },
    { name: 'Wed', study: 38 },
    { name: 'Thu', study: 65 },
    { name: 'Fri', study: 48 },
    { name: 'Sat', study: 70 },
    { name: 'Sun', study: 55 },
  ];

  const statCards = [
    {
      icon: FileText,
      label: 'Total Notes',
      value: stats.totalNotes,
      color: 'from-blue-600 to-cyan-600',
      bgColor: 'bg-blue-500/10',
    },
    {
      icon: Brain,
      label: 'AI Summaries',
      value: stats.totalSummaries,
      color: 'from-purple-600 to-pink-600',
      bgColor: 'bg-purple-500/10',
    },
    {
      icon: TrendingUp,
      label: 'Quizzes Taken',
      value: stats.totalQuizzes,
      color: 'from-green-600 to-emerald-600',
      bgColor: 'bg-green-500/10',
    },
    {
      icon: Award,
      label: 'Average Score',
      value: `${stats.averageQuizScore}%`,
      color: 'from-orange-600 to-yellow-600',
      bgColor: 'bg-orange-500/10',
    },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-full">
        <div className="flex flex-col items-center gap-4">
          <div className="w-16 h-16 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-400">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Welcome Section */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="card bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30"
      >
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">
              Welcome back, {user?.name}! 👋
            </h1>
            <p className="text-gray-300">
              Ready to continue your learning journey? Let's make today productive!
            </p>
          </div>
          <div className="hidden md:block">
            <Sparkles className="w-20 h-20 text-purple-400 animate-pulse" />
          </div>
        </div>

        {/* Quick Actions */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <button
            onClick={() => navigate('/upload')}
            className="btn-primary flex items-center justify-center gap-2"
          >
            <Upload className="w-5 h-5" />
            Upload Notes
          </button>
          <button
            onClick={() => navigate('/notes')}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <FileText className="w-5 h-5" />
            View Notes
          </button>
          <button
            onClick={() => navigate('/quiz')}
            className="btn-secondary flex items-center justify-center gap-2"
          >
            <Brain className="w-5 h-5" />
            Take Quiz
          </button>
        </div>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statCards.map((stat, index) => (
          <motion.div
            key={stat.label}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="card card-hover"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-gray-400 text-sm mb-1">{stat.label}</p>
                <p className="text-3xl font-bold text-white">{stat.value}</p>
              </div>
              <div className={`p-3 rounded-lg ${stat.bgColor}`}>
                <stat.icon className={`w-8 h-8 bg-gradient-to-r ${stat.color} bg-clip-text text-transparent`} />
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Charts and Activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Study Progress Chart */}
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.4 }}
          className="card"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-bold text-white">Study Progress</h2>
            <Clock className="w-5 h-5 text-gray-400" />
          </div>
          <ResponsiveContainer width="100%" height={250}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorStudy" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.8} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#374151" />
              <XAxis dataKey="name" stroke="#9ca3af" />
              <YAxis stroke="#9ca3af" />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'rgba(30, 41, 59, 0.95)',
                  border: '1px solid rgba(255, 255, 255, 0.1)',
                  borderRadius: '8px',
                }}
              />
              <Area
                type="monotone"
                dataKey="study"
                stroke="#3b82f6"
                fillOpacity={1}
                fill="url(#colorStudy)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        {/* Recent Activity */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.5 }}
          className="card"
        >
          <h2 className="text-xl font-bold text-white mb-6">Recent Activity</h2>
          <div className="space-y-4">
            {recentActivity.length > 0 ? (
              recentActivity.map((activity) => (
                <div
                  key={activity._id}
                  className="flex items-start gap-3 p-3 glass rounded-lg hover:bg-white/10 transition-all"
                >
                  <div className="w-2 h-2 bg-blue-500 rounded-full mt-2"></div>
                  <div className="flex-1">
                    <p className="text-white font-medium">{activity.title}</p>
                    <p className="text-sm text-gray-400">{activity.description}</p>
                    <p className="text-xs text-gray-500 mt-1">
                      {new Date(activity.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
              ))
            ) : (
              <p className="text-gray-400 text-center py-8">No recent activity</p>
            )}
          </div>
        </motion.div>
      </div>

      {/* Recent Notes */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-white">Recent Notes</h2>
          <button
            onClick={() => navigate('/notes')}
            className="text-blue-400 hover:text-blue-300 text-sm font-medium transition-colors"
          >
            View All →
          </button>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {recentNotes.length > 0 ? (
            recentNotes.map((note) => (
              <div
                key={note._id}
                onClick={() => navigate(`/summary/${note._id}`)}
                className="p-4 glass rounded-lg hover:bg-white/10 transition-all cursor-pointer card-hover"
              >
                <div className="flex items-start justify-between mb-2">
                  <FileText className="w-5 h-5 text-blue-400" />
                  <span className="text-xs px-2 py-1 glass rounded-full text-gray-300">
                    {note.category}
                  </span>
                </div>
                <h3 className="text-white font-semibold mb-1 truncate">{note.title}</h3>
                <p className="text-sm text-gray-400 line-clamp-2">{note.description}</p>
                <p className="text-xs text-gray-500 mt-2">
                  {new Date(note.createdAt).toLocaleDateString()}
                </p>
              </div>
            ))
          ) : (
            <div className="col-span-full text-center py-8">
              <FileText className="w-12 h-12 text-gray-600 mx-auto mb-3" />
              <p className="text-gray-400">No notes yet. Upload your first note!</p>
            </div>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export default Dashboard;
