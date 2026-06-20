const express = require("express");
const router = express.Router();
const {
  createAppeal,
  getMyAppeals,
  getAppealQueue,
  resolveAppeal,
} = require("../controllers/appealController");
const { protect, adminOnly } = require("../middleware/auth");

router.get("/admin/queue", protect, adminOnly, getAppealQueue);
router.patch("/:id/resolve", protect, adminOnly, resolveAppeal);

router.post("/", protect, createAppeal);
router.get("/mine", protect, getMyAppeals);

module.exports = router;
