/**
 * Leaderboard Controller
 * Handles backend-driven leaderboard retrieval with sorting, pagination, and user rank tracking.
 */
const User = require('../models/User');

/**
 * Get Global Leaderboard
 * @route GET /api/leaderboard
 * @access Private
 */
const getLeaderboard = async (req, res) => {
  try {
    const page = parseInt(req.query.page, 10) || 1;
    const limit = parseInt(req.query.limit, 10) || 20;
    const skip = (page - 1) * limit;

    const totalUsers = await User.countDocuments();
    const totalPages = Math.ceil(totalUsers / limit) || 1;

    // Sorting rule: 1. Highest Rating (-1), 2. Higher Wins (-1), 3. Earlier Creation (1)
    const sortCriteria = { rating: -1, wins: -1, createdAt: 1 };

    const users = await User.find({}, 'username rating wins losses totalMatches currentStreak createdAt')
      .sort(sortCriteria)
      .skip(skip)
      .limit(limit)
      .lean();

    // Map public fields & compute rank
    const leaderboard = users.map((u, index) => {
      const rank = skip + index + 1;
      const winRate = u.totalMatches > 0 ? Math.round((u.wins / u.totalMatches) * 100) : 0;

      return {
        rank,
        username: u.username,
        rating: u.rating,
        wins: u.wins,
        losses: u.losses,
        totalMatches: u.totalMatches,
        winRate,
        currentStreak: u.currentStreak,
      };
    });

    // Determine current user's global rank
    let currentUser = null;
    if (req.user) {
      const usersAbove = await User.countDocuments({
        $or: [
          { rating: { $gt: req.user.rating } },
          { rating: req.user.rating, wins: { $gt: req.user.wins } },
          { rating: req.user.rating, wins: req.user.wins, createdAt: { $lt: req.user.createdAt } },
        ],
      });

      const globalRank = usersAbove + 1;
      const isOnCurrentPage = leaderboard.some((u) => u.username === req.user.username);

      const winRate = req.user.totalMatches > 0 ? Math.round((req.user.wins / req.user.totalMatches) * 100) : 0;

      currentUser = {
        globalRank,
        username: req.user.username,
        rating: req.user.rating,
        wins: req.user.wins,
        losses: req.user.losses,
        totalMatches: req.user.totalMatches,
        winRate,
        currentStreak: req.user.currentStreak,
        isOnCurrentPage,
      };
    }

    res.json({
      leaderboard,
      pagination: {
        totalUsers,
        totalPages,
        currentPage: page,
        limit,
      },
      currentUser,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching leaderboard' });
  }
};

module.exports = {
  getLeaderboard,
};
