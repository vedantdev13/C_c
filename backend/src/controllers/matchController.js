/**
 * Match Controller
 * Handles match detail fetching, room authorization, and problem population.
 */
const Match = require('../models/Match');
const { getDurationSeconds, finishMatch, validateAndGetActiveMatch } = require('../services/matchService');
const { getProblemForMatch } = require('../services/problemService');

/**
 * Get Match Details
 * @route GET /api/match/:matchId
 * @access Private
 */
const getMatchDetails = async (req, res) => {
  try {
    const { matchId } = req.params;
    const userId = req.user._id.toString();

    const match = await Match.findById(matchId)
      .populate('player1', 'username rating email')
      .populate('player2', 'username rating email')
      .populate('winner', 'username rating')
      .populate({ path: 'problem', select: '-hiddenTestCases' });

    if (!match) {
      return res.status(404).json({ message: 'Match not found' });
    }

    const p1Id = match.player1._id.toString();
    const p2Id = match.player2._id.toString();

    // Verify user belongs to this match
    if (userId !== p1Id && userId !== p2Id) {
      return res.status(403).json({ message: 'Access denied. You are not a participant in this match.' });
    }

    const durationSeconds = getDurationSeconds(match.difficulty);
    const elapsedSeconds = Math.floor((Date.now() - new Date(match.startedAt).getTime()) / 1000);
    const remainingSeconds = Math.max(0, durationSeconds - elapsedSeconds);

    const isPlayer1 = userId === p1Id;
    const opponent = isPlayer1 ? match.player2 : match.player1;
    const player = isPlayer1 ? match.player1 : match.player2;

    // Fallback if problem reference is missing
    let problemData = match.problem;
    if (!problemData) {
      const fetchedProb = await getProblemForMatch(match.difficulty);
      problemData = fetchedProb.toObject();
      delete problemData.hiddenTestCases;
    }

    const isWinner = match.winner?._id?.toString() === userId || match.winner?.toString() === userId;
    const ratingChange = match.ratingChanges
      ? (isWinner ? match.ratingChanges.winner : match.ratingChanges.loser)
      : undefined;

    const winnerIdStr = match.winner?._id?.toString() || match.winner?.toString();
    const winnerUser = winnerIdStr === match.player1._id.toString() ? match.player1 : (winnerIdStr === match.player2._id.toString() ? match.player2 : null);
    const loserUser = winnerIdStr === match.player1._id.toString() ? match.player2 : (winnerIdStr === match.player2._id.toString() ? match.player1 : null);

    res.json({
      matchId: match._id,
      status: match.status,
      difficulty: match.difficulty,
      startedAt: match.startedAt,
      finishedAt: match.finishedAt,
      durationSeconds,
      remainingSeconds,
      player,
      opponent,
      winner: match.winner,
      winnerUsername: winnerUser?.username || match.winner?.username,
      loserUsername: loserUser?.username,
      reason: match.reason,
      ratingChange,
      ratingChanges: match.ratingChanges,
      winnerRatingChange: match.ratingChanges?.winner,
      loserRatingChange: match.ratingChanges?.loser,
      problem: problemData,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching match details' });
  }
};

/**
 * Get Active Match Status for Current User
 * @route GET /api/match/active
 * @access Private
 */
const getActiveMatchStatus = async (req, res) => {
  try {
    const userId = req.user._id.toString();
    const activeData = await validateAndGetActiveMatch(userId, req.app.get('activeRooms'));

    if (!activeData) {
      return res.json({ active: false });
    }

    const { match, remainingSeconds } = activeData;
    const p1Id = match.player1._id.toString();
    const isPlayer1 = userId === p1Id;
    const opponent = isPlayer1 ? match.player2 : match.player1;

    return res.json({
      active: true,
      matchId: match._id,
      difficulty: match.difficulty,
      remainingSeconds,
      opponent: opponent ? { username: opponent.username, rating: opponent.rating } : null,
      problemTitle: match.problem?.title || 'Coding Challenge',
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error checking active match status' });
  }
};

module.exports = {
  getMatchDetails,
  getActiveMatchStatus,
};
