const Policy = require("../models/Policy");

// GET /api/policies  (admin: view all category configs)
const getPolicies = async (req, res) => {
  try {
    const policies = await Policy.find({}).sort({ category: 1 });
    res.json(policies);
  } catch (err) {
    res.status(500).json({ message: "Failed to fetch policies", error: err.message });
  }
};

// PATCH /api/policies/:category  (admin: update one category's config)
const updatePolicy = async (req, res) => {
  try {
    const { enabled, confidenceThreshold, enforcement } = req.body;

    const update = {};
    if (typeof enabled === "boolean") update.enabled = enabled;
    if (typeof confidenceThreshold === "number") {
      if (confidenceThreshold < 0 || confidenceThreshold > 100) {
        return res.status(400).json({ message: "confidenceThreshold must be between 0 and 100" });
      }
      update.confidenceThreshold = confidenceThreshold;
    }
    if (enforcement) {
      if (!["Auto-Block", "Flag for Review"].includes(enforcement)) {
        return res.status(400).json({ message: "Invalid enforcement value" });
      }
      update.enforcement = enforcement;
    }

    const policy = await Policy.findOneAndUpdate(
      { category: req.params.category },
      update,
      { new: true }
    );

    if (!policy) {
      return res.status(404).json({ message: "Category not found" });
    }

    res.json(policy);
  } catch (err) {
    res.status(500).json({ message: "Failed to update policy", error: err.message });
  }
};

module.exports = { getPolicies, updatePolicy };
