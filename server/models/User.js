import mongoose from 'mongoose';
import bcrypt from 'bcryptjs';
import validator from 'validator';

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please provide your name'],
    trim: true,
    minlength: [2, 'Name must be at least 2 characters'],
    maxlength: [50, 'Name cannot exceed 50 characters']
  },
  email: {
    type: String,
    required: [true, 'Please provide your email'],
    unique: true,
    lowercase: true,
    trim: true,
    validate: [validator.isEmail, 'Please provide a valid email']
  },
  password: {
    type: String,
    required: [true, 'Please provide a password'],
    minlength: [6, 'Password must be at least 6 characters'],
    select: false
  },
  avatar: {
    type: String,
    default: 'https://res.cloudinary.com/demo/image/upload/v1/avatar-default.png'
  },
  bio: {
    type: String,
    maxlength: [200, 'Bio cannot exceed 200 characters'],
    default: ''
  },
  studyStreak: {
    type: Number,
    default: 0
  },
  lastStudyDate: {
    type: Date,
    default: null
  },
  totalStudyTime: {
    type: Number,
    default: 0 // in minutes
  },
  achievements: [{
    name: String,
    icon: String,
    unlockedAt: Date
  }],
  dailyGoal: {
    type: Number,
    default: 60 // minutes per day
  },
  preferences: {
    darkMode: {
      type: Boolean,
      default: true
    },
    notifications: {
      type: Boolean,
      default: true
    }
  },
  stats: {
    totalNotes: {
      type: Number,
      default: 0
    },
    totalSummaries: {
      type: Number,
      default: 0
    },
    totalQuizzes: {
      type: Number,
      default: 0
    },
    averageQuizScore: {
      type: Number,
      default: 0
    }
  },
  resetPasswordToken: String,
  resetPasswordExpire: Date
}, {
  timestamps: true
});

// Hash password before saving
userSchema.pre('save', async function(next) {
  if (!this.isModified('password')) {
    return next();
  }

  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
  next();
});

// Compare password method
userSchema.methods.comparePassword = async function(enteredPassword) {
  return await bcrypt.compare(enteredPassword, this.password);
};

// Update study streak
userSchema.methods.updateStreak = function() {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  if (!this.lastStudyDate) {
    this.studyStreak = 1;
    this.lastStudyDate = today;
    return;
  }

  const lastStudy = new Date(this.lastStudyDate);
  lastStudy.setHours(0, 0, 0, 0);

  const diffTime = today - lastStudy;
  const diffDays = diffTime / (1000 * 60 * 60 * 24);

  if (diffDays === 1) {
    // Consecutive day
    this.studyStreak += 1;
    this.lastStudyDate = today;
  } else if (diffDays > 1) {
    // Streak broken
    this.studyStreak = 1;
    this.lastStudyDate = today;
  }
  // If same day, don't update
};

const User = mongoose.model('User', userSchema);

export default User;
