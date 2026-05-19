import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  User,
  Mail,
  Calendar,
  Award,
  Target,
  TrendingUp,
  Edit2,
  Camera,
  Save,
  X,
  Flame,
  Clock,
  Brain,
  FileText,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { profileService } from '../services/apiService';
import toast from 'react-hot-toast';

const Profile = () => {
  const { user, updateUser } = useAuth();
  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: user?.name || '',
    bio: user?.bio || '',
    dailyGoal: user?.dailyGoal || 60,
  });
  const [stats, setStats] = useState(null);

  useEffect(() => {
    fetchStats();
  }, []);

  const fetchStats = async () => {
    try {
      const response = await profileService.getStats();
      setStats(response.data);
    } catch (error) {
      console.error('Failed to load stats:', error);
    }
  };

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    try {
      const response = await profileService.updateProfile(formData);
      updateUser(response.data.user);
      setEditing(false);
      toast.success('Profile updated successfully!');
    } catch (error) {
      toast.error('Failed to update profile');
    } finally {
      setLoading(false);
    }
  };

  const handleAvatarUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const formData = new FormData();
    formData.append('avatar', file);

    try {
      const response = await profileService.uploadAvatar(formData);
      updateUser({ ...user, avatar: response.data.avatar });
      toast.success('Avatar updated!');
    } catch (error) {
      toast.error('Failed to upload avatar');
    }
  };

  const achievements = [
    { name: 'First Note', icon: '📝', unlocked: user?.stats?.totalNotes > 0 },
    { name: 'Quiz Master', icon: '🎯', unlocked: user?.stats?.totalQuizzes >= 5 },
    { name: 'Week Streak', icon: '🔥', unlocked: user?.studyStreak >= 7 },
    { name: 'AI Explorer', icon: '🤖', unlocked: user?.stats?.totalSummaries >= 10 },
    { name: 'Perfect Score', icon: '💯', unlocked: user?.stats?.averageQuizScore === 100 },
    { name: 'Dedicated Learner', icon: '⭐', unlocked: user?.stats?.totalNotes >= 20 },
  ];

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center"
      >
        <h1 className="text-4xl font-bold gradient-text mb-2">My Profile</h1>
        <p className="text-gray-400">Manage your account and track your progress</p>
      </motion.div>

      {/* Profile Card */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="card bg-gradient-to-r from-blue-600/20 to-purple-600/20 border border-blue-500/30"
      >
        <div className="flex flex-col md:flex-row items-center gap-6">
          {/* Avatar */}
          <div className="relative group">
            <div className="w-32 h-32 rounded-full bg-gradient-to-r from-purple-600 to-pink-600 flex items-center justify-center text-4xl font-bold text-white">
              {user?.name?.charAt(0).toUpperCase()}
            </div>
            <label className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-full opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
              <Camera className="w-8 h-8 text-white" />
              <input
                type="file"
                accept="image/*"
                onChange={handleAvatarUpload}
                className="hidden"
              />
            </label>
          </div>

          {/* Info */}
          <div className="flex-1 text-center md:text-left">
            {!editing ? (
              <>
                <h2 className="text-3xl font-bold text-white mb-2">{user?.name}</h2>
                <p className="text-gray-300 mb-4">{user?.bio || 'No bio yet'}</p>
                <div className="flex flex-wrap gap-4 justify-center md:justify-start">
                  <div className="flex items-center gap-2 px-3 py-1 glass rounded-lg">
                    <Mail className="w-4 h-4 text-blue-400" />
                    <span className="text-sm text-gray-300">{user?.email}</span>
                  </div>
                  <div className="flex items-center gap-2 px-3 py-1 glass rounded-lg">
                    <Calendar className="w-4 h-4 text-purple-400" />
                    <span className="text-sm text-gray-300">
                      Joined {new Date(user?.createdAt).toLocaleDateString()}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-4">
                <input
                  type="text"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  className="input"
                  placeholder="Your name"
                />
                <textarea
                  name="bio"
                  value={formData.bio}
                  onChange={handleChange}
                  className="input min-h-[80px] resize-none"
                  placeholder="Tell us about yourself..."
                />
                <div>
                  <label className="block text-sm text-gray-400 mb-2">
                    Daily Study Goal (minutes)
                  </label>
                  <input
                    type="number"
                    name="dailyGoal"
                    value={formData.dailyGoal}
                    onChange={handleChange}
                    className="input"
                    min="15"
                    max="480"
                  />
                </div>
                <div className="flex gap-3">
                  <button type="submit" disabled={loading} className="btn-primary">
                    <Save className="w-4 h-4 inline mr-2" />
                    Save
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditing(false)}
                    className="btn-secondary"
                  >
                    <X className="w-4 h-4 inline mr-2" />
                    Cancel
                  </button>
                </div>
              </form>
            )}
          </div>

          {/* Edit Button */}
          {!editing && (
            <button
              onClick={() => setEditing(true)}
              className="btn-secondary"
            >
              <Edit2 className="w-4 h-4 inline mr-2" />
              Edit Profile
            </button>
          )}
        </div>
      </motion.div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.2 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-orange-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Flame className="w-6 h-6 text-orange-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{user?.studyStreak || 0}</p>
          <p className="text-sm text-gray-400">Day Streak</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-blue-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <FileText className="w-6 h-6 text-blue-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{user?.stats?.totalNotes || 0}</p>
          <p className="text-sm text-gray-400">Notes</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.4 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-purple-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <Brain className="w-6 h-6 text-purple-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">{user?.stats?.totalQuizzes || 0}</p>
          <p className="text-sm text-gray-400">Quizzes</p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="card text-center"
        >
          <div className="w-12 h-12 bg-green-500/20 rounded-lg flex items-center justify-center mx-auto mb-3">
            <TrendingUp className="w-6 h-6 text-green-400" />
          </div>
          <p className="text-3xl font-bold text-white mb-1">
            {user?.stats?.averageQuizScore || 0}%
          </p>
          <p className="text-sm text-gray-400">Avg Score</p>
        </motion.div>
      </div>

      {/* Daily Goal Progress */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.6 }}
        className="card"
      >
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Target className="w-6 h-6 text-blue-400" />
            <h3 className="text-xl font-bold text-white">Daily Goal</h3>
          </div>
          <span className="text-gray-400">{user?.dailyGoal || 60} minutes</span>
        </div>
        <div className="w-full h-4 bg-gray-700 rounded-full overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-purple-500"
            style={{ width: '0%' }}
          />
        </div>
        <p className="text-sm text-gray-400 mt-2">Start studying to track your progress!</p>
      </motion.div>

      {/* Achievements */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.7 }}
        className="card"
      >
        <div className="flex items-center gap-3 mb-6">
          <Award className="w-6 h-6 text-yellow-400" />
          <h3 className="text-xl font-bold text-white">Achievements</h3>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {achievements.map((achievement, index) => (
            <motion.div
              key={achievement.name}
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.8 + index * 0.1 }}
              className={`p-4 rounded-lg text-center transition-all ${
                achievement.unlocked
                  ? 'glass border-2 border-yellow-500/30 hover:border-yellow-500/50'
                  : 'bg-gray-800/50 opacity-50'
              }`}
            >
              <div className="text-4xl mb-2">{achievement.icon}</div>
              <p className="text-xs text-gray-300 font-medium">{achievement.name}</p>
              {achievement.unlocked && (
                <p className="text-xs text-yellow-400 mt-1">Unlocked!</p>
              )}
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
};

export default Profile;
