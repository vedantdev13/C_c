/**
 * Dashboard Service
 * Calculates and returns user dashboard statistics. Single source of truth.
 */
const User = require('../models/User');

const getUserDashboardStats = async (userId) => {
  const user = await User.findById(userId);
  if (!user) {
    throw new Error('User not found');
  }

  const rating = user.rating !== undefined ? user.rating : 1200;
  const totalMatches = user.totalMatches !== undefined ? user.totalMatches : 0;
  const wins = user.wins !== undefined ? user.wins : 0;
  const losses = user.losses !== undefined ? user.losses : 0;
  const currentStreak = user.currentStreak !== undefined ? user.currentStreak : 0;
  const highestStreak = user.highestStreak !== undefined ? user.highestStreak : 0;

  // Calculate Win Rate inside backend only
  // Formula: wins / totalMatches * 100. Return 0 if totalMatches is 0.
  const winRate = totalMatches === 0 ? 0 : Math.round((wins / totalMatches) * 100);

  return {
    rating,
    totalMatches,
    wins,
    losses,
    winRate,
    currentStreak,
    highestStreak,
  };
};

module.exports = {
  getUserDashboardStats,
};
