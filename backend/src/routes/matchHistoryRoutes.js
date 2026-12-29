/**
 * Match History Routes
 * Express routes for match history retrieval.
 */
const express = require('express');
const router = express.Router();
const { getMatchHistory } = require('../controllers/matchHistoryController');
const { getLiveMatches } = require('../controllers/liveMatchesController');
const { protect } = require('../middleware/authMiddleware');

router.get('/history', protect, getMatchHistory);
router.get('/live', protect, getLiveMatches);

module.exports = router;
