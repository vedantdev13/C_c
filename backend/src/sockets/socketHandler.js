/**
 * Socket.io Handler
 * Manages real-time connections, matchmaking queue, problem assignment,
 * submission locks, winner detection, race-condition safe completion, and grace period timers.
 */

const jwt = require('jsonwebtoken');
const User = require('../models/User');
const Match = require('../models/Match');
const Problem = require('../models/Problem');
const { getProblemForMatch, getSmartProblemForMatch, evaluateSubmission } = require('../services/problemService');
const { finishMatch, getDurationSeconds, validateAndGetActiveMatch } = require('../services/matchService');

// In-memory matchmaking queue and active rooms
let waitingQueue = [];
const activeRooms = {}; // { roomId: { matchId, players: {}, spectators: {}, playerCode: {}, disconnectTimers: {}, solvedBy: {} } }

const handleSockets = (io, app) => {
  if (app) {
    app.set('activeRooms', activeRooms);
  }

  // Background sweeper to clean up lingering memory for inactive/cleared rooms
  setInterval(async () => {
    try {
      for (const matchIdStr in activeRooms) {
        const match = await Match.findById(matchIdStr);
        if (match && match.status !== 'ACTIVE') {
          if (activeRooms[matchIdStr].disconnectTimers) {
            Object.values(activeRooms[matchIdStr].disconnectTimers).forEach(clearTimeout);
          }
          delete activeRooms[matchIdStr];
        }
      }
    } catch (err) {
      console.error('Error in active room sweeper:', err);
    }
  }, 30000);
  // Authentication middleware for Socket.io connections
  io.use(async (socket, next) => {
    const token = socket.handshake.auth?.token || socket.handshake.query?.token;
    if (!token) {
      return next(new Error('Authentication error: Token required'));
    }
    try {
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id).select('-password');
      if (!user) {
        return next(new Error('Authentication error: User not found'));
      }
      socket.user = user;
      next();
    } catch (err) {
      return next(new Error('Authentication error: Invalid token'));
    }
  });

  // Helper: Matchmaking Processor
  const processMatchmaking = async () => {
    if (waitingQueue.length < 2) return;

    const p1 = waitingQueue.shift();
    const p2 = waitingQueue.shift();

    try {
      const problem = await getSmartProblemForMatch({
        player1Rating: p1.rating,
        player2Rating: p2.rating,
        difficulty: p1.difficulty,
      });

      const match = await Match.create({
        player1: p1.userId,
        player2: p2.userId,
        problem: problem._id,
        difficulty: p1.difficulty || 'Easy',
        status: 'ACTIVE',
        startedAt: new Date(),
      });

      const roomId = match._id.toString();

      activeRooms[roomId] = {
        matchId: roomId,
        difficulty: match.difficulty,
        startedAt: match.startedAt,
        problemId: problem._id,
        players: {
          [p1.userId]: { id: p1.socket.id, userId: p1.userId, username: p1.username, rating: p1.rating, status: 'CONNECTED' },
          [p2.userId]: { id: p2.socket.id, userId: p2.userId, username: p2.username, rating: p2.rating, status: 'CONNECTED' },
        },
        disconnectTimers: {},
        solvedBy: {},
      };

      p1.socket.join(roomId);
      p2.socket.join(roomId);

      const problemPayload = problem.toObject();
      delete problemPayload.hiddenTestCases;

      const matchPayload = {
        roomId,
        matchId: roomId,
        players: Object.values(activeRooms[roomId].players),
        difficulty: match.difficulty,
        problem: problemPayload,
      };

      io.to(roomId).emit('match_found', matchPayload);
      console.log(`Match created in DB & Sockets: ${roomId}`);
    } catch (err) {
      console.error('Error creating match:', err);
      waitingQueue.unshift(p2);
      waitingQueue.unshift(p1);
    }
  };

  io.on('connection', (socket) => {
    const userId = socket.user._id.toString();
    console.log(`User connected: ${socket.user.username} (${socket.id})`);

    /**
     * Join Queue (Find Match)
     */
    const handleJoinQueue = async (data = {}) => {
      const isAlreadySearching = waitingQueue.some((item) => item.userId === userId);
      if (isAlreadySearching) {
        socket.emit('search_error', { message: 'You are already in the matchmaking queue.' });
        return;
      }

      try {
        const activeData = await validateAndGetActiveMatch(userId, activeRooms);

        if (activeData) {
          socket.emit('search_error', {
            message: 'You are currently in an active match.',
            activeMatchId: activeData.match._id.toString(),
          });
          return;
        }
      } catch (err) {
        console.error('Error checking active matches:', err);
      }

      waitingQueue.push({
        userId,
        socketId: socket.id,
        socket,
        username: socket.user.username,
        rating: socket.user.rating,
        difficulty: data.difficulty || 'Easy',
        joinedAt: Date.now(),
      });

      socket.emit('queue_joined', { message: 'Joined matchmaking queue successfully.' });
      processMatchmaking();
    };

    socket.on('join_queue', handleJoinQueue);
    socket.on('find_match', handleJoinQueue);

    /**
     * Leave Queue (Cancel Search)
     */
    const handleLeaveQueue = () => {
      waitingQueue = waitingQueue.filter((item) => item.userId !== userId && item.socketId !== socket.id);
      socket.emit('queue_left', { message: 'Left matchmaking queue.' });
    };

    socket.on('leave_queue', handleLeaveQueue);
    socket.on('cancel_search', handleLeaveQueue);

    /**
     * Listen for Friend Challenge updates
     */
    socket.on('listen_challenge', ({ inviteCode }) => {
      if (inviteCode && typeof inviteCode === 'string') {
        const cleanCode = inviteCode.trim().toUpperCase();
        socket.join(`challenge_${cleanCode}`);
        console.log(`Socket ${socket.id} listening on challenge_${cleanCode}`);
      }
    });

    /**
     * Join Contest Room
     */
    socket.on('join_contest_room', ({ contestId }) => {
      if (contestId) {
        socket.join(`contest_${contestId}`);
        console.log(`Socket ${socket.id} joined contest_${contestId}`);
      }
    });

    /**
     * Join Match Room & Presence Tracking (Players)
     */
    socket.on('join_match_room', async ({ matchId }) => {
      try {
        const match = await Match.findById(matchId).populate('problem');
        if (!match) {
          socket.emit('room_error', { message: 'Match not found' });
          return;
        }

        const p1Id = match.player1.toString();
        const p2Id = match.player2.toString();

        if (userId !== p1Id && userId !== p2Id) {
          socket.emit('room_error', { message: 'Access denied' });
          return;
        }

        socket.join(matchId);

        if (!activeRooms[matchId]) {
          activeRooms[matchId] = {
            matchId,
            difficulty: match.difficulty,
            startedAt: match.startedAt,
            problemId: match.problem?._id,
            players: {},
            spectators: {},
            playerCode: {},
            disconnectTimers: {},
            solvedBy: {},
          };
        }

        const room = activeRooms[matchId];
        if (!room.spectators) room.spectators = {};
        if (!room.playerCode) room.playerCode = {};

        if (room.disconnectTimers[userId]) {
          clearTimeout(room.disconnectTimers[userId]);
          delete room.disconnectTimers[userId];
        }

        room.players[userId] = {
          id: socket.id,
          userId,
          username: socket.user.username,
          rating: socket.user.rating,
          status: 'CONNECTED',
        };

        const durationSeconds = getDurationSeconds(match.difficulty);
        const elapsedSeconds = Math.floor((Date.now() - new Date(match.startedAt).getTime()) / 1000);
        const remainingSeconds = Math.max(0, durationSeconds - elapsedSeconds);

        const spectatorCount = Object.keys(room.spectators).length;

        io.to(matchId).emit('player_presence_changed', {
          userId,
          username: socket.user.username,
          status: 'CONNECTED',
          players: Object.values(room.players),
          remainingSeconds,
          spectatorCount,
        });
      } catch (err) {
        console.error('Error joining match room:', err);
      }
    });

    /**
     * Join as Spectator (Read-Only)
     */
    socket.on('join_as_spectator', async ({ matchId }) => {
      try {
        const match = await Match.findById(matchId).populate('problem');
        if (!match || match.status !== 'ACTIVE') {
          socket.emit('room_error', { message: 'Match is not active or found.' });
          return;
        }

        socket.join(matchId);
        socket.isSpectator = true;
        socket.spectatorMatchId = matchId;

        if (!activeRooms[matchId]) {
          activeRooms[matchId] = {
            matchId,
            difficulty: match.difficulty,
            startedAt: match.startedAt,
            problemId: match.problem?._id,
            players: {},
            spectators: {},
            playerCode: {},
            disconnectTimers: {},
            solvedBy: {},
          };
        }

        const room = activeRooms[matchId];
        if (!room.spectators) room.spectators = {};
        if (!room.playerCode) room.playerCode = {};

        room.spectators[socket.id] = {
          userId,
          username: socket.user.username,
        };

        const spectatorCount = Object.keys(room.spectators).length;

        const durationSeconds = getDurationSeconds(match.difficulty);
        const elapsedSeconds = Math.floor((Date.now() - new Date(match.startedAt).getTime()) / 1000);
        const remainingSeconds = Math.max(0, durationSeconds - elapsedSeconds);

        const problemPayload = match.problem ? match.problem.toObject() : {};
        delete problemPayload.hiddenTestCases;

        const p1User = await User.findById(match.player1).select('username rating');
        const p2User = await User.findById(match.player2).select('username rating');

        // Send spectator room state
        socket.emit('spectator_room_state', {
          matchId,
          players: [
            { userId: p1User?._id.toString(), username: p1User?.username, rating: p1User?.rating },
            { userId: p2User?._id.toString(), username: p2User?.username, rating: p2User?.rating },
          ],
          difficulty: match.difficulty,
          problem: problemPayload,
          remainingSeconds,
          spectatorCount,
          playerCode: room.playerCode || {},
        });

        // Broadcast spectator count update to match room
        io.to(matchId).emit('spectator_count_updated', {
          matchId,
          spectatorCount,
        });

        console.log(`Spectator ${socket.user.username} joined match ${matchId}. Spectators: ${spectatorCount}`);
      } catch (err) {
        console.error('Error joining as spectator:', err);
        socket.emit('room_error', { message: 'Failed to join spectator mode' });
      }
    });

    /**
     * Leave Spectator Room
     */
    socket.on('leave_as_spectator', ({ matchId }) => {
      if (activeRooms[matchId] && activeRooms[matchId].spectators) {
        delete activeRooms[matchId].spectators[socket.id];
        socket.leave(matchId);
        const spectatorCount = Object.keys(activeRooms[matchId].spectators).length;
        io.to(matchId).emit('spectator_count_updated', { matchId, spectatorCount });
      }
      socket.isSpectator = false;
      socket.spectatorMatchId = null;
    });

    /**
     * Code Update Sync (Broadcasts to Opponent & Spectators)
     */
    socket.on('code_update', ({ roomId, code, language }) => {
      if (socket.isSpectator) return; // Ignore if spectator attempts code_update

      if (activeRooms[roomId]) {
        if (!activeRooms[roomId].playerCode) activeRooms[roomId].playerCode = {};
        activeRooms[roomId].playerCode[userId] = { code, language };
      }

      socket.to(roomId).emit('opponent_code_update', { code, language });
      socket.to(roomId).emit('spectator_code_update', { userId, username: socket.user.username, code, language });
    });

    /**
     * Real-time Live Reaction Handler (Rate-limited, transient room broadcast)
     */
    socket.on('send_reaction', ({ roomId, emoji }) => {
      const ALLOWED_EMOJIS = ['🔥', '😂', '😮', '👏', '💀', '❤️'];
      if (!roomId || !emoji || !ALLOWED_EMOJIS.includes(emoji)) return;

      const now = Date.now();
      if (socket.lastReactionTime && now - socket.lastReactionTime < 2000) {
        return; // Silently ignore reactions sent within 2s cooldown window
      }
      socket.lastReactionTime = now;

      io.to(roomId).emit('reaction_received', {
        id: `${userId}_${now}_${Math.random().toString(36).substring(2, 6)}`,
        userId,
        username: socket.user.username,
        emoji,
        createdAt: now,
      });
    });

    /**
     * Run Code (With Spectator Read-Only Guard & Submission Lock)
     */
    socket.on('run_code', async ({ roomId, code, language = 'javascript' }) => {
      try {
        const match = await Match.findById(roomId).populate('problem');
        if (!match || match.status !== 'ACTIVE') {
          socket.emit('code_result', { error: 'Match is closed. Submissions locked.' });
          return;
        }

        // SECURITY GUARD: Reject Spectator Code Execution
        const p1Id = match.player1.toString();
        const p2Id = match.player2.toString();
        if (socket.isSpectator || (userId !== p1Id && userId !== p2Id)) {
          socket.emit('code_result', { error: 'Spectators are read-only and cannot execute code or alter match state.' });
          return;
        }

        const allowedLangs = ['javascript', 'python', 'java', 'cpp'];
        if (!allowedLangs.includes(language) || !code || typeof code !== 'string') {
          socket.emit('code_result', { error: 'Invalid language or code' });
          return;
        }

        socket.emit('code_running');

        const problem = match.problem || (await getProblemForMatch());
        const evalResult = await evaluateSubmission({
          problem,
          code,
          language,
          isSubmit: false,
        });

        socket.emit('code_result', evalResult);
      } catch (err) {
        socket.emit('code_result', { error: err.message || 'Execution error' });
      }
    });

    /**
     * Submit Code & Winner Detection (Race-Condition Protected)
     */
    socket.on('submit_code', async ({ roomId, code, language = 'javascript' }) => {
      try {
        const match = await Match.findById(roomId).populate('problem');
        if (!match || match.status !== 'ACTIVE') {
          socket.emit('submission_result', { error: 'Match is closed. Submissions locked.' });
          return;
        }

        // SECURITY GUARD: Reject Spectator Code Submission
        const p1Id = match.player1.toString();
        const p2Id = match.player2.toString();
        if (socket.isSpectator || (userId !== p1Id && userId !== p2Id)) {
          socket.emit('submission_result', { error: 'Spectators are read-only and cannot execute code or alter match state.' });
          return;
        }

        const allowedLangs = ['javascript', 'python', 'java', 'cpp'];
        if (!allowedLangs.includes(language) || !code || typeof code !== 'string') {
          socket.emit('submission_result', { error: 'Invalid language or code' });
          return;
        }

        socket.emit('code_running');

        const problem = match.problem || (await getProblemForMatch());
        const evalResult = await evaluateSubmission({
          problem,
          code,
          language,
          isSubmit: true,
        });

        socket.emit('submission_result', evalResult);

        // Notify room of submission activity
        io.to(roomId).emit('player_submitted', {
          userId,
          username: socket.user.username,
          language,
          allPassed: evalResult.allPassed,
        });

        // WINNER DETECTION: Only if ALL hidden test cases pass
        if (evalResult.allPassed) {
          const winnerId = userId;
          const loserId = match.player1.toString() === winnerId ? match.player2.toString() : match.player1.toString();

          // Race-condition safe atomic match completion
          const finishResult = await finishMatch({
            matchId: roomId,
            winnerId,
            loserId,
            status: 'FINISHED',
            reason: 'Passed all test cases',
            submissionLanguage: language,
          });

          // Prevent duplicate completion events if already finished
          if (!finishResult.alreadyFinished) {
            const winnerUser = await User.findById(winnerId).select('username');
            const loserUser = await User.findById(loserId).select('username');
            const winnerUsername = winnerUser?.username || 'Winner';
            const loserUsername = loserUser?.username || 'Loser';

            const completionPayload = {
              matchId: roomId,
              winnerId,
              loserId,
              winnerUsername,
              loserUsername,
              reason: `${winnerUsername} passed all test cases!`,
              ratingChanges: finishResult.ratingChanges,
              winnerRatingChange: finishResult.ratingChanges.winner,
              loserRatingChange: finishResult.ratingChanges.loser,
              submissionLanguage: language,
              finishedAt: finishResult.match.finishedAt,
            };

            // Emit match_completed to room
            io.to(roomId).emit('match_completed', completionPayload);

            // Emit individual match_won and match_lost events
            if (activeRooms[roomId]) {
              const roomPlayers = activeRooms[roomId].players;
              for (const pid in roomPlayers) {
                const playerSocketId = roomPlayers[pid].id;
                if (pid === winnerId) {
                  io.to(playerSocketId).emit('match_won', {
                    matchId: roomId,
                    winnerId,
                    loserId,
                    winnerUsername,
                    loserUsername,
                    ratingChanges: finishResult.ratingChanges,
                    ratingChange: finishResult.ratingChanges.winner,
                    reason: 'You passed all test cases!',
                  });
                } else {
                  io.to(playerSocketId).emit('match_lost', {
                    matchId: roomId,
                    winnerId,
                    loserId,
                    winnerUsername,
                    loserUsername,
                    ratingChanges: finishResult.ratingChanges,
                    ratingChange: finishResult.ratingChanges.loser,
                    reason: `${winnerUsername} solved the problem first.`,
                  });
                }
              }

              Object.values(activeRooms[roomId].disconnectTimers).forEach(clearTimeout);
              delete activeRooms[roomId];
            }
          }
        }
      } catch (err) {
        console.error('Error submitting code:', err);
        socket.emit('submission_result', { error: err.message || 'Submission error' });
      }
    });

    /**
     * Forfeit / Exit Match
     */
    socket.on('forfeit_match', async ({ roomId, matchId }) => {
      const targetRoomId = roomId || matchId;
      if (!targetRoomId) {
        socket.emit('forfeit_error', { message: 'Room ID is required.' });
        return;
      }

      try {
        const match = await Match.findById(targetRoomId);
        if (!match || match.status !== 'ACTIVE') {
          if (activeRooms[targetRoomId]) {
            Object.values(activeRooms[targetRoomId].disconnectTimers || {}).forEach(clearTimeout);
            delete activeRooms[targetRoomId];
          }
          waitingQueue = waitingQueue.filter((item) => item.userId !== userId);
          socket.emit('forfeit_acknowledged', { matchId: targetRoomId, success: true });
          return;
        }

        const p1Id = match.player1.toString();
        const p2Id = match.player2.toString();

        if (userId !== p1Id && userId !== p2Id) {
          socket.emit('forfeit_error', { message: 'Access denied.' });
          return;
        }

        const opponentUserId = p1Id === userId ? p2Id : p1Id;

        // Atomically finish match with status FORFEITED and execute standard rating update pipeline
        const finishResult = await finishMatch({
          matchId: targetRoomId,
          winnerId: opponentUserId,
          loserId: userId,
          status: 'FORFEITED',
          reason: `${socket.user.username} forfeited the match.`,
        });

        // Complete server-side session cleanup:
        // 1. Remove player from matchmaking queue if present
        waitingQueue = waitingQueue.filter((item) => item.userId !== userId);

        // 2. Clear room state and all pending disconnect timers
        if (activeRooms[targetRoomId]) {
          Object.values(activeRooms[targetRoomId].disconnectTimers || {}).forEach(clearTimeout);
          delete activeRooms[targetRoomId];
        }

        // 3. Socket leave room
        socket.leave(targetRoomId);

        // 4. Emit match result events to room sockets
        if (!finishResult.alreadyFinished) {
          const completionPayload = {
            matchId: targetRoomId,
            winnerId: opponentUserId,
            loserId: userId,
            reason: `${socket.user.username} forfeited the match.`,
            ratingChanges: finishResult.ratingChanges,
            finishedAt: finishResult.match.finishedAt,
            status: 'FORFEITED',
          };

          io.to(targetRoomId).emit('match_completed', completionPayload);

          io.to(targetRoomId).emit('match_abandoned', {
            matchId: targetRoomId,
            winnerId: opponentUserId,
            loserId: userId,
            reason: `${socket.user.username} forfeited the match.`,
            ratingChanges: finishResult.ratingChanges,
          });
        }

        // 5. Send explicit forfeit acknowledgment to client so frontend can safely redirect
        socket.emit('forfeit_acknowledged', {
          matchId: targetRoomId,
          success: true,
          ratingChange: finishResult.ratingChanges ? finishResult.ratingChanges.loser : 0,
        });

        console.log(`Match ${targetRoomId} forfeited by ${socket.user.username}. Session cleaned up.`);
      } catch (err) {
        console.error('Error handling forfeit_match:', err);
        socket.emit('forfeit_error', { message: err.message || 'Error executing forfeit.' });
      }
    });

    /**
     * Handle Disconnection & Grace Period
     */
    socket.on('disconnect', () => {
      waitingQueue = waitingQueue.filter((item) => item.socketId !== socket.id && item.userId !== userId);

      // Clean up spectator tracking if socket was spectating
      if (socket.isSpectator && socket.spectatorMatchId && activeRooms[socket.spectatorMatchId]) {
        const room = activeRooms[socket.spectatorMatchId];
        if (room.spectators && room.spectators[socket.id]) {
          delete room.spectators[socket.id];
          const spectatorCount = Object.keys(room.spectators).length;
          io.to(socket.spectatorMatchId).emit('spectator_count_updated', {
            matchId: socket.spectatorMatchId,
            spectatorCount,
          });
        }
      }

      for (const roomId in activeRooms) {
        const room = activeRooms[roomId];
        if (room.players[userId]) {
          room.players[userId].status = 'DISCONNECTED';

          io.to(roomId).emit('player_presence_changed', {
            userId,
            username: socket.user.username,
            status: 'DISCONNECTED',
            gracePeriodSeconds: 30,
            players: Object.values(room.players),
          });

          if (room.disconnectTimers[userId]) {
            clearTimeout(room.disconnectTimers[userId]);
          }

          room.disconnectTimers[userId] = setTimeout(async () => {
            try {
              const match = await Match.findById(roomId);
              if (match && match.status === 'ACTIVE') {
                const opponentUserId = match.player1.toString() === userId ? match.player2.toString() : match.player1.toString();

                const finishResult = await finishMatch({
                  matchId: roomId,
                  winnerId: opponentUserId,
                  loserId: userId,
                  status: 'ABANDONED',
                  reason: 'Player disconnected and failed to return within 30s grace period',
                });

                if (!finishResult.alreadyFinished) {
                  io.to(roomId).emit('match_abandoned', {
                    matchId: roomId,
                    winnerId: opponentUserId,
                    loserId: userId,
                    reason: `${socket.user.username} abandoned the match`,
                    ratingChanges: finishResult.ratingChanges,
                  });
                }
              }
            } catch (err) {
              console.error('Error executing match abandonment:', err);
            } finally {
              delete activeRooms[roomId];
            }
          }, 30000);

          break;
        }
      }
    });
  });
};

module.exports = handleSockets;
