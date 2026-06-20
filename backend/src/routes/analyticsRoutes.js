const express = require("express");
const router = express.Router();
const { getOverview } = require("../controllers/analyticsController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/overview", protect, adminOnly, getOverview);

module.exports = router;
