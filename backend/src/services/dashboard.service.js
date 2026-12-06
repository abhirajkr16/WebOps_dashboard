const ApiError = require("../utils/ApiError");
const Page = require("../models/Page");
const { PAGE_STATUSES } = Page;

const ACTIVITY_RANGE_DAYS = {
  "7d": 7,
  "15d": 15,
  "30d": 30,
};

const resolveTimeZone = (tz) => {
  if (typeof tz !== "string" || !tz.trim()) {
    return "UTC";
  }

  try {
    Intl.DateTimeFormat("en-US", { timeZone: tz.trim() });
    return tz.trim();
  } catch {
    return "UTC";
  }
};

const formatDateKeyInTz = (date, timeZone) =>
  new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(date);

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

const getDashboardActivity = async ({ range = "7d", tz } = {}) => {
  if (range !== "1y" && !ACTIVITY_RANGE_DAYS[range]) {
    throw new ApiError(400, "Invalid activity range. Use 7d, 15d, 30d, or 1y.");
  }

  const timeZone = resolveTimeZone(tz);
  const now = new Date();
  const todayKey = formatDateKeyInTz(now, timeZone);
  const [todayYear, todayMonth, todayDay] = todayKey.split("-").map(Number);

  if (range === "1y") {
    const startUtc = new Date(Date.UTC(todayYear, todayMonth - 12, 1, 0, 0, 0));
    // Pad by 1 day on both sides for timezone offsets; $dateToString groups accurately in timeZone.
    const matchStart = new Date(startUtc.getTime() - 24 * 60 * 60 * 1000);

    const activity = await Page.aggregate([
      {
        $match: {
          createdAt: {
            $gte: matchStart,
            $lte: now,
          },
        },
      },
      {
        $group: {
          _id: {
            $dateToString: {
              format: "%Y-%m",
              date: "$createdAt",
              timezone: timeZone,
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

    const countsByMonth = Object.fromEntries(
      activity.map((item) => [item._id, item.count]),
    );

    return Array.from({ length: 12 }, (_, index) => {
      const monthDate = new Date(
        Date.UTC(todayYear, todayMonth - 12 + index, 1),
      );
      const monthKey = monthDate.toISOString().slice(0, 7);

      return {
        date: monthKey,
        count: countsByMonth[monthKey] ?? 0,
      };
    });
  }

  const days = ACTIVITY_RANGE_DAYS[range];
  const anchorTodayUtc = new Date(Date.UTC(todayYear, todayMonth - 1, todayDay));
  const startDateUtc = new Date(anchorTodayUtc);
  startDateUtc.setUTCDate(startDateUtc.getUTCDate() - (days - 1));

  // Pad by 1 day to accommodate any UTC offset when matching before grouping in timeZone.
  const matchStart = new Date(startDateUtc.getTime() - 24 * 60 * 60 * 1000);

  const activity = await Page.aggregate([
    {
      $match: {
        createdAt: {
          $gte: matchStart,
          $lte: now,
        },
      },
    },
    {
      $group: {
        _id: {
          $dateToString: {
            format: "%Y-%m-%d",
            date: "$createdAt",
            timezone: timeZone,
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

  // Fill missing calendar days so the chart receives the full requested window.
  return Array.from({ length: days }, (_, index) => {
    const date = new Date(startDateUtc);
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
