/**
 * Contest Service
 * Business logic for contest creation, standings computation, analytics, and user summaries.
 */
const Contest = require('../models/Contest');
const ContestSubmission = require('../models/ContestSubmission');
const Problem = require('../models/Problem');

/**
 * Seed sample official contests if collection is empty
 */
const seedDefaultContests = async () => {
  try {
    const count = await Contest.countDocuments();
    if (count > 0) return;

    const problems = await Problem.find().limit(4);
    if (problems.length === 0) return;

    const now = new Date();
    const startTimeUpcoming = new Date(now.getTime() + 2 * 3600 * 1000); // 2 hours from now
    const endTimeUpcoming = new Date(startTimeUpcoming.getTime() + 90 * 60 * 1000); // 90 mins duration

    const startTimeRunning = new Date(now.getTime() - 15 * 60 * 1000); // started 15 mins ago
    const endTimeRunning = new Date(startTimeRunning.getTime() + 90 * 60 * 1000); // 90 mins duration

    const problemSet = problems.map((p, idx) => ({
      problem: p._id,
      index: String.fromCharCode(65 + idx), // A, B, C, D
      points: (idx + 1) * 500,
    }));

    await Contest.create([
      {
        title: 'Weekly CodeDuel Contest 42',
        description: 'Official weekly competitive contest. Solve 4 problems in 90 minutes. Ranked match points applied upon completion.',
        startTime: startTimeUpcoming,
        endTime: endTimeUpcoming,
        durationMinutes: 90,
        difficulty: 'Mixed',
        rated: true,
        visibility: 'PUBLIC',
        registrationOpen: true,
        status: 'UPCOMING',
        problemSet,
      },
      {
        title: 'Live Flash Duel Championship',
        description: 'Fast-paced algorithmic challenge currently in progress!',
        startTime: startTimeRunning,
        endTime: endTimeRunning,
        durationMinutes: 90,
        difficulty: 'Medium',
        rated: true,
        visibility: 'PUBLIC',
        registrationOpen: true,
        status: 'RUNNING',
        problemSet,
      },
    ]);

    console.log('Seeded sample default contests successfully');
  } catch (err) {
    console.error('Error seeding default contests:', err);
  }
};

/**
 * Compute Contest Standings
 */
const getContestStandings = async (contestId) => {
  const contest = await Contest.findById(contestId).populate('registeredUsers.user', 'username rating');
  if (!contest) throw new Error('Contest not found');

  const submissions = await ContestSubmission.find({ contest: contestId })
    .populate('user', 'username rating')
    .sort({ submittedAt: 1 });

  // Map user standings
  const userMap = {};

  // Initialize registered users
  (contest.registeredUsers || []).forEach((r) => {
    if (r.user) {
      const uid = r.user._id.toString();
      userMap[uid] = {
        userId: uid,
        username: r.user.username,
        rating: r.user.rating || 1200,
        solvedCount: 0,
        totalPenalty: 0,
        problems: {}, // { 'A': { solved: false, penalty: 0, wrongAttempts: 0, timeMinutes: 0 } }
      };
    }
  });

  // Process all submissions chronologically
  submissions.forEach((sub) => {
    const uid = sub.user?._id?.toString() || sub.user?.toString();
    if (!uid) return;

    if (!userMap[uid]) {
      userMap[uid] = {
        userId: uid,
        username: sub.user?.username || 'User',
        rating: sub.user?.rating || 1200,
        solvedCount: 0,
        totalPenalty: 0,
        problems: {},
      };
    }

    const pIdx = sub.problemIndex;
    if (!userMap[uid].problems[pIdx]) {
      userMap[uid].problems[pIdx] = {
        solved: false,
        penalty: 0,
        wrongAttempts: 0,
        timeMinutes: 0,
      };
    }

    const pState = userMap[uid].problems[pIdx];

    // Ignore submissions after problem already solved
    if (pState.solved) return;

    if (sub.verdict === 'ACCEPTED') {
      pState.solved = true;
      const subTime = new Date(sub.submittedAt).getTime();
      const startTime = new Date(contest.startTime).getTime();
      const timeMinutes = Math.max(0, Math.floor((subTime - startTime) / 60000));
      pState.timeMinutes = timeMinutes;
      pState.penalty = timeMinutes + (pState.wrongAttempts * 20);

      userMap[uid].solvedCount += 1;
      userMap[uid].totalPenalty += pState.penalty;
    } else {
      pState.wrongAttempts += 1;
    }
  });

  // Convert to array and sort
  const standings = Object.values(userMap).sort((a, b) => {
    if (b.solvedCount !== a.solvedCount) {
      return b.solvedCount - a.solvedCount; // Higher solved count first
    }
    return a.totalPenalty - b.totalPenalty; // Lower penalty time first
  });

  // Assign ranks
  standings.forEach((st, idx) => {
    st.rank = idx + 1;
  });

  return standings;
};

/**
 * Get Overall Contest Analytics (MongoDB Aggregation)
 */
const getContestAnalytics = async (contestId) => {
  const contest = await Contest.findById(contestId);
  if (!contest) throw new Error('Contest not found');

  const totalParticipants = contest.registeredUsers ? contest.registeredUsers.length : 0;

  const stats = await ContestSubmission.aggregate([
    { $match: { contest: contest._id } },
    {
      $group: {
        _id: null,
        totalSubmissions: { $sum: 1 },
        acceptedSubmissions: {
          $sum: { $cond: [{ $eq: ['$verdict', 'ACCEPTED'] }, 1, 0] },
        },
        fastestAcceptedSubmissionMs: {
          $min: {
            $cond: [{ $eq: ['$verdict', 'ACCEPTED'] }, '$executionTimeMs', null],
          },
        },
      },
    },
  ]);

  const aggregateResult = stats[0] || {
    totalSubmissions: 0,
    acceptedSubmissions: 0,
    fastestAcceptedSubmissionMs: 0,
  };

  const totalSubmissions = aggregateResult.totalSubmissions;
  const acceptedSubmissions = aggregateResult.acceptedSubmissions;
  const acceptanceRate = totalSubmissions > 0
    ? Math.round((acceptedSubmissions / totalSubmissions) * 10000) / 100
    : 0;

  // Problem-level aggregation
  const problemStats = await ContestSubmission.aggregate([
    { $match: { contest: contest._id } },
    {
      $group: {
        _id: '$problemIndex',
        total: { $sum: 1 },
        accepted: { $sum: { $cond: [{ $eq: ['$verdict', 'ACCEPTED'] }, 1, 0] } },
      },
    },
  ]);

  let mostSolvedProblem = 'N/A';
  let hardestProblem = 'N/A';
  let maxSolved = -1;
  let minAcceptRate = 101;

  problemStats.forEach((p) => {
    if (p.accepted > maxSolved) {
      maxSolved = p.accepted;
      mostSolvedProblem = p._id;
    }
    const rate = p.total > 0 ? (p.accepted / p.total) * 100 : 100;
    if (rate < minAcceptRate) {
      minAcceptRate = rate;
      hardestProblem = p._id;
    }
  });

  // Calculate average solve time
  const acceptedSubmissionsList = await ContestSubmission.find({
    contest: contest._id,
    verdict: 'ACCEPTED',
  }).select('submittedAt');

  let totalSolveMinutes = 0;
  const startMs = new Date(contest.startTime).getTime();
  acceptedSubmissionsList.forEach((sub) => {
    const subMs = new Date(sub.submittedAt).getTime();
    const solveMins = Math.max(0, Math.floor((subMs - startMs) / 60000));
    totalSolveMinutes += solveMins;
  });

  const averageSolveTimeMinutes = acceptedSubmissionsList.length > 0
    ? Math.round((totalSolveMinutes / acceptedSubmissionsList.length) * 10) / 10
    : 0;

  return {
    totalParticipants,
    totalSubmissions,
    acceptedSubmissions,
    acceptanceRate,
    fastestAcceptedSubmissionMs: aggregateResult.fastestAcceptedSubmissionMs || 0,
    mostSolvedProblem,
    hardestProblem,
    averageSolveTimeMinutes,
  };
};

/**
 * Get User Contest Summary
 */
const getUserContestSummary = async (contestId, userId) => {
  const contest = await Contest.findById(contestId);
  if (!contest) throw new Error('Contest not found');

  const standings = await getContestStandings(contestId);
  const userStanding = standings.find((st) => st.userId === userId.toString());

  const userSubmissions = await ContestSubmission.find({
    contest: contestId,
    user: userId,
  });

  let acceptedCount = 0;
  let wrongSubmissions = 0;
  const langCount = {};

  userSubmissions.forEach((sub) => {
    if (sub.verdict === 'ACCEPTED') {
      acceptedCount += 1;
    } else {
      wrongSubmissions += 1;
    }
    langCount[sub.language] = (langCount[sub.language] || 0) + 1;
  });

  let favoriteLanguage = 'javascript';
  let maxLangCount = 0;
  Object.keys(langCount).forEach((lang) => {
    if (langCount[lang] > maxLangCount) {
      maxLangCount = langCount[lang];
      favoriteLanguage = lang;
    }
  });

  let totalScore = 0;
  if (userStanding && userStanding.problems) {
    contest.problemSet.forEach((item) => {
      if (userStanding.problems[item.index]?.solved) {
        totalScore += item.points || 500;
      }
    });
  }

  return {
    finalRank: userStanding ? userStanding.rank : standings.length + 1,
    solvedCount: userStanding ? userStanding.solvedCount : 0,
    totalPenalty: userStanding ? userStanding.totalPenalty : 0,
    acceptedCount,
    wrongSubmissions,
    totalSubmissions: userSubmissions.length,
    favoriteLanguage,
    totalScore,
  };
};

module.exports = {
  seedDefaultContests,
  getContestStandings,
  getContestAnalytics,
  getUserContestSummary,
};
