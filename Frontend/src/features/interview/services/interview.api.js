import axios from "axios";

const api = axios.create({
    baseURL: "http://localhost:3000",
    withCredentials: true,
})


/**
 * @description Service to generate interview report based on user self description, resume and job description.
 */
export const generateInterviewReport = async ({ jobDescription, selfDescription, resumeFile, technicalQuestionCount, behavioralQuestionCount, roadmapDayCount }) => {

    const formData = new FormData()
    formData.append("jobDescription", jobDescription)
    formData.append("selfDescription", selfDescription)
    formData.append("technicalQuestionCount", String(technicalQuestionCount))
    formData.append("behavioralQuestionCount", String(behavioralQuestionCount))
    formData.append("roadmapDayCount", String(roadmapDayCount))
    formData.append("resume", resumeFile)

    const response = await api.post("/api/interview/", formData, {
        headers: {
            "Content-Type": "multipart/form-data"
        }
    })

    return response.data

}


/**
 * @description Service to get interview report by interviewId.
 */
export const getInterviewReportById = async (interviewId) => {
    const response = await api.get(`/api/interview/report/${interviewId}`)

    return response.data
}


/**
 * @description Service to get all interview reports of logged in user.
 */
export const getAllInterviewReports = async () => {
    const response = await api.get("/api/interview/")

    return response.data
}


/**
 * @description Service to generate resume pdf based on user self description, resume content and job description.
 */
export const generateResumePdf = async ({ interviewReportId }) => {
    const response = await api.post(`/api/interview/resume/pdf/${interviewReportId}`, null, {
        responseType: "blob"
    })

    return response.data
}

/**
 * @description Service to generate heatmap for an existing interview report.
 */
export const backfillHeatmap = async (interviewId) => {
    const response = await api.post(`/api/interview/generate-heatmap/${interviewId}`)
    return response.data
}

/**
 * @description Service to fetch the originally uploaded resume PDF.
 */
export const fetchOriginalResumePdf = async (interviewId) => {
    const response = await api.get(`/api/interview/resume/original/${interviewId}`, {
        responseType: "blob" // Important for PDF buffers
    })
    return response.data
}