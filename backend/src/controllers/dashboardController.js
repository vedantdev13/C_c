/**
 * Dashboard Controller
 * Handles request/response logic for dashboard statistics.
 */
const { getUserDashboardStats } = require('../services/dashboardService');

/**
 * Get user dashboard stats
 * @route GET /api/dashboard/stats
 * @access Private
 */
const getDashboardStats = async (req, res) => {
  try {
    const stats = await getUserDashboardStats(req.user._id);
    res.json(stats);
  } catch (error) {
    res.status(500).json({ message: error.message || 'Error fetching dashboard stats' });
  }
};

module.exports = {
  getDashboardStats,
};
