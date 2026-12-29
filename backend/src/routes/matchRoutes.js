/**
 * Match Routes
 * Defines API endpoints for match data and access validation.
 */
const express = require('express');
const router = express.Router();
const { getMatchDetails, getActiveMatchStatus } = require('../controllers/matchController');
const { protect } = require('../middleware/authMiddleware');

router.get('/active', protect, getActiveMatchStatus);
router.get('/:matchId', protect, getMatchDetails);

module.exports = router;
