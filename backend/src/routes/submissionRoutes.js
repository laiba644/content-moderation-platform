const express = require("express");
const router = express.Router();
const {
  createSubmissions,
  getMySubmissions,
  getSubmissionById,
  getAllSubmissions,
  overrideVerdict,
} = require("../controllers/submissionController");
const { protect, adminOnly } = require("../middleware/auth");
const upload = require("../middleware/upload");

// Admin routes first (more specific paths before /:id)
router.get("/admin/all", protect, adminOnly, getAllSubmissions);
router.patch("/:id/override", protect, adminOnly, overrideVerdict);

router.post("/", protect, upload.array("images", 10), createSubmissions);
router.get("/", protect, getMySubmissions);
router.get("/:id", protect, getSubmissionById);

module.exports = router;
