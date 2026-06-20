const Submission = require("../models/Submission");
const Appeal = require("../models/Appeal");

// GET /api/analytics/overview  (admin dashboard data)
const getOverview = async (req, res) => {
  try {
    // Total submission volume over time (grouped by day)
    const volumeOverTime = await Submission.aggregate([
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$createdAt" } },
          count: { $sum: 1 },
        },
      },
      { $sort: { _id: 1 } },
    ]);

    // Verdict distribution by outcome
    const outcomeDistribution = await Submission.aggregate([
      { $group: { _id: "$outcome", count: { $sum: 1 } } },
    ]);

    // Verdict distribution by category (only counting "detected" results)
    const categoryDistribution = await Submission.aggregate([
      { $unwind: "$categoryResults" },
      { $match: { "categoryResults.result": "detected" } },
      { $group: { _id: "$categoryResults.category", count: { $sum: 1 } } },
      { $sort: { count: -1 } },
    ]);

    // Appeal volume + resolution rate + outcome breakdown
    const totalAppeals = await Appeal.countDocuments({});
    const appealOutcomes = await Appeal.aggregate([
      { $group: { _id: "$status", count: { $sum: 1 } } },
    ]);
    const resolvedAppeals = appealOutcomes
      .filter((a) => a._id !== "Pending")
      .reduce((sum, a) => sum + a.count, 0);
    const resolutionRate = totalAppeals > 0 ? (resolvedAppeals / totalAppeals) * 100 : 0;

    // Ranked users by submission count
    const usersBySubmissions = await Submission.aggregate([
      { $group: { _id: "$user", submissionCount: { $sum: 1 } } },
      { $sort: { submissionCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      { $unwind: "$userInfo" },
      { $project: { name: "$userInfo.name", email: "$userInfo.email", submissionCount: 1 } },
    ]);

    // Ranked users by violation count (submissions that are Flagged or Blocked)
    const usersByViolations = await Submission.aggregate([
      { $match: { outcome: { $in: ["Flagged for Review", "Blocked"] } } },
      { $group: { _id: "$user", violationCount: { $sum: 1 } } },
      { $sort: { violationCount: -1 } },
      { $limit: 10 },
      {
        $lookup: {
          from: "users",
          localField: "_id",
          foreignField: "_id",
          as: "userInfo",
        },
      },
      { $unwind: "$userInfo" },
      { $project: { name: "$userInfo.name", email: "$userInfo.email", violationCount: 1 } },
    ]);

    res.json({
      volumeOverTime,
      outcomeDistribution,
      categoryDistribution,
      appeals: {
        total: totalAppeals,
        resolutionRate: Math.round(resolutionRate * 10) / 10,
        breakdown: appealOutcomes,
      },
      usersBySubmissions,
      usersByViolations,
    });
  } catch (err) {
    res.status(500).json({ message: "Failed to compute analytics", error: err.message });
  }
};

module.exports = { getOverview };
