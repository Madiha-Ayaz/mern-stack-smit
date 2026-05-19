import mongoose from 'mongoose';

const historySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  activityType: {
    type: String,
    enum: ['note_upload', 'summary_generated', 'quiz_taken', 'quiz_created'],
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String
  },
  relatedNote: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Notes'
  },
  relatedSummary: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Summary'
  },
  relatedQuiz: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Quiz'
  },
  relatedQuizAttempt: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'QuizAttempt'
  },
  metadata: {
    type: mongoose.Schema.Types.Mixed
  }
}, {
  timestamps: true
});

// Index for faster queries
historySchema.index({ user: 1, createdAt: -1 });
historySchema.index({ activityType: 1 });

const History = mongoose.model('History', historySchema);

export default History;
