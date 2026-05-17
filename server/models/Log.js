const mongoose = require('mongoose');

const LogSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      maxlength: [120, 'Title too long'],
    },
    date: {
      type: String, // stored as "YYYY-MM-DD" for easy streak math
      required: true,
      match: [/^\d{4}-\d{2}-\d{2}$/, 'Date must be YYYY-MM-DD'],
    },
    duration: {
      type: Number, // minutes
      default: 0,
      min: 0,
      max: 1440,
    },
    solved: {
      type: Number, // problems solved
      default: 0,
      min: 0,
    },
    topics: {
      type: [String],
      default: [],
      enum: {
        values: ['DSA', 'Web Dev', 'System Design', 'Database', 'Python', 'React', 'Machine Learning', 'DevOps', 'Other'],
        message: '{VALUE} is not a valid topic',
      },
    },
    mood: {
      type: String,
      enum: ['great', 'good', 'okay', 'tough'],
      default: 'good',
    },
    description: {
      type: String,
      maxlength: [2000, 'Description too long'],
      default: '',
    },
  },
  { timestamps: true }
);

// Index for fast user+date queries (streak calc)
LogSchema.index({ user: 1, date: -1 });

module.exports = mongoose.model('Log', LogSchema);
