/**
 * Contest Controller
 * REST API handlers for contest management, registration, lobby, submissions, standings, analytics, and user summary.
 */
const Contest = require('../models/Contest');
const ContestSubmission = require('../models/ContestSubmission');
const Problem = require('../models/Problem');
const {
  seedDefaultContests,
  getContestStandings,
  getContestAnalytics,
  getUserContestSummary,
} = require('../services/contestService');
const { evaluateSubmission } = require('../services/problemService');

/**
 * Get All Contests
 * @route GET /api/contests
 * @access Private
 */
const getContests = async (req, res) => {
  try {
    await seedDefaultContests();

    const contests = await Contest.find().sort({ startTime: 1 });
    const userId = req.user._id.toString();

    const result = contests.map((c) => {
      const computedStatus = c.getComputedStatus();
      const isRegistered = c.registeredUsers.some(
        (r) => r.user && r.user.toString() === userId
      );

      return {
        id: c._id,
        title: c.title,
        description: c.description,
        startTime: c.startTime,
        endTime: c.endTime,
        durationMinutes: c.durationMinutes,
        difficulty: c.difficulty,
        rated: c.rated,
        visibility: c.visibility,
        registrationOpen: c.registrationOpen,
        status: computedStatus,
        participantCount: c.registeredUsers.length,
        problemCount: c.problemSet.length,
        isRegistered,
      };
    });

    res.json({ contests: result });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching contests' });
  }
};

/**
 * Get Contest Details (For Workspace & Details)
 * @route GET /api/contests/:id
 * @access Private
 */
const getContestById = async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id).populate({
      path: 'problemSet.problem',
      select: '-hiddenTestCases',
    });

    if (!contest) {
      return res.status(404).json({ message: 'Contest not found' });
    }

    const computedStatus = contest.getComputedStatus();
    const userId = req.user._id.toString();
    const isRegistered = contest.registeredUsers.some(
      (r) => r.user && r.user.toString() === userId
    );

    const now = new Date();
    const remainingSeconds = Math.max(
      0,
      Math.floor((new Date(contest.endTime).getTime() - now.getTime()) / 1000)
    );

    // Only expose problemSet if contest is RUNNING or FINISHED
    let problems = [];
    if (computedStatus === 'RUNNING' || computedStatus === 'FINISHED') {
      problems = contest.problemSet.map((item) => ({
        index: item.index,
        points: item.points,
        problem: item.problem,
      }));
    }

    res.json({
      id: contest._id,
      title: contest.title,
      description: contest.description,
      startTime: contest.startTime,
      endTime: contest.endTime,
      durationMinutes: contest.durationMinutes,
      difficulty: contest.difficulty,
      rated: contest.rated,
      visibility: contest.visibility,
      status: computedStatus,
      isRegistered,
      participantCount: contest.registeredUsers.length,
      problemCount: contest.problemSet.length,
      remainingSeconds,
      problems,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching contest' });
  }
};

/**
 * Register User for Contest
 * @route POST /api/contests/register
 * @access Private
 */
const registerContest = async (req, res) => {
  try {
    const { contestId } = req.body;
    const contest = await Contest.findById(contestId);

    if (!contest) {
      return res.status(404).json({ message: 'Contest not found' });
    }

    const computedStatus = contest.getComputedStatus();
    if (computedStatus !== 'UPCOMING' && !(computedStatus === 'RUNNING' && contest.registrationOpen)) {
      return res.status(400).json({ message: 'Registration is closed for this contest.' });
    }

    const userId = req.user._id;
    const alreadyRegistered = contest.registeredUsers.some(
      (r) => r.user && r.user.toString() === userId.toString()
    );

    if (alreadyRegistered) {
      return res.status(400).json({ message: 'User is already registered for this contest.' });
    }

    contest.registeredUsers.push({ user: userId, registeredAt: new Date() });
    await contest.save();

    res.json({
      message: 'Successfully registered for contest!',
      participantCount: contest.registeredUsers.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error registering for contest' });
  }
};

/**
 * Unregister User from Contest
 * @route POST /api/contests/unregister
 * @access Private
 */
const unregisterContest = async (req, res) => {
  try {
    const { contestId } = req.body;
    const contest = await Contest.findById(contestId);

    if (!contest) {
      return res.status(404).json({ message: 'Contest not found' });
    }

    const computedStatus = contest.getComputedStatus();
    if (computedStatus !== 'UPCOMING') {
      return res.status(400).json({ message: 'Cannot unregister after contest has started.' });
    }

    const userId = req.user._id.toString();
    contest.registeredUsers = contest.registeredUsers.filter(
      (r) => r.user && r.user.toString() !== userId
    );

    await contest.save();

    res.json({
      message: 'Successfully unregistered from contest.',
      participantCount: contest.registeredUsers.length,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error unregistering from contest' });
  }
};

/**
 * Get Contest Lobby Info
 * @route GET /api/contests/:id/lobby
 * @access Private
 */
const getContestLobby = async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) {
      return res.status(404).json({ message: 'Contest not found' });
    }

    const computedStatus = contest.getComputedStatus();
    const userId = req.user._id.toString();
    const isRegistered = contest.registeredUsers.some(
      (r) => r.user && r.user.toString() === userId
    );

    const now = new Date();
    const startMs = new Date(contest.startTime).getTime();
    const countdownSeconds = Math.max(0, Math.floor((startMs - now.getTime()) / 1000));

    res.json({
      id: contest._id,
      title: contest.title,
      description: contest.description,
      startTime: contest.startTime,
      endTime: contest.endTime,
      durationMinutes: contest.durationMinutes,
      difficulty: contest.difficulty,
      rated: contest.rated,
      visibility: contest.visibility,
      status: computedStatus,
      isRegistered,
      participantCount: contest.registeredUsers.length,
      problemCount: contest.problemSet.length,
      countdownSeconds,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching contest lobby' });
  }
};

/**
 * Submit Code Solution for a Contest Problem
 * @route POST /api/contests/:id/submit
 * @access Private
 */
const submitContestSolution = async (req, res) => {
  try {
    const contestId = req.params.id;
    const { problemId, problemIndex, code, language = 'javascript' } = req.body;

    const contest = await Contest.findById(contestId);
    if (!contest) {
      return res.status(404).json({ message: 'Contest not found' });
    }

    const computedStatus = contest.getComputedStatus();
    if (computedStatus === 'FINISHED') {
      return res.status(400).json({ message: 'Contest has finished. Submissions are closed.' });
    }

    if (computedStatus !== 'RUNNING') {
      return res.status(400).json({ message: 'Submissions are only allowed while contest is RUNNING.' });
    }

    const userId = req.user._id.toString();
    const isRegistered = contest.registeredUsers.some(
      (r) => r.user && r.user.toString() === userId
    );

    if (!isRegistered) {
      return res.status(403).json({ message: 'You must be registered for this contest to submit solutions.' });
    }

    const problemObj = await Problem.findById(problemId);
    if (!problemObj) {
      return res.status(404).json({ message: 'Problem not found' });
    }

    // Reuse problemService execution engine
    const evalResult = await evaluateSubmission({
      problem: problemObj,
      code,
      language,
      isSubmit: true,
    });

    const verdictMap = {
      'ACCEPTED': 'ACCEPTED',
      'WRONG_ANSWER': 'WRONG_ANSWER',
      'TIME_LIMIT_EXCEEDED': 'TIME_LIMIT_EXCEEDED',
      'COMPILE_ERROR': 'COMPILE_ERROR',
      'RUNTIME_ERROR': 'RUNTIME_ERROR',
    };
    const verdict = evalResult.allPassed ? 'ACCEPTED' : (verdictMap[evalResult.verdict] || 'WRONG_ANSWER');

    // Create ContestSubmission document
    const submission = await ContestSubmission.create({
      contest: contestId,
      user: req.user._id,
      problem: problemId,
      problemIndex,
      language,
      code,
      verdict,
      allPassed: evalResult.allPassed,
      passedTestCases: evalResult.passedCases || 0,
      totalTestCases: evalResult.totalCases || 0,
      executionTimeMs: evalResult.executionTimeMs || 10,
      submittedAt: new Date(),
    });

    // Notify room via socket if io is attached
    const io = req.app.get('io');
    if (io) {
      io.to(`contest_${contestId}`).emit('contest_submission', {
        contestId,
        username: req.user.username,
        problemIndex,
        verdict,
        allPassed: evalResult.allPassed,
      });

      const updatedStandings = await getContestStandings(contestId);
      io.to(`contest_${contestId}`).emit('contest_leaderboard_updated', {
        contestId,
        standings: updatedStandings,
      });
    }

    res.json({
      submissionId: submission._id,
      verdict,
      allPassed: evalResult.allPassed,
      passedCases: evalResult.passedCases,
      totalCases: evalResult.totalCases,
      error: evalResult.error,
      userOutput: evalResult.userOutput,
    });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error submitting contest solution' });
  }
};

/**
 * Get User Submissions for Contest
 * @route GET /api/contests/:id/submissions
 * @access Private
 */
const getContestSubmissions = async (req, res) => {
  try {
    const contestId = req.params.id;
    const submissions = await ContestSubmission.find({
      contest: contestId,
      user: req.user._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    res.json({ submissions });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching submissions' });
  }
};

/**
 * Get Contest Standings / Leaderboard
 * @route GET /api/contests/:id/standings
 * @access Private
 */
const getStandings = async (req, res) => {
  try {
    const standings = await getContestStandings(req.params.id);
    res.json({ standings });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching standings' });
  }
};

/**
 * Get Overall Contest Analytics
 * @route GET /api/contests/:id/analytics
 * @access Private
 */
const getContestAnalyticsController = async (req, res) => {
  try {
    const analytics = await getContestAnalytics(req.params.id);
    res.json({ analytics });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching contest analytics' });
  }
};

/**
 * Get Participant Summary for Contest
 * @route GET /api/contests/:id/my-summary
 * @access Private
 */
const getUserContestSummaryController = async (req, res) => {
  try {
    const summary = await getUserContestSummary(req.params.id, req.user._id);
    res.json({ summary });
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching user contest summary' });
  }
};

module.exports = {
  getContests,
  getContestById,
  registerContest,
  unregisterContest,
  getContestLobby,
  submitContestSolution,
  getContestSubmissions,
  getStandings,
  getContestAnalyticsController,
  getUserContestSummaryController,
};
