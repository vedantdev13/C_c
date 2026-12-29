/**
 * Contest Model
 * Schema for competitive contests (Codeforces / LeetCode style).
 * Manages contest schedules, problem sets, registrations, and dynamic states.
 */
const mongoose = require('mongoose');

const contestSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },
    description: {
      type: String,
      default: '',
    },
    startTime: {
      type: Date,
      required: true,
    },
    endTime: {
      type: Date,
      required: true,
    },
    durationMinutes: {
      type: Number,
      required: true,
    },
    difficulty: {
      type: String,
      enum: ['Easy', 'Medium', 'Hard', 'Mixed'],
      default: 'Mixed',
    },
    rated: {
      type: Boolean,
      default: true,
    },
    visibility: {
      type: String,
      enum: ['PUBLIC', 'PRIVATE'],
      default: 'PUBLIC',
    },
    registrationOpen: {
      type: Boolean,
      default: true,
    },
    status: {
      type: String,
      enum: ['UPCOMING', 'RUNNING', 'FINISHED', 'CANCELLED'],
      default: 'UPCOMING',
    },
    registeredUsers: [
      {
        user: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
        registeredAt: { type: Date, default: Date.now },
      },
    ],
    problemSet: [
      {
        problem: { type: mongoose.Schema.Types.ObjectId, ref: 'Problem' },
        index: { type: String, required: true }, // e.g. 'A', 'B', 'C', 'D'
        points: { type: Number, default: 500 },
      },
    ],
    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
    },
  },
  {
    timestamps: true,
  }
);

/**
 * Compute dynamic contest status using server time
 */
contestSchema.methods.getComputedStatus = function () {
  if (this.status === 'CANCELLED') return 'CANCELLED';
  const now = new Date();
  if (now < this.startTime) return 'UPCOMING';
  if (now >= this.startTime && now < this.endTime) return 'RUNNING';
  return 'FINISHED';
};

const Contest = mongoose.model('Contest', contestSchema);

module.exports = Contest;
