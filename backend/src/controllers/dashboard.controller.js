const dashboardService = require("../services/dashboard.service");

const getDashboardSummary = async (req, res) => {
  const summary = await dashboardService.getDashboardSummary();

  res.status(200).json({
    success: true,
    message: "Dashboard summary retrieved successfully",
    data: summary,
  });
};

const getDashboardActivity = async (req, res) => {
  const activity = await dashboardService.getDashboardActivity();

  res.status(200).json({
    success: true,
    message: "Dashboard activity retrieved successfully",
    data: activity,
  });
};

module.exports = {
  getDashboardSummary,
  getDashboardActivity,
};
