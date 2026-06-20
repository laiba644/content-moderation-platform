const mongoose = require("mongoose");

// Per-category result inside a verdict
const categoryResultSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    result: { type: String, enum: ["clear", "detected"], required: true },
    confidence: { type: Number, required: true }, // 0-100
    reasoning: { type: String, required: true },
  },
  { _id: false }
);

// Snapshot of the policy config active at submission time (for audit/non-retroactivity)
const policySnapshotSchema = new mongoose.Schema(
  {
    category: { type: String, required: true },
    enabled: { type: Boolean, required: true },
    confidenceThreshold: { type: Number, required: true },
    enforcement: { type: String, required: true },
  },
  { _id: false }
);

const submissionSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    imageUrl: { type: String, required: true }, // path/URL to stored image
    imageName: { type: String },

    outcome: {
      type: String,
      enum: ["Approved", "Flagged for Review", "Blocked"],
      default: "Approved",
    },

    categoryResults: [categoryResultSchema],
    policySnapshot: [policySnapshotSchema], // policy config active at time of submission

    // Appeal override tracking
    overriddenByAppeal: { type: Boolean, default: false },

    verdictTimestamp: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Submission", submissionSchema);
