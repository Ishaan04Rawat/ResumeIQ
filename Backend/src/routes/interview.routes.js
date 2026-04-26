const express = require("express")
const authMiddleware = require("../middlewares/auth.middleware")
const interviewController = require("../controllers/interview.controller")
const upload = require("../middlewares/file.middleware")
const { GoogleGenAI } = require("@google/genai")
const HeatmapModel = require("../models/heatmap.model")

const genAI = new GoogleGenAI({ apiKey: process.env.GOOGLE_GENAI_API_KEY })

const interviewRouter = express.Router()



/**
 * @route POST /api/interview/
 * @description generate new interview report on the basis of user self description,resume pdf and job description.
 * @access private
 */
interviewRouter.post("/", authMiddleware.authUser, upload.single("resume"), interviewController.generateInterViewReportController)

/**
 * @route GET /api/interview/report/:interviewId
 * @description get interview report by interviewId.
 * @access private
 */
interviewRouter.get("/report/:interviewId", authMiddleware.authUser, interviewController.getInterviewReportByIdController)


/**
 * @route GET /api/interview/
 * @description get all interview reports of logged in user.
 * @access private
 */
interviewRouter.get("/", authMiddleware.authUser, interviewController.getAllInterviewReportsController)


/**
 * @route GET /api/interview/resume/pdf
 * @description generate resume pdf on the basis of user self description, resume content and job description.
 * @access private
 */
interviewRouter.post("/resume/pdf/:interviewReportId", authMiddleware.authUser, interviewController.generateResumePdfController)


/**
 * @route POST /api/interview/generate-heatmap/:interviewId
 * @description generate heatmap for an existing interview report.
 * @access private
 */
interviewRouter.post("/generate-heatmap/:interviewId", authMiddleware.authUser, interviewController.generateHeatmapForReportController)

/**
 * @route GET /api/interview/resume/original/:interviewId
 * @description get original uploaded resume PDF.
 * @access private
 */
interviewRouter.get("/resume/original/:interviewId", authMiddleware.authUser, interviewController.getOriginalResumeController)

module.exports = interviewRouter