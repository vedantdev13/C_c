/**
 * Profile Controller
 * Provides detailed user profile information, dynamic global ranking,
 * match analytics, and recent match performance directly from MongoDB.
 */
const User = require('../models/User');
const Match = require('../models/Match');

/**
 * Get User Profile & Competitive Analytics
 * @route GET /api/profile
 * @access Private
 */
const getProfile = async (req, res) => {
  try {
    const userId = req.user._id.toString();

    // 1. Calculate dynamic global rank
    const usersAbove = await User.countDocuments({
      $or: [
        { rating: { $gt: req.user.rating } },
        { rating: req.user.rating, wins: { $gt: req.user.wins } },
        { rating: req.user.rating, wins: req.user.wins, createdAt: { $lt: req.user.createdAt } },
      ],
    });
    const globalRank = usersAbove + 1;

    // 2. Query finished/abandoned matches for statistics calculation
    const matches = await Match.find({
      $or: [{ player1: req.user._id }, { player2: req.user._id }],
      status: { $in: ['FINISHED', 'ABANDONED'] },
    })
      .sort({ finishedAt: -1, createdAt: -1 })
      .populate('player1', 'username')
      .populate('player2', 'username')
      .populate('winner', 'username')
      .populate('problem', 'title slug difficulty')
      .lean();

    // 3. Compute Analytics
    const langCounts = {};
    const diffCounts = {};
    const validDurations = [];
    let problemsSolved = 0;
    let matchesAbandoned = 0;
    let draws = 0;

    matches.forEach((m) => {
      // Difficulty count
      if (m.difficulty) {
        diffCounts[m.difficulty] = (diffCounts[m.difficulty] || 0) + 1;
      }

      // Duration tracking
      if (typeof m.durationTaken === 'number' && m.durationTaken > 0) {
        validDurations.push(m.durationTaken);
      }

      // Check results
      if (m.winner) {
        const winnerIdStr = m.winner._id ? m.winner._id.toString() : m.winner.toString();
        if (winnerIdStr === userId) {
          problemsSolved += 1;
          if (m.submissionLanguage) {
            langCounts[m.submissionLanguage] = (langCounts[m.submissionLanguage] || 0) + 1;
          }
        } else if (m.status === 'ABANDONED') {
          matchesAbandoned += 1;
        }
      } else if (m.status === 'FINISHED') {
        draws += 1;
      } else if (m.status === 'ABANDONED') {
        matchesAbandoned += 1;
      }
    });

    // Determine Favorite Language
    let favoriteLanguage = 'N/A';
    let maxLangCount = 0;
    for (const [lang, count] of Object.entries(langCounts)) {
      if (count > maxLangCount) {
        maxLangCount = count;
        favoriteLanguage = lang;
      }
    }

    // Determine Most Played Difficulty
    let mostPlayedDifficulty = 'N/A';
    let maxDiffCount = 0;
    for (const [diff, count] of Object.entries(diffCounts)) {
      if (count > maxDiffCount) {
        maxDiffCount = count;
        mostPlayedDifficulty = diff;
      }
    }

    const averageMatchDuration = validDurations.length > 0
      ? Math.round(validDurations.reduce((a, b) => a + b, 0) / validDurations.length)
      : 0;

    // 4. Map Recent 5 Matches
    const recentMatches = matches.slice(0, 5).map((m) => {
      const isPlayer1 = m.player1?._id?.toString() === userId;
      const opponentObj = isPlayer1 ? m.player2 : m.player1;
      const opponentUsername = opponentObj ? opponentObj.username : 'Opponent';

      let result = 'DRAW';
      let ratingChange = '0';

      if (m.winner) {
        const winnerIdStr = m.winner._id ? m.winner._id.toString() : m.winner.toString();
        if (winnerIdStr === userId) {
          result = 'WIN';
          const val = m.ratingChanges?.winner || 16;
          ratingChange = `+${val}`;
        } else {
          result = 'LOSS';
          const val = m.ratingChanges?.loser || -16;
          ratingChange = `${val}`;
        }
      }

      return {
        id: m._id,
        opponent: opponentUsername,
        problemTitle: m.problem?.title || 'Competitive Duel',
        difficulty: m.difficulty || 'Easy',
        result,
        ratingChange,
        submissionLanguage: m.submissionLanguage || 'N/A',
        durationSeconds: m.durationTaken || 0,
        finishedAt: m.finishedAt || m.createdAt,
      };
    });

    const winRate = req.user.totalMatches > 0
      ? Math.round((req.user.wins / req.user.totalMatches) * 100)
      : 0;

    res.json({
      user: {
        username: req.user.username,
        rating: req.user.rating,
        globalRank,
        wins: req.user.wins,
        losses: req.user.losses,
        totalMatches: req.user.totalMatches,
        winRate,
        currentStreak: req.user.currentStreak,
        highestStreak: req.user.highestStreak,
        createdAt: req.user.createdAt,
      },
      analytics: {
        favoriteLanguage,
        mostPlayedDifficulty,
        averageMatchDuration,
        problemsSolved,
        matchesAbandoned,
        draws,
      },
      recentMatches,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching user profile' });
  }
};

module.exports = {
  getProfile,
};
