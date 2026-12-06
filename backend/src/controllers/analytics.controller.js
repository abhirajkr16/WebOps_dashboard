const analyticsService = require("../services/analytics.service");

const getAnalyticsOverview = async (req, res) => {
  const overview = await analyticsService.getAnalyticsOverview();

  res.status(200).json({
    success: true,
    message: "Analytics overview retrieved successfully",
    data: overview,
  });
};

const getAnalyticsDistribution = async (req, res) => {
  const distribution = await analyticsService.getAnalyticsDistribution();

  res.status(200).json({
    success: true,
    message: "Analytics distribution retrieved successfully",
    data: distribution,
  });
};

module.exports = {
  getAnalyticsOverview,
  getAnalyticsDistribution,
};
