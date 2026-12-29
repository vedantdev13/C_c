/**
 * Live Matches Controller
 * Handles backend discovery of currently active competitive duels for Spectator Mode.
 */
const Match = require('../models/Match');

/**
 * Get All Active Live Matches
 * @route GET /api/matches/live
 * @access Private
 */
const getLiveMatches = async (req, res) => {
  try {
    const matches = await Match.find({ status: 'ACTIVE' })
      .populate('player1', 'username rating')
      .populate('player2', 'username rating')
      .sort({ startedAt: -1 })
      .lean();

    const activeRooms = req.app.get('activeRooms') || {};

    const liveMatches = matches.map((m) => {
      const matchId = m._id.toString();
      const room = activeRooms[matchId];
      const spectatorCount = room && room.spectators ? Object.keys(room.spectators).length : 0;
      const currentDuration = Math.floor((Date.now() - new Date(m.startedAt).getTime()) / 1000);

      return {
        id: matchId,
        matchId,
        player1: {
          username: m.player1?.username || 'Player 1',
          rating: m.player1?.rating || 1200,
        },
        player2: {
          username: m.player2?.username || 'Player 2',
          rating: m.player2?.rating || 1200,
        },
        difficulty: m.difficulty || 'Easy',
        startedAt: m.startedAt,
        currentDuration,
        spectatorCount,
      };
    });

    res.json({ liveMatches });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching live matches' });
  }
};

module.exports = {
  getLiveMatches,
};
