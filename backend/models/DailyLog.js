import mongoose from 'mongoose';

const dailyLogSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  date: {
    type: Date,
    default: Date.now,
    required: true
  },
  moodScore: {
    type: Number,
    min: 1,
    max: 10,
    required: true,
    default: 5
  },
  emotions: [{
    type: String
  }],
  journal: {
    type: String,
    trim: true,
    default: ''
  },
  habits: {
    sleepHours: { type: Number, default: 0 },
    waterGlasses: { type: Number, default: 0 },
    activityMins: { type: Number, default: 0 },
    meditationMins: { type: Number, default: 0 }
  }
}, {
  timestamps: true
});

// Create a compound index so a user can only have one log per day.
// We'll normalize the date to midnight when saving/querying in the controller.
dailyLogSchema.index({ userId: 1, date: 1 }, { unique: true });

export default mongoose.model('DailyLog', dailyLogSchema);
