const { z } = require("zod");

const trendsQuerySchema = z
  .object({
    range: z
      .enum(["7d", "15d", "30d", "1y"], {
        error: "Invalid range. Use 7d, 15d, 30d, or 1y.",
      })
      .default("7d"),
    tz: z.string().trim().max(64).optional(),
  })
  .strict();

module.exports = {
  trendsQuerySchema,
};
