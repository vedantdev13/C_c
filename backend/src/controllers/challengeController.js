/**
 * Challenge Controller
 * Manages creation, validation, expiration, and joining of private friend challenges.
 * Reuses existing match creation and problem assignment infrastructure.
 */
const Challenge = require('../models/Challenge');
const Match = require('../models/Match');
const User = require('../models/User');
const { getProblemForMatch } = require('../services/problemService');
const { validateAndGetActiveMatch } = require('../services/matchService');

/**
 * Generate a unique 8-character formatted invite code (e.g. A7KD-92QP)
 */
const generateInviteCode = async () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  let isUnique = false;
  let code = '';

  while (!isUnique) {
    let part1 = '';
    let part2 = '';
    for (let i = 0; i < 4; i++) {
      part1 += chars.charAt(Math.floor(Math.random() * chars.length));
      part2 += chars.charAt(Math.floor(Math.random() * chars.length));
    }
    code = `${part1}-${part2}`;

    const existing = await Challenge.findOne({ inviteCode: code });
    if (!existing) {
      isUnique = true;
    }
  }
  return code;
};

/**
 * Create Private Challenge
 * @route POST /api/challenge/create
 * @access Private
 */
const createChallenge = async (req, res) => {
  try {
    const creatorId = req.user._id;
    const difficulty = req.body.difficulty || 'Easy';

    // Prevent creating challenge if user is already in an active match
    const activeData = await validateAndGetActiveMatch(creatorId, req.app.get('activeRooms'));

    if (activeData) {
      return res.status(400).json({
        message: 'You are currently in an active match.',
        activeMatchId: activeData.match._id.toString(),
      });
    }

    // Auto-expire previous unjoined pending challenges created by this user
    await Challenge.updateMany(
      { creator: creatorId, status: 'PENDING' },
      { $set: { status: 'EXPIRED' } }
    );

    const inviteCode = await generateInviteCode();
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes lifetime

    const challenge = await Challenge.create({
      creator: creatorId,
      inviteCode,
      difficulty,
      status: 'PENDING',
      expiresAt,
    });

    res.status(201).json({
      message: 'Challenge created successfully',
      inviteCode: challenge.inviteCode,
      difficulty: challenge.difficulty,
      expiresAt: challenge.expiresAt,
      status: challenge.status,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error creating challenge' });
  }
};

/**
 * Join Private Challenge
 * @route POST /api/challenge/join
 * @access Private
 */
const joinChallenge = async (req, res) => {
  try {
    const joinerId = req.user._id;
    let { inviteCode } = req.body;

    if (!inviteCode || typeof inviteCode !== 'string') {
      return res.status(400).json({ message: 'Invite code is required.' });
    }

    // Standardize code input (trim and uppercase)
    inviteCode = inviteCode.trim().toUpperCase();
    if (!inviteCode.includes('-') && inviteCode.length === 8) {
      inviteCode = `${inviteCode.substring(0, 4)}-${inviteCode.substring(4)}`;
    }

    const challenge = await Challenge.findOne({ inviteCode });

    if (!challenge) {
      return res.status(404).json({ message: 'Invalid invite code.' });
    }

    // Check expiration
    if (Date.now() > new Date(challenge.expiresAt).getTime()) {
      if (challenge.status === 'PENDING') {
        challenge.status = 'EXPIRED';
        await challenge.save();
      }
      return res.status(400).json({ message: 'This challenge invite code has expired.' });
    }

    // Check status
    if (challenge.status !== 'PENDING') {
      return res.status(400).json({ message: `Challenge invite code is already ${challenge.status.toLowerCase()}.` });
    }

    // Security: Prevent creator from joining own challenge
    if (challenge.creator.toString() === joinerId.toString()) {
      return res.status(400).json({ message: 'You cannot join your own challenge.' });
    }

    // Ensure neither user is currently in an active match
    const activeRooms = req.app.get('activeRooms');
    const joinerActive = await validateAndGetActiveMatch(joinerId, activeRooms);
    const creatorActive = await validateAndGetActiveMatch(challenge.creator, activeRooms);

    if (joinerActive || creatorActive) {
      return res.status(400).json({ message: 'One or both players are currently in an active match.' });
    }

    // Reuse existing Match creation infrastructure
    const problem = await getProblemForMatch(challenge.difficulty);
    const match = await Match.create({
      player1: challenge.creator,
      player2: joinerId,
      problem: problem._id,
      difficulty: challenge.difficulty,
      status: 'ACTIVE',
      startedAt: new Date(),
    });

    // Mark challenge as USED
    challenge.status = 'USED';
    challenge.match = match._id;
    await challenge.save();

    const roomId = match._id.toString();

    // Populate user info for sockets response
    const creatorUser = await User.findById(challenge.creator).select('username rating');
    const joinerUser = await User.findById(joinerId).select('username rating');

    const problemPayload = problem.toObject();
    delete problemPayload.hiddenTestCases;

    const matchPayload = {
      roomId,
      matchId: roomId,
      players: [
        { userId: creatorUser._id.toString(), username: creatorUser.username, rating: creatorUser.rating, status: 'CONNECTED' },
        { userId: joinerUser._id.toString(), username: joinerUser.username, rating: joinerUser.rating, status: 'CONNECTED' },
      ],
      difficulty: match.difficulty,
      problem: problemPayload,
      inviteCode: challenge.inviteCode,
    };

    // If socket server is accessible via app.get('io')
    const io = req.app.get('io');
    if (io) {
      // Notify creator's room
      io.to(`challenge_${challenge.inviteCode}`).emit('match_found', matchPayload);
    }

    res.json({
      message: 'Joined challenge successfully',
      roomId,
      matchId: roomId,
      matchPayload,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error joining challenge' });
  }
};

/**
 * Get Challenge Status by Invite Code
 * @route GET /api/challenge/status/:inviteCode
 * @access Private
 */
const getChallengeStatus = async (req, res) => {
  try {
    let { inviteCode } = req.params;
    inviteCode = inviteCode.trim().toUpperCase();
    if (!inviteCode.includes('-') && inviteCode.length === 8) {
      inviteCode = `${inviteCode.substring(0, 4)}-${inviteCode.substring(4)}`;
    }

    const challenge = await Challenge.findOne({ inviteCode }).populate('match');
    if (!challenge) {
      return res.status(404).json({ message: 'Challenge not found' });
    }

    // Check expiration
    if (challenge.status === 'PENDING' && Date.now() > new Date(challenge.expiresAt).getTime()) {
      challenge.status = 'EXPIRED';
      await challenge.save();
    }

    res.json({
      inviteCode: challenge.inviteCode,
      status: challenge.status,
      creator: challenge.creator,
      expiresAt: challenge.expiresAt,
      matchId: challenge.match ? challenge.match._id.toString() : null,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching challenge status' });
  }
};

module.exports = {
  createChallenge,
  joinChallenge,
  getChallengeStatus,
};
