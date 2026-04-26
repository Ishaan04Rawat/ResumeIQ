import React, { useEffect } from "react";
import { useParams, useNavigate } from "react-router";
import { useInterview } from "../hooks/useInterview";
import AppNavbar from "../../ui/components/AppNavbar";
import ResumeHeatmap from "../components/ResumeHeatmap";
import "../style/interview.scss";

const HeatmapPage = () => {
  const { interviewId } = useParams();
  const navigate = useNavigate();
  const { report, getReportById, loading, loadingMessage, generateHeatmapForPastReport } = useInterview();

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId]);

  if (loading || !report) {
    return (
      <>
        <AppNavbar />
        <main className="loading-screen">
          <div className="loading-card">
            <div className="loader" />
            <h2 className="loading-title">
              {loadingMessage || "Loading your heatmap"}
            </h2>
          </div>
        </main>
      </>
    );
  }

  return (
    <>
      <AppNavbar />
      <main className="interview-page-content" style={{ padding: 0 }}>
        {report.heatmapData && report.heatmapData.length > 0 ? (
          <ResumeHeatmap
            interviewId={interviewId}
            heatmapData={report.heatmapData}
            summary={report.heatmapSummary}
            isLoading={loading}
            resumeText={report.resume}
          />
        ) : (
          <div className="no-heatmap-state" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '60vh', gap: '1rem' }}>
            <h2>No Heatmap Generated</h2>
            <p style={{ color: 'var(--text-muted)' }}>This report does not have a heatmap yet.</p>
            <button 
              className="primary-button"
              onClick={() => generateHeatmapForPastReport(interviewId)}
              disabled={loading}
            >
              {loading ? "Generating..." : "Generate Heatmap Analysis"}
            </button>
          </div>
        )}
      </main>
    </>
  );
};

export default HeatmapPage;
