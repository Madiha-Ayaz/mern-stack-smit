import Notes from '../models/Notes.js';
import User from '../models/User.js';
import History from '../models/History.js';
import cloudinary from '../config/cloudinary.js';
import { extractTextFromFile } from '../utils/textExtractor.js';
import fs from 'fs';

// @desc    Upload new note
// @route   POST /api/notes/upload
// @access  Private
export const uploadNote = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        status: 'error',
        message: 'Please upload a file'
      });
    }

    const { title, description, category, tags } = req.body;

    // Upload to Cloudinary
    const result = await cloudinary.uploader.upload(req.file.path, {
      folder: 'studybuddy/notes',
      resource_type: 'auto'
    });

    // Extract text from file
    const fileBuffer = fs.readFileSync(req.file.path);
    const extractedText = await extractTextFromFile(fileBuffer, req.file.mimetype);

    // Create note
    const note = await Notes.create({
      user: req.user.id,
      title: title || req.file.originalname,
      description: description || '',
      fileUrl: result.secure_url,
      fileType: req.file.mimetype.includes('pdf') ? 'pdf' :
                req.file.mimetype.includes('doc') ? 'doc' :
                req.file.mimetype.includes('text') ? 'txt' : 'image',
      fileSize: req.file.size,
      cloudinaryId: result.public_id,
      category: category || 'Other',
      tags: tags ? tags.split(',').map(tag => tag.trim()) : [],
      extractedText: extractedText
    });

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.totalNotes': 1 }
    });

    // Create history entry
    await History.create({
      user: req.user.id,
      activityType: 'note_upload',
      title: `Uploaded: ${note.title}`,
      description: `Uploaded a new ${note.fileType.toUpperCase()} file`,
      relatedNote: note._id,
      metadata: {
        fileSize: note.fileSize,
        category: note.category
      }
    });

    // Delete local file
    fs.unlinkSync(req.file.path);

    res.status(201).json({
      status: 'success',
      message: 'Note uploaded successfully',
      data: { note }
    });
  } catch (error) {
    console.error('Upload note error:', error);

    // Clean up file if exists
    if (req.file && fs.existsSync(req.file.path)) {
      fs.unlinkSync(req.file.path);
    }

    res.status(500).json({
      status: 'error',
      message: 'Error uploading note',
      error: error.message
    });
  }
};

// @desc    Get all user notes
// @route   GET /api/notes
// @access  Private
export const getNotes = async (req, res) => {
  try {
    const { category, search, sort = '-createdAt' } = req.query;

    let query = { user: req.user.id };

    // Filter by category
    if (category && category !== 'all') {
      query.category = category;
    }

    // Search by title or tags
    if (search) {
      query.$or = [
        { title: { $regex: search, $options: 'i' } },
        { tags: { $in: [new RegExp(search, 'i')] } }
      ];
    }

    const notes = await Notes.find(query).sort(sort);

    res.status(200).json({
      status: 'success',
      results: notes.length,
      data: { notes }
    });
  } catch (error) {
    console.error('Get notes error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching notes',
      error: error.message
    });
  }
};

// @desc    Get single note
// @route   GET /api/notes/:id
// @access  Private
export const getNote = async (req, res) => {
  try {
    const note = await Notes.findById(req.params.id);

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

    // Increment view count
    note.viewCount += 1;
    await note.save();

    res.status(200).json({
      status: 'success',
      data: { note }
    });
  } catch (error) {
    console.error('Get note error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error fetching note',
      error: error.message
    });
  }
};

// @desc    Delete note
// @route   DELETE /api/notes/:id
// @access  Private
export const deleteNote = async (req, res) => {
  try {
    const note = await Notes.findById(req.params.id);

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
        message: 'Not authorized to delete this note'
      });
    }

    // Delete from Cloudinary
    await cloudinary.uploader.destroy(note.cloudinaryId);

    // Delete note
    await note.deleteOne();

    // Update user stats
    await User.findByIdAndUpdate(req.user.id, {
      $inc: { 'stats.totalNotes': -1 }
    });

    res.status(200).json({
      status: 'success',
      message: 'Note deleted successfully'
    });
  } catch (error) {
    console.error('Delete note error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error deleting note',
      error: error.message
    });
  }
};

// @desc    Update note
// @route   PUT /api/notes/:id
// @access  Private
export const updateNote = async (req, res) => {
  try {
    const { title, description, category, tags } = req.body;

    const note = await Notes.findById(req.params.id);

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
        message: 'Not authorized to update this note'
      });
    }

    // Update fields
    if (title) note.title = title;
    if (description) note.description = description;
    if (category) note.category = category;
    if (tags) note.tags = tags.split(',').map(tag => tag.trim());

    await note.save();

    res.status(200).json({
      status: 'success',
      message: 'Note updated successfully',
      data: { note }
    });
  } catch (error) {
    console.error('Update note error:', error);
    res.status(500).json({
      status: 'error',
      message: 'Error updating note',
      error: error.message
    });
  }
};
