import History from '../models/History.js';

// @desc    Get user history
// @route   GET /api/history
// @access  Private
export const getHistory = async (req, res) => {
  try {
    const { activityType, search, sort = '-createdAt', limit = 50 } = req.query;

    let query = { user: req.user.id };

    // Filter by activity type
    if (activityType && activityType !== 'all') {
      query.activityType = activityType;
    }

    // Search by title or description
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { description: { $regex: search, $options: 'i' } }
      ];
    }

    const history = await History.find(query)
      .populate('relatedNote', 'title category')
      .populate('relatedSummary', 'summaryType')
      .populate('relatedQuiz', 'title difficulty')
      .sort(sort)
      .limit(parseInt(limit));

    res.status(200).json({
      status: 'success',
      results: history.length,
      data: { history }
    });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching history',
      error: error.message
    });
  }
};

// @desc    Get single history item
// @route   GET /api/history/:id
// @access  Private
export const getHistoryItem = async (req, res) => {
  try {
    const historyItem = await History.findById(req.params.id)
      .populate('relatedNote')
      .populate('relatedSummary')
      .populate('relatedQuiz')
      .populate('relatedQuizAttempt');

    if (!historyItem) {
      return res.status(404).json({
        status: 'error',
        message: 'History item not found'
      });
    }

    // Check ownership
    if (historyItem.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this history item'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { historyItem }
    });
  } catch (error) {
    console.error('Get history item error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching history item',
      error: error.message
    });
  }
};

// @desc    Delete history item
// @route   DELETE /api/history/:id
// @access  Private
export const deleteHistoryItem = async (req, res) => {
  try {
    const historyItem = await History.findById(req.params.id);

    if (!historyItem) {
      return res.status(404).json({
        status: 'error',
        message: 'History item not found'
      });
    }

    // Check ownership
    if (historyItem.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this history item'
      });
    }

    await historyItem.deleteOne();

    res.status(200).json({
      status: 'success',
      message: 'History item deleted successfully'
    });
  } catch (error) {
    console.error('Delete history item error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting history item',
      error: error.message
    });
  }
};

// @desc    Clear all history
// @route   DELETE /api/history
// @access  Private
export const clearHistory = async (req, res) => {
  try {
    await History.deleteMany({ user: req.user.id });

    res.status(200).json({
      status: 'success',
      message: 'History cleared successfully'
    });
  } catch (error) {
    console.error('Clear history error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error clearing history',
      error: error.message
    });
  }
};

// @desc    Get history statistics
// @route   GET /api/history/stats
// @access  Private
export const getHistoryStats = async (req, res) => {
  try {
    const stats = await History.aggregate([
      { $match: { user: req.user._id } },
      {
        $group: {
          _id: '$activityType',
          count: { $sum: 1 }
        }
      }
    ]);

    const formattedStats = {
      note_upload: 0,
      summary_generated: 0,
      quiz_taken: 0,
      quiz_created: 0
    };

    stats.forEach(stat => {
      formattedStats[stat._id] = stat.count;
    });

    res.status(200).json({
      status: 'success',
      data: { stats: formattedStats }
    });
  } catch (error) {
    console.error('Get history stats error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching history statistics',
      error: error.message
    });
  }
};
