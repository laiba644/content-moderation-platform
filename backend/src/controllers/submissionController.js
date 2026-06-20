const Submission = require("../models/Submission");
const { classifyImage } = require("../services/aiModeration");
const { computeVerdict } = require("../services/verdictService");

// POST /api/submissions  (user uploads one or more images)
// Each image is screened independently and gets its own Submission + verdict
const createSubmissions = async (req, res) => {
  try {
    const files = req.files; // array, from multer.array("images")
    if (!files || files.length === 0) {
      return res.status(400).json({ message: "At least one image is required" });
    }

    const created = [];

    for (const file of files) {
      const rawResults = await classifyImage(file.path);
      const { outcome, categoryResults, policySnapshot } = await computeVerdict(rawResults);

      const submission = await Submission.create({
        user: req.user._id,
        imageUrl: `/uploads/${file.filename}`,
        imageName: file.originalname,
        outcome,
        categoryResults,
        policySnapshot,
        verdictTimestamp: new Date(),
      });

      created.push(submission);
    }

    res.status(201).json(created);
  } catch (err) {
    res.status(500).json({ message: "Submission failed", error: err.message });
  }
};

// GET /api/submissions  (current user's own history, with filters)
// Query params: outcome, category, startDate, endDate
const getMySubmissions = async (req, res) => {
  try {
    const { outcome, category, startDate, endDate } = req.query;
    const filter = { user: req.user._id };

    if (outcome) filter.outcome = outcome;
    if (category) filter["categoryResults.category"] = category;
    if (startDate || endDate) {
      filter.createdAt = {};
      if (startDate) filter.createdAt.$gte = new Date(startDate);
      if (endDate) filter.createdAt.$lte = new Date(endDate);
    }

    const submissions = await Submission.find(filter).sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch submissions", error: err.message });
  }
};

// GET /api/submissions/:id  (single submission detail, owner or admin only)
const getSubmissionById = async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id).populate("user", "name email");
    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    const isOwner = submission.user._id.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== "admin") {
      return res.status(403).json({ message: "Not authorized to view this submission" });
    }

    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch submission", error: err.message });
  }
};

// GET /api/submissions/admin/all  (admin: all submissions, for review queue/analytics)
const getAllSubmissions = async (req, res) => {
  try {
    const { outcome, category } = req.query;
    const filter = {};
    if (outcome) filter.outcome = outcome;
    if (category) filter["categoryResults.category"] = category;

    const submissions = await Submission.find(filter)
      .populate("user", "name email")
      .sort({ createdAt: -1 });
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch submissions", error: err.message });
  }
};

// PATCH /api/submissions/:id/override  (admin: manual verdict override)
const overrideVerdict = async (req, res) => {
  try {
    const { outcome } = req.body;
    const validOutcomes = ["Approved", "Flagged for Review", "Blocked"];
    if (!validOutcomes.includes(outcome)) {
      return res.status(400).json({ message: "Invalid outcome value" });
    }

    const submission = await Submission.findById(req.params.id);
    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    submission.outcome = outcome;
    submission.overriddenByAppeal = true;
    await submission.save();

    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: "Override failed", error: err.message });
  }
};

module.exports = {
  createSubmissions,
  getMySubmissions,
  getSubmissionById,
  getAllSubmissions,
  overrideVerdict,
};
