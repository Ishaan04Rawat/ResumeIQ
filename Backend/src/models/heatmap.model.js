const mongoose = require("mongoose");

const heatmapLineSchema = new mongoose.Schema(
  {
    text: { type: String, required: true },
    score: { type: String, enum: ["red", "yellow", "green"], required: true },
    reason: { type: String, required: true },
    suggestion: { type: String, default: "" },
    issue_type: {
      type: String,
      enum: [
        "passive_language",
        "no_quantification",
        "weak_verb",
        "missing_keywords",
        "good",
      ],
      default: "good",
    },
  },
  { _id: false },
);

const heatmapSummarySchema = new mongoose.Schema(
  {
    overall_score: { type: Number, min: 0, max: 100, default: 0 },
    red_count: { type: Number, default: 0 },
    yellow_count: { type: Number, default: 0 },
    green_count: { type: Number, default: 0 },
    top_issues: [{ type: String }],
    quick_wins: [{ type: String }],
  },
  { _id: false },
);

const heatmapSchema = new mongoose.Schema(
  {
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
      required: true,
    },
    heatmapData: [heatmapLineSchema],
    summary: heatmapSummarySchema,
  },
  { timestamps: true },
);

const HeatmapModel = mongoose.model("Heatmap", heatmapSchema);

module.exports = HeatmapModel;
