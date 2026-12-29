/**
 * Challenge Routes
 * Express endpoints for Private Friend Challenge Mode.
 */
const express = require('express');
const router = express.Router();
const { createChallenge, joinChallenge, getChallengeStatus } = require('../controllers/challengeController');
const { protect } = require('../middleware/authMiddleware');

router.post('/create', protect, createChallenge);
router.post('/join', protect, joinChallenge);
router.get('/status/:inviteCode', protect, getChallengeStatus);

module.exports = router;
