const Page = require("../models/Page");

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

const aggregateDailyPageCreations = async ({ days, tz } = {}) => {
  const timeZone = resolveTimeZone(tz);
  const now = new Date();
  const todayKey = formatDateKeyInTz(now, timeZone);
  const [todayYear, todayMonth, todayDay] = todayKey.split("-").map(Number);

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

  // Fill every calendar day in the window so missing days return count 0.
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
  resolveTimeZone,
  formatDateKeyInTz,
  aggregateDailyPageCreations,
};
