import mongoose from 'mongoose';

const notesSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  title: {
    type: String,
    required: [true, 'Please provide a title'],
    trim: true,
    maxlength: [200, 'Title cannot exceed 200 characters']
  },
  description: {
    type: String,
    trim: true,
    maxlength: [500, 'Description cannot exceed 500 characters']
  },
  fileUrl: {
    type: String,
    required: true
  },
  fileType: {
    type: String,
    enum: ['pdf', 'doc', 'docx', 'txt', 'image'],
    required: true
  },
  fileSize: {
    type: Number, // in bytes
    required: true
  },
  cloudinaryId: {
    type: String,
    required: true
  },
  category: {
    type: String,
    enum: ['Mathematics', 'Science', 'History', 'Literature', 'Technology', 'Business', 'Arts', 'Other'],
    default: 'Other'
  },
  tags: [{
    type: String,
    trim: true
  }],
  extractedText: {
    type: String,
    default: ''
  },
  summaryGenerated: {
    type: Boolean,
    default: false
  },
  quizGenerated: {
    type: Boolean,
    default: false
  },
  viewCount: {
    type: Number,
    default: 0
  }
}, {
  timestamps: true
});

// Index for faster queries
notesSchema.index({ user: 1, createdAt: -1 });
notesSchema.index({ category: 1 });
notesSchema.index({ tags: 1 });

const Notes = mongoose.model('Notes', notesSchema);

export default Notes;
