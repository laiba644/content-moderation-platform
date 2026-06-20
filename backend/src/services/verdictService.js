const Policy = require("../models/Policy");

/**
 * Given raw AI classification results, applies the CURRENT policy config to:
 * 1. Filter out disabled categories (skipped entirely)
 * 2. Treat below-threshold detections as inconclusive ("clear")
 * 3. Determine overall outcome: Blocked > Flagged for Review > Approved
 *
 * Also returns a snapshot of the policy config used, for audit/non-retroactivity.
 */
const computeVerdict = async (rawResults) => {
  const policies = await Policy.find({});
  const policyMap = {};
  policies.forEach((p) => (policyMap[p.category] = p));

  const categoryResults = [];
  const policySnapshot = [];
  let outcome = "Approved";

  for (const raw of rawResults) {
    const policy = policyMap[raw.category];
    if (!policy) continue; // unknown category, ignore

    policySnapshot.push({
      category: policy.category,
      enabled: policy.enabled,
      confidenceThreshold: policy.confidenceThreshold,
      enforcement: policy.enforcement,
    });

    if (!policy.enabled) {
      // Disabled categories are skipped during screening entirely
      continue;
    }

    const meetsThreshold = raw.result === "detected" && raw.confidence >= policy.confidenceThreshold;

    categoryResults.push({
      category: raw.category,
      result: meetsThreshold ? "detected" : "clear",
      confidence: raw.confidence,
      reasoning: raw.reasoning,
    });

    if (meetsThreshold) {
      if (policy.enforcement === "Auto-Block") {
        outcome = "Blocked"; // highest severity, short-circuits further downgrades
      } else if (policy.enforcement === "Flag for Review" && outcome !== "Blocked") {
        outcome = "Flagged for Review";
      }
    }
  }

  return { outcome, categoryResults, policySnapshot };
};

module.exports = { computeVerdict };
