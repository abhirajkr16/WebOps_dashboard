const express = require("express");
const analyticsController = require("../controllers/analytics.controller");
const validate = require("../middleware/validate.middleware");
const { trendsQuerySchema } = require("../validators/analytics.validator");

const router = express.Router();

router.get("/overview", analyticsController.getAnalyticsOverview);
router.get("/distribution", analyticsController.getAnalyticsDistribution);
router.get(
  "/trends",
  validate(trendsQuerySchema, "query"),
  analyticsController.getAnalyticsTrends,
);

module.exports = router;
