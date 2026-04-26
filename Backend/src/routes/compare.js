const express = require("express");
const mongoose = require("mongoose");
const pdfParse = require("pdf-parse");
const upload = require("../middlewares/file.middleware");
const { authUser } = require("../middlewares/auth.middleware");
const { getDeepScore } = require("../services/ai.service");

const router = express.Router();

// Define Mongoose Schema directly here to satisfy "ONE new file" constraint
const ComparisonSchema = new mongoose.Schema({
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    jobDescription: String,
    scoreA: Object,
    scoreB: Object,
    winner: String,
    diff: Object,
    onlyInA: Array,
    onlyInB: Array,
    commonSkills: Array,
    createdAt: { type: Date, default: Date.now }
});

const Comparison = mongoose.models.Comparison || mongoose.model("Comparison", ComparisonSchema);

/**
 * POST /api/compare
 * Accepts multipart/form-data: resumeA, resumeB, jobDescription
 */
router.post("/", authUser, upload.fields([{ name: "resumeA", maxCount: 1 }, { name: "resumeB", maxCount: 1 }]), async (req, res) => {
    try {
        const { jobDescription } = req.body;
        const resumeAFile = req.files?.["resumeA"]?.[0];
        const resumeBFile = req.files?.["resumeB"]?.[0];

        if (!jobDescription || !jobDescription.trim()) {
            return res.status(400).json({ message: "Job description is required." });
        }

        if (!resumeAFile || !resumeBFile) {
            return res.status(400).json({ message: "Both Resume A and Resume B PDFs are required." });
        }

        if (resumeAFile.mimetype !== "application/pdf" || resumeBFile.mimetype !== "application/pdf") {
            return res.status(400).json({ message: "Both resumes must be PDF files." });
        }

        // Extract text
        let resumeAText, resumeBText;
        try {
            const parsedA = await new pdfParse.PDFParse(Uint8Array.from(resumeAFile.buffer)).getText();
            resumeAText = parsedA.text;
            const parsedB = await new pdfParse.PDFParse(Uint8Array.from(resumeBFile.buffer)).getText();
            resumeBText = parsedB.text;
        } catch (err) {
            console.error("PDF Parse error:", err);
            return res.status(400).json({ message: "Could not read one or both PDF files." });
        }

        // Call ML service in parallel
        let scoreA, scoreB;
        try {
            const results = await Promise.all([
                getDeepScore(resumeAText, jobDescription),
                getDeepScore(resumeBText, jobDescription)
            ]);
            scoreA = results[0];
            scoreB = results[1];
        } catch (err) {
            console.error("ML Service error:", err);
            return res.status(503).json({ message: "Scoring service unavailable" });
        }

        // Determine winner
        let winner = 'tie';
        if (scoreA.final_score > scoreB.final_score) winner = 'A';
        else if (scoreB.final_score > scoreA.final_score) winner = 'B';

        // Calculate differences
        const getScore = (scoreObj, key) => {
            if (!scoreObj || !scoreObj.breakdown) return 0;
            if (key === 'final_score') return scoreObj.final_score || 0;
            return scoreObj.breakdown[key]?.score || 0;
        };

        const diff = {
            final_score: getScore(scoreB, 'final_score') - getScore(scoreA, 'final_score'),
            semantic: getScore(scoreB, 'semantic_similarity') - getScore(scoreA, 'semantic_similarity'),
            skill_match: getScore(scoreB, 'skill_match') - getScore(scoreA, 'skill_match'),
            keyword_relevance: getScore(scoreB, 'keyword_relevance') - getScore(scoreA, 'keyword_relevance'),
            bullet_quality: getScore(scoreB, 'bullet_quality') - getScore(scoreA, 'bullet_quality'),
            completeness: getScore(scoreB, 'completeness') - getScore(scoreA, 'completeness')
        };

        // Skill parsing (from score.skill_details.exact_matches)
        const getSkills = (scoreObj) => {
            return new Set(scoreObj?.skill_details?.exact_matches || []);
        };

        const skillsA = getSkills(scoreA);
        const skillsB = getSkills(scoreB);

        const onlyInA = [...skillsA].filter(x => !skillsB.has(x));
        const onlyInB = [...skillsB].filter(x => !skillsA.has(x));
        const commonSkills = [...skillsA].filter(x => skillsB.has(x));

        // Save to DB
        const comparison = await Comparison.create({
            user: req.user.id,
            jobDescription: jobDescription.slice(0, 500),
            scoreA,
            scoreB,
            winner,
            diff,
            onlyInA,
            onlyInB,
            commonSkills
        });

        res.status(201).json({
            message: "Comparison successful",
            result: comparison
        });

    } catch (err) {
        console.error("Comparison route error:", err);
        res.status(500).json({ message: "Internal server error during comparison." });
    }
});

/**
 * GET /api/compare/history
 * Returns last 5 comparisons for the user
 */
router.get("/history", authUser, async (req, res) => {
    try {
        const comparisons = await Comparison.find({ user: req.user.id })
            .sort({ createdAt: -1 })
            .limit(5)
            .select("-__v");
        
        res.status(200).json({ comparisons });
    } catch (err) {
        console.error("History route error:", err);
        res.status(500).json({ message: "Failed to fetch comparison history." });
    }
});

module.exports = router;
