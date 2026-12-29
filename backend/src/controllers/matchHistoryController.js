/**
 * Match History Controller
 * Fetches authenticated user's match history from MongoDB with backend sorting & pagination.
 */
const Match = require('../models/Match');

/**
 * Get Match History
 * @route GET /api/matches/history
 * @access Private
 */
const getMatchHistory = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 10;
    const skip = (page - 1) * limit;

    const query = {
      $or: [{ player1: req.user._id }, { player2: req.user._id }],
      status: { $in: ['FINISHED', 'ABANDONED'] },
    };

    const totalMatches = await Match.countDocuments(query);
    const totalPages = Math.ceil(totalMatches / limit) || 1;

    const matches = await Match.find(query)
      .sort({ finishedAt: -1, createdAt: -1 })
      .skip(skip)
      .limit(limit)
      .populate('player1', 'username')
      .populate('player2', 'username')
      .populate('winner', 'username')
      .populate('problem', 'title slug difficulty')
      .lean();

    const history = matches.map((m) => {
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
        matchId: m._id,
        opponent: opponentUsername,
        problemTitle: m.problem?.title || 'Competitive Duel',
        difficulty: m.difficulty || 'Easy',
        result,
        ratingChange,
        submissionLanguage: m.submissionLanguage || 'N/A',
        durationSeconds: m.durationTaken || 0,
        finishedAt: m.finishedAt || m.createdAt,
        startedAt: m.startedAt,
        reason: m.reason || '',
      };
    });

    res.json({
      matches: history,
      pagination: {
        totalMatches,
        totalPages,
        currentPage: page,
        limit,
      },
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching match history' });
  }
};

module.exports = {
  getMatchHistory,
};
