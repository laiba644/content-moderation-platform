const Policy = require("../models/Policy");

const CATEGORIES = [
  "Graphic Violence",
  "Hate Symbols",
  "Self-Harm",
  "Extremist Propaganda",
  "Weapons & Contraband",
  "Harassment & Humiliation",
];

// Ensures every category has a Policy document. Runs once at server start.
// Safe to call every time the server restarts (idempotent).
const seedPolicies = async () => {
  for (const category of CATEGORIES) {
    const exists = await Policy.findOne({ category });
    if (!exists) {
      await Policy.create({
        category,
        enabled: true,
        confidenceThreshold: 70,
        enforcement: "Flag for Review",
      });
      console.log(`Seeded default policy for: ${category}`);
    }
  }
};

module.exports = { seedPolicies, CATEGORIES };
