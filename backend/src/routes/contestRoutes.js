/**
 * Contest Routes
 * Express routes for competitive contest management.
 */
const express = require('express');
const router = express.Router();
const {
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
} = require('../controllers/contestController');
const { protect } = require('../middleware/authMiddleware');

router.get('/', protect, getContests);
router.post('/register', protect, registerContest);
router.post('/unregister', protect, unregisterContest);
router.get('/:id', protect, getContestById);
router.get('/:id/lobby', protect, getContestLobby);
router.post('/:id/submit', protect, submitContestSolution);
router.get('/:id/submissions', protect, getContestSubmissions);
router.get('/:id/standings', protect, getStandings);
router.get('/:id/analytics', protect, getContestAnalyticsController);
router.get('/:id/my-summary', protect, getUserContestSummaryController);

module.exports = router;
