const Page = require("../models/Page");
const { PAGE_CATEGORIES, PAGE_PRIORITIES } = Page;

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

const getAnalyticsDistribution = async () => {
  // Compute category and priority counts in a single MongoDB aggregation.
  const [result] = await Page.aggregate([
    {
      $facet: {
        categories: [{ $group: { _id: "$category", count: { $sum: 1 } } }],
        priorities: [{ $group: { _id: "$priority", count: { $sum: 1 } } }],
      },
    },
  ]);

  const categoryCounts = Object.fromEntries(
    (result?.categories ?? []).map((item) => [item._id, item.count]),
  );
  const priorityCounts = Object.fromEntries(
    (result?.priorities ?? []).map((item) => [item._id, item.count]),
  );

  return {
    categoryDistribution: PAGE_CATEGORIES.map((category) => ({
      category,
      count: categoryCounts[category] ?? 0,
    })),
    priorityDistribution: PAGE_PRIORITIES.map((priority) => ({
      priority,
      count: priorityCounts[priority] ?? 0,
    })),
  };
};

module.exports = {
  getAnalyticsOverview,
  getAnalyticsDistribution,
};
