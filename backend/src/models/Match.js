/**
 * Match Model
 * Represents a competitive match between two players in the database.
 */
const mongoose = require('mongoose');

const matchSchema = mongoose.Schema(
  {
    player1: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    player2: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    winner: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    problem: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Problem',
    },
    difficulty: {
      type: String,
      default: 'Easy',
    },
    status: {
      type: String,
      enum: ['SEARCHING', 'ACTIVE', 'FINISHED', 'ABANDONED', 'FORFEITED'],
      default: 'ACTIVE',
    },
    reason: {
      type: String,
      default: '',
    },
    startedAt: {
      type: Date,
      default: Date.now,
    },
    finishedAt: {
      type: Date,
      default: null,
    },
    durationTaken: {
      type: Number,
      default: null,
    },
    submissionLanguage: {
      type: String,
      default: '',
    },
    ratingChanges: {
      winner: { type: Number, default: 0 },
      loser: { type: Number, default: 0 },
    },
  },
  {
    timestamps: true,
  }
);

const Match = mongoose.model('Match', matchSchema);

module.exports = Match;
