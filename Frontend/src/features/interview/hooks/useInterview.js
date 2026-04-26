import { getAllInterviewReports, generateInterviewReport, getInterviewReportById, generateResumePdf, backfillHeatmap, fetchOriginalResumePdf } from "../services/interview.api"
import { useContext, useEffect } from "react"
import { InterviewContext } from "../interview.context"
import { useParams } from "react-router"


export const useInterview = () => {

    const context = useContext(InterviewContext)
    const { interviewId } = useParams()

    if (!context) {
        throw new Error("useInterview must be used within an InterviewProvider")
    }

    const { loading, setLoading, loadingMessage, setLoadingMessage, report, setReport, reports, setReports } = context

    const generateReport = async ({ jobDescription, selfDescription, resumeFile, technicalQuestionCount, behavioralQuestionCount, roadmapDayCount }) => {
        setLoadingMessage("Analysing resume and generating report")
        setLoading(true)
        try {
            const response = await generateInterviewReport({
                jobDescription,
                selfDescription,
                resumeFile,
                technicalQuestionCount,
                behavioralQuestionCount,
                roadmapDayCount
            })
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            throw new Error(error?.response?.data?.message || "Failed to generate interview report.")
        } finally {
            setLoading(false)
            setLoadingMessage("")
        }
    }

    const getReportById = async (interviewId) => {
        setLoadingMessage("Loading your interview report")
        setLoading(true)
        try {
            const response = await getInterviewReportById(interviewId)
            setReport(response.interviewReport)
            return response.interviewReport
        } catch (error) {
            throw new Error(error?.response?.data?.message || "Failed to fetch interview report.")
        } finally {
            setLoading(false)
            setLoadingMessage("")
        }
    }

    const getReports = async () => {
        setLoadingMessage("Loading your interview space")
        setLoading(true)
        try {
            const response = await getAllInterviewReports()
            setReports(response.interviewReports)
            return response.interviewReports
        } catch (error) {
            throw new Error(error?.response?.data?.message || "Failed to fetch interview reports.")
        } finally {
            setLoading(false)
            setLoadingMessage("")
        }
    }

    const getResumePdf = async (interviewReportId) => {
        setLoadingMessage("Downloading your optimised resume")
        setLoading(true)
        let response = null
        try {
            response = await generateResumePdf({ interviewReportId })
            const url = window.URL.createObjectURL(new Blob([ response ], { type: "application/pdf" }))
            const link = document.createElement("a")
            link.href = url
            link.setAttribute("download", `resume_${interviewReportId}.pdf`)
            document.body.appendChild(link)
            link.click()
        }
        catch (error) {
            console.log(error)
        } finally {
            setLoading(false)
            setLoadingMessage("")
        }
    }

    const generateHeatmapForPastReport = async (interviewId) => {
        setLoadingMessage("Analyzing resume for heatmap...")
        setLoading(true)
        try {
            const response = await backfillHeatmap(interviewId)
            setReport(prev => ({
                ...prev,
                heatmapData: response.heatmapData,
                heatmapSummary: response.heatmapSummary
            }))
            return response
        } catch (error) {
            throw new Error(error?.response?.data?.message || "Failed to generate heatmap.")
        } finally {
            setLoading(false)
            setLoadingMessage("")
        }
    }

    const getOriginalResumeBlob = async (interviewId) => {
        try {
            const blob = await fetchOriginalResumePdf(interviewId)
            return window.URL.createObjectURL(new Blob([blob], { type: "application/pdf" }))
        } catch (error) {
            console.error("Failed to fetch original resume:", error)
            return null
        }
    }

    return { loading, loadingMessage, report, reports, generateReport, getReportById, getReports, getResumePdf, generateHeatmapForPastReport, getOriginalResumeBlob }

}