import mongoose from 'mongoose';

const summarySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  note: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notes',
    required: true
  },
  summaryType: {
    type: String,
    enum: ['short', 'detailed', 'bullet_points', 'key_topics'],
    required: true
  },
  content: {
    type: String,
    required: true
  },
  keywords: [{
    type: String
  }],
  mainTopics: [{
    type: String
  }],
  wordCount: {
    type: Number,
    default: 0
  },
  generatedBy: {
    type: String,
    default: 'Gemini AI'
  }
}, {
  timestamps: true
});

// Index for faster queries
summarySchema.index({ user: 1, createdAt: -1 });
summarySchema.index({ note: 1 });

const Summary = mongoose.model('Summary', summarySchema);

export default Summary;
