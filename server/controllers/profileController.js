import User from '../models/User.js';
import cloudinary from '../config/cloudinary.js';
import { generateMotivationalMessage } from '../services/geminiService.js';

// @desc    Get user profile
// @route   GET /api/profile
// @access  Private
export const getProfile = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      status: 'success',
      data: {
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          avatar: user.avatar,
          bio: user.bio,
          studyStreak: user.studyStreak,
          totalStudyTime: user.totalStudyTime,
          achievements: user.achievements,
          dailyGoal: user.dailyGoal,
          stats: user.stats,
          preferences: user.preferences,
          createdAt: user.createdAt
        }
      }
    });
  } catch (error) {
    console.error('Get profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching profile',
      error: error.message
    });
  }
};

// @desc    Update user profile
// @route   PUT /api/profile
// @access  Private
export const updateProfile = async (req, res) => {
  try {
    const { name, bio, dailyGoal } = req.body;

    const user = await User.findById(req.user.id);

    if (name) user.name = name;
    if (bio !== undefined) user.bio = bio;
    if (dailyGoal) user.dailyGoal = dailyGoal;

    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Profile updated successfully',
      data: { user }
    });
  } catch (error) {
    console.error('Update profile error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating profile',
      error: error.message
    });
  }
};

// @desc    Upload avatar
// @route   POST /api/profile/avatar
// @access  Private
export const uploadAvatar = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'Please upload an image'
      });
    }

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'studybuddy/avatars',
      width: 300,
      height: 300,
      crop: 'fill'
    });

    // Update user avatar
    const user = await User.findByIdAndUpdate(
      req.user.id,
      { avatar: result.secure_url },
      { new: true }
    );

    res.status(200).json({
      status: 'success',
      message: 'Avatar updated successfully',
      data: { avatar: user.avatar }
    });
  } catch (error) {
    console.error('Upload avatar error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error uploading avatar',
      error: error.message
    });
  }
};

// @desc    Update preferences
// @route   PUT /api/profile/preferences
// @access  Private
export const updatePreferences = async (req, res) => {
  try {
    const { darkMode, notifications } = req.body;

    const user = await User.findById(req.user.id);

    if (darkMode !== undefined) user.preferences.darkMode = darkMode;
    if (notifications !== undefined) user.preferences.notifications = notifications;

    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Preferences updated successfully',
      data: { preferences: user.preferences }
    });
  } catch (error) {
    console.error('Update preferences error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating preferences',
      error: error.message
    });
  }
};

// @desc    Get user statistics
// @route   GET /api/profile/stats
// @access  Private
export const getStatistics = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);

    res.status(200).json({
      status: 'success',
      data: {
        stats: user.stats,
        studyStreak: user.studyStreak,
        totalStudyTime: user.totalStudyTime,
        dailyGoal: user.dailyGoal
      }
    });
  } catch (error) {
    console.error('Get statistics error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching statistics',
      error: error.message
    });
  }
};

// @desc    Get motivational message
// @route   GET /api/profile/motivation
// @access  Private
export const getMotivation = async (req, res) => {
  try {
    const user = await User.findById(req.user.id);
    const message = await generateMotivationalMessage(user.name, user.studyStreak);

    res.status(200).json({
      status: 'success',
      data: { message }
    });
  } catch (error) {
    console.error('Get motivation error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error generating motivation',
      error: error.message
    });
  }
};

// @desc    Add achievement
// @route   POST /api/profile/achievement
// @access  Private
export const addAchievement = async (req, res) => {
  try {
    const { name, icon } = req.body;

    const user = await User.findById(req.user.id);

    // Check if achievement already exists
    const exists = user.achievements.some(a => a.name === name);
    if (exists) {
      return res.status(400).json({
        status: 'error',
        message: 'Achievement already unlocked'
      });
    }

    user.achievements.push({
      name,
      icon,
      unlockedAt: new Date()
    });

    await user.save();

    res.status(200).json({
      status: 'success',
      message: 'Achievement unlocked!',
      data: { achievements: user.achievements }
    });
  } catch (error) {
    console.error('Add achievement error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error adding achievement',
      error: error.message
    });
  }
};
