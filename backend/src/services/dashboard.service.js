const Page = require("../models/Page");
const { PAGE_STATUSES } = Page;
const getDashboardSummary = async () => {
  // MongoDB calculates the total and status distribution in one aggregation.
  const [result] = await Page.aggregate([
    {
      $facet: {
        totals: [
          {
            $count: "totalPages",
          },
        ],
        statuses: [
          {
            $group: {
              _id: "$status",
              count: { $sum: 1 },
            },
          },
        ],
      },
    },
  ]);

  const totalPages = result.totals[0]?.totalPages ?? 0;

  // Include every supported status, even when its count is zero.
  const statusCounts = Object.fromEntries(
    PAGE_STATUSES.map((status) => [status, 0]),
  );

  for (const item of result.statuses) {
    statusCounts[item._id] = item.count;
  }

  return {
    totalPages,
    published: statusCounts.published,
    draft: statusCounts.draft,
    inReview: statusCounts.in_review,
    archived: statusCounts.archived,
    statusDistribution: PAGE_STATUSES.map((status) => ({
      status,
      count: statusCounts[status],
    })),
  };
};

const getDashboardActivity = async () => {
  const now = new Date();

  // Use UTC calendar days consistently for storage and aggregation.
  const today = new Date(
    Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()),
  );

  const startDate = new Date(today);
  startDate.setUTCDate(startDate.getUTCDate() - 6);

  const activity = await Page.aggregate([
    {
      $match: {
        createdAt: {
          $gte: startDate,
          $lt: new Date(today.getTime() + 24 * 60 * 60 * 1000),
        },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: "UTC",
          },
        },
        count: { $sum: 1 },
      },
    },
    {
      $sort: {
        _id: 1,
      },
    },
  ]);

  const countsByDate = Object.fromEntries(
    activity.map((item) => [item._id, item.count]),
  );

  // Fill missing dates so the chart always receives seven data points.
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(startDate);
    date.setUTCDate(date.getUTCDate() + index);

    const dateKey = date.toISOString().slice(0, 10);

    return {
      date: dateKey,
      count: countsByDate[dateKey] ?? 0,
    };
  });
};

module.exports = {
  getDashboardSummary,
  getDashboardActivity,
};
