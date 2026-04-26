const mongoose = require("mongoose");

const technicalQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Technical question is required"],
    },
    intention: {
      type: String,
      required: [true, "Intention is required"],
    },
    answer: {
      type: String,
      required: [true, "Answer is required"],
    },
  },
  {
    _id: false,
  },
);

const behavioralQuestionSchema = new mongoose.Schema(
  {
    question: {
      type: String,
      required: [true, "Technical question is required"],
    },
    intention: {
      type: String,
      required: [true, "Intention is required"],
    },
    answer: {
      type: String,
      required: [true, "Answer is required"],
    },
  },
  {
    _id: false,
  },
);

const skillGapSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: [true, "Skill is required"],
    },
    severity: {
      type: String,
      enum: ["not-mentioned", "mentioned"],
      required: [true, "Severity is required"],
    },
  },
  {
    _id: false,
  },
);

const matchedSkillSchema = new mongoose.Schema(
  {
    skill: {
      type: String,
      required: [true, "Skill is required"],
    },
  },
  {
    _id: false,
  },
);

const preparationPlanSchema = new mongoose.Schema({
  day: {
    type: Number,
    required: [true, "Day is required"],
  },
  focus: {
    type: String,
    required: [true, "Focus is required"],
  },
  tasks: [
    {
      type: String,
      required: [true, "Task is required"],
    },
  ],
});

const interviewReportSchema = new mongoose.Schema(
  {
    jobDescription: {
      type: String,
      required: [true, "Job description is required"],
    },
    resume: {
      type: String,
    },
    originalResume: {
      type: Buffer,
    },
    selfDescription: {
      type: String,
    },
    matchScore: {
      type: Number,
      min: 0,
      max: 100,
    },
    technicalQuestions: [technicalQuestionSchema],
    behavioralQuestions: [behavioralQuestionSchema],
    skillGaps: [skillGapSchema],
    matchedSkills: [matchedSkillSchema],
    preparationPlan: [preparationPlanSchema],
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "users",
    },
    title: {
      type: String,
      required: [true, "Job title is required"],
    },
    heatmapData: [
      {
        text: { type: String },
        score: { type: String, enum: ["red", "yellow", "green"] },
        reason: { type: String },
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
        _id: false,
      },
    ],
    heatmapSummary: {
      type: {
        overall_score: { type: Number, min: 0, max: 100, default: 0 },
        red_count: { type: Number, default: 0 },
        yellow_count: { type: Number, default: 0 },
        green_count: { type: Number, default: 0 },
        top_issues: [{ type: String }],
        quick_wins: [{ type: String }],
      },
      default: null,
      _id: false,
    },
    deepScore: {
      type: mongoose.Schema.Types.Mixed,
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

const interviewReportModel = mongoose.model(
  "InterviewReport",
  interviewReportSchema,
);

module.exports = interviewReportModel;
