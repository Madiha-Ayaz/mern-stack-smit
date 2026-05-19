import Summary from '../models/Summary.js';
import Notes from '../models/Notes.js';
import User from '../models/User.js';
import History from '../models/History.js';
import { generateSummary, extractKeywords } from '../services/geminiService.js';

// @desc    Generate AI summary
// @route   POST /api/summary/generate
// @access  Private
export const generateAISummary = async (req, res) => {
  try {
    const { noteId, summaryType = 'detailed' } = req.body;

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
        message: 'Note does not have enough text content for summary generation'
      });
    }

    // Generate summary using Gemini AI
    const summaryContent = await generateSummary(note.extractedText, summaryType);

    // Extract keywords
    const keywords = await extractKeywords(note.extractedText);

    // Extract main topics (first 5 keywords)
    const mainTopics = keywords.slice(0, 5);

    // Create summary
    const summary = await Summary.create({
      user: req.user.id,
      note: noteId,
      summaryType,
      content: summaryContent,
      keywords,
      mainTopics,
      wordCount: summaryContent.split(' ').length
    });

    // Update note
    note.summaryGenerated = true;
    await note.save();

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.totalSummaries': 1 }
    });

    // Create history entry
    await History.create({
      user: req.user.id,
      activityType: 'summary_generated',
      title: `Generated ${summaryType} summary`,
      description: `AI summary for: ${note.title}`,
      relatedNote: note._id,
      relatedSummary: summary._id,
      metadata: {
        summaryType,
        wordCount: summary.wordCount
      }
    });

    res.status(201).json({
      status: 'success',
      message: 'Summary generated successfully',
      data: { summary }
    });
  } catch (error) {
    console.error('Generate summary error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error generating summary',
      error: error.message
    });
  }
};

// @desc    Get summaries for a note
// @route   GET /api/summary/note/:noteId
// @access  Private
export const getNoteSummaries = async (req, res) => {
  try {
    const { noteId } = req.params;

    const summaries = await Summary.find({
      user: req.user.id,
      note: noteId
    }).sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: summaries.length,
      data: { summaries }
    });
  } catch (error) {
    console.error('Get summaries error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching summaries',
      error: error.message
    });
  }
};

// @desc    Get all user summaries
// @route   GET /api/summary
// @access  Private
export const getAllSummaries = async (req, res) => {
  try {
    const summaries = await Summary.find({ user: req.user.id })
      .populate('note', 'title category')
      .sort('-createdAt');

    res.status(200).json({
      status: 'success',
      results: summaries.length,
      data: { summaries }
    });
  } catch (error) {
    console.error('Get all summaries error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching summaries',
      error: error.message
    });
  }
};

// @desc    Get single summary
// @route   GET /api/summary/:id
// @access  Private
export const getSummary = async (req, res) => {
  try {
    const summary = await Summary.findById(req.params.id).populate('note', 'title category fileUrl');

    if (!summary) {
      return res.status(404).json({
        status: 'error',
        message: 'Summary not found'
      });
    }

    // Check ownership
    if (summary.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to access this summary'
      });
    }

    res.status(200).json({
      status: 'success',
      data: { summary }
    });
  } catch (error) {
    console.error('Get summary error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching summary',
      error: error.message
    });
  }
};

// @desc    Delete summary
// @route   DELETE /api/summary/:id
// @access  Private
export const deleteSummary = async (req, res) => {
  try {
    const summary = await Summary.findById(req.params.id);

    if (!summary) {
      return res.status(404).json({
        status: 'error',
        message: 'Summary not found'
      });
    }

    // Check ownership
    if (summary.user.toString() !== req.user.id) {
      return res.status(403).json({
        status: 'error',
        message: 'Not authorized to delete this summary'
      });
    }

    await summary.deleteOne();

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.totalSummaries': -1 }
    });

    res.status(200).json({
      status: 'success',
      message: 'Summary deleted successfully'
    });
  } catch (error) {
    console.error('Delete summary error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting summary',
      error: error.message
    });
  }
};
