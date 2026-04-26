const pdfParse = require("pdf-parse")
const { generateInterviewReport, generateResumePdf, generateHeatmapAnalysis, getDeepScore } = require("../services/ai.service")
const interviewReportModel = require("../models/interviewReport.model")




/**
 * @description Controller to generate interview report based on user self description, resume and job description.
 *              Also generates heatmap analysis in parallel for zero extra latency.
 */
async function generateInterViewReportController(req, res) {
    try {
        const { selfDescription = "", jobDescription = "" } = req.body
        const technicalQuestionCount = Number(req.body.technicalQuestionCount ?? 5)
        const behavioralQuestionCount = Number(req.body.behavioralQuestionCount ?? 5)
        const roadmapDayCount = Number(req.body.roadmapDayCount ?? 5)
        const resumeFile = req.file
        const hasSelfDescription = Boolean(selfDescription.trim())

        if (!jobDescription.trim()) {
            return res.status(400).json({
                message: "Job description is required."
            })
        }

        if (!resumeFile && !hasSelfDescription) {
            return res.status(400).json({
                message: "Please upload a resume PDF or provide self description."
            })
        }

        if (!Number.isInteger(technicalQuestionCount) || technicalQuestionCount < 1 || technicalQuestionCount > 20) {
            return res.status(400).json({ message: "Technical questions must be between 1 and 20." })
        }

        if (!Number.isInteger(behavioralQuestionCount) || behavioralQuestionCount < 1 || behavioralQuestionCount > 20) {
            return res.status(400).json({ message: "Behavioral questions must be between 1 and 20." })
        }

        if (!Number.isInteger(roadmapDayCount) || roadmapDayCount < 1 || roadmapDayCount > 30) {
            return res.status(400).json({ message: "Roadmap days must be between 1 and 30." })
        }

        let resumeText = ""
        if (resumeFile) {
            if (resumeFile.mimetype !== "application/pdf") {
                return res.status(400).json({
                    message: "Only PDF resumes are supported."
                })
            }

            const resumeContent = await (new pdfParse.PDFParse(Uint8Array.from(resumeFile.buffer))).getText()
            resumeText = resumeContent.text
        }

        // The text to analyze for heatmap: prefer parsed PDF text, fallback to selfDescription
        const heatmapText = resumeText || selfDescription

        // Run Gemini interview prep + heatmap + Python NLP scoring in PARALLEL
        const [reportResult, heatmapResult, scoreResult] = await Promise.allSettled([
            generateInterviewReport({
                resume: resumeText,
                selfDescription,
                jobDescription,
                technicalQuestionCount,
                behavioralQuestionCount,
                roadmapDayCount
            }),
            generateHeatmapAnalysis({
                resumeText: heatmapText,
                jobDescription
            }),
            getDeepScore(heatmapText, jobDescription)
        ])

        // Report must succeed (Gemini interview prep)
        if (reportResult.status === "rejected") {
            throw reportResult.reason
        }

        const interViewReportByAi = reportResult.value

        // Python scoring must succeed
        if (scoreResult.status === "rejected") {
            return res.status(503).json({
                message: "Scoring service temporarily unavailable"
            })
        }

        const deepScoreResult = scoreResult.value

        // Map Python NLP results to MongoDB fields
        const matchScore = Math.round(deepScoreResult.final_score)
        const skillGaps = (deepScoreResult.skill_details?.missing_skills || []).map(skill => ({
            skill,
            severity: "not-mentioned"
        }))
        const matchedSkills = (deepScoreResult.skill_details?.exact_matches || []).map(skill => ({
            skill
        }))

        // Heatmap is optional — graceful degradation
        let heatmapData = []
        let heatmapSummary = null
        if (heatmapResult.status === "fulfilled" && heatmapResult.value) {
            heatmapData = heatmapResult.value.lines || []
            heatmapSummary = heatmapResult.value.summary || null
            if (heatmapSummary) {
                heatmapSummary.overall_score = matchScore
            }
        } else {
            console.warn("Heatmap generation failed (non-blocking):", heatmapResult.reason?.message)
        }

        const interviewReport = await interviewReportModel.create({
            user: req.user.id,
            resume: resumeText,
            originalResume: resumeFile ? resumeFile.buffer : null,
            selfDescription,
            jobDescription,
            ...interViewReportByAi,
            matchScore,
            skillGaps,
            matchedSkills,
            heatmapData,
            heatmapSummary,
            deepScore: deepScoreResult
        })

        res.status(201).json({
            message: "Interview report generated successfully.",
            interviewReport
        })
    } catch (err) {
        console.error("Report generation error:", err);
        
        res.status(500).json({
            message: getFriendlyAiError(err)
        })
    }
}

/**
 * @description Controller to get interview report by interviewId.
 */
async function getInterviewReportByIdController(req, res) {

    const { interviewId } = req.params

    const interviewReport = await interviewReportModel.findOne({ _id: interviewId, user: req.user.id })

    if (!interviewReport) {
        return res.status(404).json({
            message: "Interview report not found."
        })
    }

    res.status(200).json({
        message: "Interview report fetched successfully.",
        interviewReport
    })
}


/** 
 * @description Controller to get all interview reports of logged in user.
 */
async function getAllInterviewReportsController(req, res) {
    const interviewReports = await interviewReportModel.find({ user: req.user.id }).sort({ createdAt: -1 }).select("-resume -selfDescription -jobDescription -__v -technicalQuestions -behavioralQuestions -skillGaps -preparationPlan -heatmapData -heatmapSummary")

    res.status(200).json({
        message: "Interview reports fetched successfully.",
        interviewReports
    })
}


/**
 * @description Controller to generate resume PDF based on user self description, resume and job description.
 */
async function generateResumePdfController(req, res) {
    try {
        const { interviewReportId } = req.params

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewReportId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        const { resume, jobDescription, selfDescription } = interviewReport

        const pdfBuffer = await generateResumePdf({ resume, jobDescription, selfDescription })

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `attachment; filename=resume_${interviewReportId}.pdf`
        })

        res.send(pdfBuffer)
    } catch (err) {
        res.status(500).json({
            message: getFriendlyAiError(err)
        })
    }
}

/**
 * @description Controller to generate and backfill heatmap for an existing interview report.
 */
async function generateHeatmapForReportController(req, res) {
    try {
        const { interviewId } = req.params

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        })

        if (!interviewReport) {
            return res.status(404).json({
                message: "Interview report not found."
            })
        }

        // Use stored resume text or self description
        const heatmapText = interviewReport.resume || interviewReport.selfDescription

        if (!heatmapText) {
            return res.status(400).json({
                message: "No resume or self description found in this report to analyze."
            })
        }

        const heatmapResult = await generateHeatmapAnalysis({
            resumeText: heatmapText,
            jobDescription: interviewReport.jobDescription
        })

        if (heatmapResult) {
            interviewReport.heatmapData = heatmapResult.lines || []
            interviewReport.heatmapSummary = heatmapResult.summary || null
            if (interviewReport.heatmapSummary && interviewReport.matchScore !== undefined) {
                interviewReport.heatmapSummary.overall_score = interviewReport.matchScore;
            }
            await interviewReport.save()
        }

        res.status(200).json({
            message: "Heatmap generated successfully.",
            heatmapData: interviewReport.heatmapData,
            heatmapSummary: interviewReport.heatmapSummary
        })
    } catch (err) {
        res.status(500).json({
            message: getFriendlyAiError(err)
        })
    }
}

/**
 * @description Controller to serve the originally uploaded resume PDF.
 */
async function getOriginalResumeController(req, res) {
    try {
        const { interviewId } = req.params

        const interviewReport = await interviewReportModel.findOne({
            _id: interviewId,
            user: req.user.id
        })

        if (!interviewReport || !interviewReport.originalResume) {
            return res.status(404).json({
                message: "Original resume not found."
            })
        }

        res.set({
            "Content-Type": "application/pdf",
            "Content-Disposition": `inline; filename=original_resume_${interviewId}.pdf`
        })

        res.send(interviewReport.originalResume)
    } catch (err) {
        res.status(500).json({
            message: err?.message || "Failed to fetch original resume."
        })
    }
}

function getFriendlyAiError(err) {
    if (!err) return "An unexpected error occurred.";
    
    const message = typeof err === 'string' ? err : (err.message || "");
    const status = err.status || "";

    if (message.includes("503") || message.includes("high demand") || status === "UNAVAILABLE") {
        return "The AI model is currently busy due to high demand. Please try again in a few moments.";
    }
    
    return message || "Failed to process request with AI.";
}

module.exports = { 
    generateInterViewReportController, 
    getInterviewReportByIdController, 
    getAllInterviewReportsController, 
    generateResumePdfController,
    generateHeatmapForReportController,
    getOriginalResumeController
}