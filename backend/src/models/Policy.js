const mongoose = require("mongoose");

// One document per moderation category. Admins edit these directly.
const policySchema = new mongoose.Schema(
  {
    category: {
      type: String,
      required: true,
      unique: true,
      enum: [
        "Graphic Violence",
        "Hate Symbols",
        "Self-Harm",
        "Extremist Propaganda",
        "Weapons & Contraband",
        "Harassment & Humiliation",
      ],
    },
    enabled: { type: Boolean, default: true },
    confidenceThreshold: { type: Number, default: 70, min: 0, max: 100 },
    enforcement: {
      type: String,
      enum: ["Auto-Block", "Flag for Review"],
      default: "Flag for Review",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Policy", policySchema);
