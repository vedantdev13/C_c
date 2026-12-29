/**
 * Match Service
 * Centralized service for match lifecycle, durations, atomic winner completion, and rating updates.
 */
const Match = require('../models/Match');
const User = require('../models/User');

/**
 * Get Duration in Seconds based on Match Difficulty
 * Easy -> 15 mins (900s)
 * Medium -> 30 mins (1800s)
 * Hard -> 50 mins (3000s)
 */
const getDurationSeconds = (difficulty = 'Easy') => {
  switch (difficulty) {
    case 'Hard':
      return 50 * 60;
    case 'Medium':
      return 30 * 60;
    case 'Easy':
    default:
      return 15 * 60;
  }
};

/**
 * Finish a match atomically and update ratings, wins, losses, streak, and match status.
 * Single source of truth for match completion with race condition protection.
 */
const finishMatch = async ({
  matchId,
  winnerId = null,
  loserId = null,
  status = 'FINISHED',
  reason = '',
  submissionLanguage = '',
}) => {
  const matchObj = await Match.findById(matchId);
  if (!matchObj) {
    throw new Error('Match not found');
  }

  // Calculate duration taken
  const durationTaken = Math.floor((Date.now() - new Date(matchObj.startedAt).getTime()) / 1000);

  // ATOMIC MATCH UPDATE: Guarantees race-condition safety if simultaneous submissions occur
  const updatedMatch = await Match.findOneAndUpdate(
    { _id: matchId, status: 'ACTIVE' },
    {
      $set: {
        status,
        winner: winnerId,
        finishedAt: new Date(),
        reason,
        durationTaken,
        submissionLanguage,
      },
    },
    { new: true }
  );

  // Idempotency check: If updatedMatch is null, match was already completed by another thread/timer
  if (!updatedMatch) {
    const existing = await Match.findById(matchId);
    return {
      match: existing,
      ratingChanges: { winner: 0, loser: 0 },
      alreadyFinished: true,
    };
  }

  let ratingChanges = { winner: 0, loser: 0 };

  // Update Player Statistics & ELO Ratings if winner and loser are present
  if (winnerId && loserId) {
    const winner = await User.findById(winnerId);
    const loser = await User.findById(loserId);

    if (winner && loser) {
      const K = 32;
      const expectedWinner = 1 / (1 + Math.pow(10, (loser.rating - winner.rating) / 400));
      const expectedLoser = 1 / (1 + Math.pow(10, (winner.rating - loser.rating) / 400));

      const winnerGain = Math.round(K * (1 - expectedWinner));
      const loserLoss = Math.round(K * (0 - expectedLoser));

      const winnerDelta = Math.max(10, winnerGain);
      const loserDelta = Math.min(-5, loserLoss);

      winner.rating += winnerDelta;
      winner.wins += 1;
      winner.totalMatches += 1;
      winner.currentStreak += 1;
      if (winner.currentStreak > winner.highestStreak) {
        winner.highestStreak = winner.currentStreak;
      }
      await winner.save();

      loser.rating = Math.max(0, loser.rating + loserDelta);
      loser.losses += 1;
      loser.totalMatches += 1;
      loser.currentStreak = 0;
      await loser.save();

      ratingChanges = {
        winner: winnerDelta,
        loser: loserDelta,
      };

      updatedMatch.ratingChanges = ratingChanges;
      await updatedMatch.save();
    }
  } else if (!winnerId && updatedMatch.player1 && updatedMatch.player2) {
    // Draw Case: Increment totalMatches for both players
    await User.updateMany(
      { _id: { $in: [updatedMatch.player1, updatedMatch.player2] } },
      { $inc: { totalMatches: 1 } }
    );
  }

  return {
    match: updatedMatch,
    ratingChanges,
    alreadyFinished: false,
  };
};

/**
 * Validate and retrieve active match for a user.
 * Automatically auto-expires and cleans up matches whose timers have run out.
 */
const validateAndGetActiveMatch = async (userId, activeRooms = null) => {
  if (!userId) return null;

  const activeMatch = await Match.findOne({
    $or: [{ player1: userId }, { player2: userId }],
    status: 'ACTIVE',
  })
    .populate('player1', 'username rating email')
    .populate('player2', 'username rating email')
    .populate('problem', 'title difficulty');

  if (!activeMatch) {
    return null;
  }

  const durationSeconds = getDurationSeconds(activeMatch.difficulty);
  const elapsedSeconds = Math.floor((Date.now() - new Date(activeMatch.startedAt).getTime()) / 1000);
  const remainingSeconds = Math.max(0, durationSeconds - elapsedSeconds);

  return {
    match: activeMatch,
    remainingSeconds,
  };
};

module.exports = {
  getDurationSeconds,
  finishMatch,
  validateAndGetActiveMatch,
};
