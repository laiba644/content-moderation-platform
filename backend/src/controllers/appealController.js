const Appeal = require("../models/Appeal");
const Submission = require("../models/Submission");

// POST /api/appeals  (user files appeal on a Flagged/Blocked submission)
const createAppeal = async (req, res) => {
  try {
    const { submissionId, justification } = req.body;

    if (!submissionId || !justification || justification.trim().length === 0) {
      return res.status(400).json({ message: "submissionId and justification are required" });
    }

    const submission = await Submission.findById(submissionId);
    if (!submission) {
      return res.status(404).json({ message: "Submission not found" });
    }

    if (submission.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "You can only appeal your own submissions" });
    }

    if (!["Flagged for Review", "Blocked"].includes(submission.outcome)) {
      return res.status(400).json({ message: "Only Flagged or Blocked submissions can be appealed" });
    }

    const existingPending = await Appeal.findOne({ submission: submissionId, status: "Pending" });
    if (existingPending) {
      return res.status(409).json({ message: "An appeal is already pending for this submission" });
    }

    const appeal = await Appeal.create({
      submission: submissionId,
      user: req.user._id,
      justification,
    });

    res.status(201).json(appeal);
  } catch (err) {
    res.status(500).json({ message: "Failed to create appeal", error: err.message });
  }
};

// GET /api/appeals/mine  (user: track own appeal statuses)
const getMyAppeals = async (req, res) => {
  try {
    const appeals = await Appeal.find({ user: req.user._id })
      .populate("submission")
      .sort({ createdAt: -1 });
    res.json(appeals);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch appeals", error: err.message });
  }
};

// GET /api/appeals/admin/queue  (admin: pending appeals queue)
const getAppealQueue = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = status ? { status } : { status: "Pending" };

    const appeals = await Appeal.find(filter)
      .populate("submission")
      .populate("user", "name email")
      .sort({ createdAt: 1 }); // oldest first, FIFO queue
    res.json(appeals);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch appeal queue", error: err.message });
  }
};

// PATCH /api/appeals/:id/resolve  (admin: accept or reject)
const resolveAppeal = async (req, res) => {
  try {
    const { decision, adminResponse } = req.body; // decision: "Accepted" | "Rejected"

    if (!["Accepted", "Rejected"].includes(decision)) {
      return res.status(400).json({ message: "decision must be 'Accepted' or 'Rejected'" });
    }

    const appeal = await Appeal.findById(req.params.id);
    if (!appeal) {
      return res.status(404).json({ message: "Appeal not found" });
    }
    if (appeal.status !== "Pending") {
      return res.status(400).json({ message: "This appeal has already been resolved" });
    }

    appeal.status = decision;
    appeal.adminResponse = adminResponse || "";
    appeal.reviewedBy = req.user._id;
    appeal.reviewedAt = new Date();
    await appeal.save();

    // On acceptance, override the submission verdict to Approved
    if (decision === "Accepted") {
      await Submission.findByIdAndUpdate(appeal.submission, {
        outcome: "Approved",
        overriddenByAppeal: true,
      });
    }

    res.json(appeal);
  } catch (err) {
    res.status(500).json({ message: "Failed to resolve appeal", error: err.message });
  }
};

module.exports = { createAppeal, getMyAppeals, getAppealQueue, resolveAppeal };
