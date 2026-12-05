const express = require("express");
const dashboardController = require("../controllers/dashboard.controller");

const router = express.Router();

router.get("/summary", dashboardController.getDashboardSummary);
router.get("/activity", dashboardController.getDashboardActivity);

module.exports = router;
