const express = require("express");
const { getDeepScore, generatePdfFromHtml, generateStructuredResume } = require("../services/ai.service");
const { authUser } = require("../middlewares/auth.middleware");
const upload = require("../middlewares/file.middleware");
const pdfParse = require("pdf-parse");

const router = express.Router();

/**
 * POST /api/builder/parse-pdf
 * Extracts text from an uploaded PDF to populate the Raw Info Dump.
 */
router.post("/parse-pdf", authUser, upload.single("resume"), async (req, res) => {
    try {
        if (!req.file) {
            return res.status(400).json({ message: "No PDF file uploaded." });
        }
        
        if (req.file.mimetype !== "application/pdf") {
            return res.status(400).json({ message: "Only PDF files are supported." });
        }

        const parsedPdf = await (new pdfParse.PDFParse(Uint8Array.from(req.file.buffer))).getText();
        
        res.status(200).json({ text: parsedPdf.text });
    } catch (err) {
        console.error("PDF Parse error:", err);
        res.status(500).json({ message: "Failed to parse PDF file." });
    }
});

/**
 * POST /api/builder/auto-generate
 * Uses Gemini AI to auto-fill the resume builder by processing a raw info dump and a job description.
 */
router.post("/auto-generate", authUser, async (req, res) => {
    try {
        const { rawInfo, jobDescription } = req.body;

        if (!rawInfo) {
            return res.status(400).json({ message: "rawInfo is required." });
        }

        const structuredData = await generateStructuredResume({ rawInfo, jobDescription });
        res.status(200).json(structuredData);
    } catch (err) {
        console.error("Auto-generate error:", err);
        res.status(500).json({ message: "Failed to auto-generate resume." });
    }
});

/**
 * POST /api/builder/score
 * Calls the Python ML service to get an overall score for the compiled resume text against the JD.
 */
router.post("/score", authUser, async (req, res) => {
    try {
        const { resumeText, jdText } = req.body;

        if (!resumeText || !jdText) {
            return res.status(400).json({ message: "resumeText and jdText are required." });
        }

        const scoreResult = await getDeepScore(resumeText, jdText);
        
        res.status(200).json(scoreResult);
    } catch (err) {
        console.error("Builder score error:", err);
        res.status(500).json({ message: "Failed to score resume." });
    }
});

/**
 * POST /api/builder/download
 * Converts raw HTML into a beautiful PDF using Puppeteer.
 */
router.post("/download", authUser, async (req, res) => {
    try {
        const { html } = req.body;

        if (!html) {
            return res.status(400).json({ message: "HTML content is required." });
        }

        // Inject Tailwind CDN and generic wrappers to ensure the PDF renders identically to the screen
        const wrappedHtml = `
        <!DOCTYPE html>
        <html>
        <head>
            <meta charset="UTF-8">
            <meta name="viewport" content="width=device-width, initial-scale=1.0">
            <script src="https://cdn.tailwindcss.com"></script>
            <style>
                @import url('https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Merriweather:wght@300;400;700;900&family=Roboto+Mono:wght@400;500;600&display=swap');
                
                body {
                    margin: 0;
                    padding: 0;
                    -webkit-print-color-adjust: exact;
                    print-color-adjust: exact;
                }
                
                /* Ensure page breaks avoid splitting elements */
                .avoid-break {
                    page-break-inside: avoid;
                }
            </style>
        </head>
        <body class="bg-white">
            ${html}
        </body>
        </html>
        `;

        const pdfBuffer = await generatePdfFromHtml(wrappedHtml);

        res.setHeader("Content-Type", "application/pdf");
        res.setHeader("Content-Disposition", 'attachment; filename="resume.pdf"');
        res.status(200).send(pdfBuffer);

    } catch (err) {
        console.error("Builder download error:", err);
        res.status(500).json({ message: "Failed to generate PDF." });
    }
});

module.exports = router;
