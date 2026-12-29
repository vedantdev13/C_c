/**
 * Live Matches Routes
 * Express routes for spectator live match discovery.
 */
const express = require('express');
const router = express.Router();
const { getLiveMatches } = require('../controllers/liveMatchesController');
const { protect } = require('../middleware/authMiddleware');

router.get('/live', protect, getLiveMatches);

module.exports = router;
