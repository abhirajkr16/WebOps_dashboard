const Page = require("../models/Page");

const getAnalyticsOverview = async () => {
  // Calculate all overview counts in a single MongoDB aggregation pass.
  const [result] = await Page.aggregate([
    {
      $group: {
        _id: null,
        totalPages: { $sum: 1 },
        published: {
          $sum: { $cond: [{ $eq: ["$status", "published"] }, 1, 0] },
        },
        pendingReview: {
          $sum: { $cond: [{ $eq: ["$status", "in_review"] }, 1, 0] },
        },
        highPriority: {
          $sum: { $cond: [{ $eq: ["$priority", "high"] }, 1, 0] },
        },
      },
    },
  ]);

  const totalPages = result?.totalPages ?? 0;
  const published = result?.published ?? 0;
  const pendingReview = result?.pendingReview ?? 0;
  const highPriority = result?.highPriority ?? 0;
  const publishedRate =
    totalPages > 0 ? Math.round((published / totalPages) * 1000) / 10 : 0;

  return {
    totalPages,
    published,
    publishedRate,
    pendingReview,
    highPriority,
  };
};

module.exports = {
  getAnalyticsOverview,
};
