/**
 * Contest Scheduler Service
 * Periodically checks server time to automatically transition contest statuses
 * (UPCOMING -> RUNNING -> FINISHED) and broadcast real-time socket events.
 */
const Contest = require('../models/Contest');

let isSchedulerBusy = false;

/**
 * Check and transition contest states based on server time
 */
const checkContestTransitions = async (io) => {
  if (isSchedulerBusy) return;
  isSchedulerBusy = true;

  try {
    const now = new Date();

    // 1. Transition UPCOMING -> RUNNING
    const startingContests = await Contest.find({
      status: 'UPCOMING',
      startTime: { $lte: now },
      endTime: { $gt: now },
    });

    for (const contest of startingContests) {
      contest.status = 'RUNNING';
      await contest.save();

      console.log(`[CONTEST SCHEDULER] Contest ${contest._id} (${contest.title}) AUTO-STARTED.`);
      if (io) {
        io.to(`contest_${contest._id}`).emit('contest_started', {
          contestId: contest._id.toString(),
          title: contest.title,
          status: 'RUNNING',
          startTime: contest.startTime,
          endTime: contest.endTime,
        });
      }
    }

    // 2. Transition RUNNING / UPCOMING -> FINISHED
    const finishingContests = await Contest.find({
      status: { $in: ['UPCOMING', 'RUNNING'] },
      endTime: { $lte: now },
    });

    for (const contest of finishingContests) {
      contest.status = 'FINISHED';
      await contest.save();

      console.log(`[CONTEST SCHEDULER] Contest ${contest._id} (${contest.title}) AUTO-FINISHED.`);
      if (io) {
        io.to(`contest_${contest._id}`).emit('contest_finished', {
          contestId: contest._id.toString(),
          title: contest.title,
          status: 'FINISHED',
          endTime: contest.endTime,
        });
      }
    }
  } catch (err) {
    console.error('Error in checkContestTransitions:', err);
  } finally {
    isSchedulerBusy = false;
  }
};

/**
 * Start periodic interval scheduler
 */
const startContestScheduler = (io, intervalMs = 3000) => {
  checkContestTransitions(io);
  return setInterval(() => {
    checkContestTransitions(io);
  }, intervalMs);
};

module.exports = {
  checkContestTransitions,
  startContestScheduler,
};
