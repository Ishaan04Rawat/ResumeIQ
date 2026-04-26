import React, { useState, useEffect, useMemo, useRef } from "react";
import "../style/heatmap.scss";
import { parseResumeText } from "../../../utils/resumeParser";
import ResumeRenderer from "../../../components/ResumeRenderer";

/* ─── Score Ring ───────────────────────────────────────────────────────────── */
const ScoreRing = ({ score }) => {
  const circumference = 2 * Math.PI * 46; // r=46
  const [offset, setOffset] = useState(circumference);

  useEffect(() => {
    const timer = setTimeout(() => {
      setOffset(circumference - (circumference * score) / 100);
    }, 200);
    return () => clearTimeout(timer);
  }, [score, circumference]);

  return (
    <div className="score-ring-wrapper">
      <svg className="score-ring-svg" viewBox="0 0 110 110">
        <defs>
          <linearGradient
            id="heatmapGrad"
            x1="0%"
            y1="0%"
            x2="100%"
            y2="100%"
          >
            <stop offset="0%" stopColor="#00D4AA" />
            <stop offset="100%" stopColor="#7C3AED" />
          </linearGradient>
        </defs>
        <circle className="score-ring-bg" cx="55" cy="55" r="46" />
        <circle
          className="score-ring-progress"
          cx="55"
          cy="55"
          r="46"
          stroke="url(#heatmapGrad)"
          style={{
            strokeDasharray: circumference,
            strokeDashoffset: offset,
          }}
        />
      </svg>
      <div className="score-ring-value">
        <span className="score-ring-number">{score}</span>
        <span className="score-ring-pct">/ 100</span>
      </div>
    </div>
  );
};const ResumeHeatmap = ({ interviewId, heatmapData, summary, isLoading, resumeText }) => {
  const [filter, setFilter] = useState("all");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [leftWidth, setLeftWidth] = useState(45); // Initial 45% ratio
  const [docScale, setDocScale] = useState(0.85);
  const isDragging = useRef(false);
  const documentContainerRef = useRef(null);

  const resumeData = useMemo(() => parseResumeText(resumeText), [resumeText]);

  useEffect(() => {
    const handleMouseMove = (e) => {
      if (!isDragging.current) return;
      const container = document.getElementById("heatmap-container");
      if (container) {
        const containerRect = container.getBoundingClientRect();
        let newWidth = ((e.clientX - containerRect.left) / containerRect.width) * 100;
        
        // limit 30-70 ratio
        if (newWidth < 30) newWidth = 30;
        if (newWidth > 70) newWidth = 70;
        
        setLeftWidth(newWidth);
      }
    };

    const handleMouseUp = () => {
      if (isDragging.current) {
        isDragging.current = false;
        document.body.style.cursor = "default";
        document.body.style.userSelect = "auto";
      }
    };

    document.addEventListener("mousemove", handleMouseMove);
    document.addEventListener("mouseup", handleMouseUp);
    return () => {
      document.removeEventListener("mousemove", handleMouseMove);
      document.removeEventListener("mouseup", handleMouseUp);
    };
  }, []);

  // Resize observer for the document viewer to adjust scale
  useEffect(() => {
    if (!documentContainerRef.current) return;
    const observer = new ResizeObserver((entries) => {
      for (let entry of entries) {
        const containerWidth = entry.contentRect.width;
        // Assume base resume width is around 800px. Adding 40px padding.
        let newScale = containerWidth / 840;
        if (newScale > 1.2) newScale = 1.2; // Max scale cap
        if (newScale < 0.3) newScale = 0.3; // Min scale cap
        setDocScale(newScale);
      }
    });
    observer.observe(documentContainerRef.current);
    return () => observer.disconnect();
  }, []);

  const handleMouseDown = () => {
    isDragging.current = true;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
  };

  if (isLoading || !summary) {
    return <div style={{ padding: "2rem", textAlign: "center" }}>Loading Heatmap...</div>;
  }

  const filteredLines = filter === "all" ? heatmapData : heatmapData.filter(l => l.score === filter);

  return (
    <div className="heatmap-wrapper" id="heatmap-container">
      {/* ── Left Pane: Dashboard ── */}
      <div className="heatmap-dashboard" style={{ width: `calc(${leftWidth}% - 12px)` }}>
        <header className="dashboard-header">
          <h2>Good evening.</h2>
          <p>Welcome to your resume review.</p>
        </header>

        {/* Score Cards */}
        <div className="dashboard-score-cards">
          <div className="score-card">
            <span className="score-card-value overall">{summary?.overall_score || 0}</span>
            <span className="score-card-label">Overall</span>
          </div>
          <div className="score-card">
            <span className="score-card-value green">{summary?.green_count || 0}</span>
            <span className="score-card-label">Strong</span>
          </div>
          <div className="score-card">
            <span className="score-card-value yellow">{summary?.yellow_count || 0}</span>
            <span className="score-card-label">Improve</span>
          </div>
          <div className="score-card">
            <span className="score-card-value red">{summary?.red_count || 0}</span>
            <span className="score-card-label">Weak</span>
          </div>
        </div>

        {/* Big Score Slider */}
        <div className="dashboard-main-score">
          <div className="score-header-row">
            <h3>Your resume scored {summary?.overall_score || 0} out of 100.</h3>
            <button className="button-explain">Explain Score</button>
          </div>
          <div className="score-gradient-bar-wrapper">
            <div className="score-gradient-bar" />
            <div 
              className="score-pointer" 
              style={{ left: `${summary?.overall_score || 0}%` }}
            >
              ▼
            </div>
          </div>
          <div className="score-labels">
            <span>0</span>
            <span>100</span>
          </div>
        </div>

        {/* Recommendations */}
        <div className="dashboard-recommendations">
          <h3>RECOMMENDATIONS</h3>
          <div className="recommendation-intro">
            <strong>There's room for improvement on your resume.</strong> Here are the top fixes you should make to your resume to improve its score and your success rate.
          </div>
          <ul className="recommendation-list">
            {summary?.top_issues?.map((issue, i) => (
              <li key={`issue-${i}`}>
                <span className="rec-number">{i + 1}</span>
                <div className="rec-text">{issue}</div>
                <span className="rec-badge red">Issue</span>
              </li>
            ))}
            {summary?.quick_wins?.map((win, i) => {
              const startIdx = (summary?.top_issues?.length || 0) + 1;
              return (
                <li key={`win-${i}`}>
                  <span className="rec-number">{startIdx + i}</span>
                  <div className="rec-text">{win}</div>
                  <span className="rec-badge green">Quick Fix</span>
                </li>
              );
            })}
          </ul>
        </div>
      </div>

      {/* ── Resizer ── */}
      <div 
        className="heatmap-resizer" 
        onMouseDown={handleMouseDown}
        title="Drag to resize"
      >
        <div className="resizer-line" />
      </div>

      {/* ── Right Pane: HTML Resume Viewer ── */}
      <div className="heatmap-document-container" style={{ width: `calc(${100 - leftWidth}% - 12px)` }}>
        <div className="heatmap-filters">
          {[
            { key: "all", label: "All", cls: "", count: heatmapData?.length },
            { key: "red", label: `🔴 Weak (${summary.red_count})`, cls: "heatmap-filter-btn--red", count: summary.red_count },
            { key: "yellow", label: `🟡 Average (${summary.yellow_count})`, cls: "heatmap-filter-btn--yellow", count: summary.yellow_count },
            { key: "green", label: `🟢 Strong (${summary.green_count})`, cls: "heatmap-filter-btn--green", count: summary.green_count },
          ].map((f) => (
            <button
              key={f.key}
              className={`heatmap-filter-btn ${f.cls} ${filter === f.key ? "active" : ""}`}
              onClick={() => setFilter(f.key)}
            >
              {f.label}
            </button>
          ))}

          <button className="btn-enlarge" onClick={() => setIsFullscreen(true)} title="Enlarge Resume">
            <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/>
            </svg>
            Enlarge
          </button>
        </div>

        {/* HTML Renderer injected here */}
        <div 
          className="heatmap-document" 
          ref={documentContainerRef}
          style={{ padding: "2rem 0", backgroundColor: "#f8fafc" }}
        >
          {resumeText ? (
            <div style={{ transform: `scale(${docScale})`, transformOrigin: "top center", transition: "transform 0.1s ease-out" }}>
              <ResumeRenderer 
                resumeData={resumeData}
                heatmapData={heatmapData}
                activeFilter={filter}
              />
            </div>
          ) : (
            <div style={{ padding: "2rem", textAlign: "center", color: "var(--text-muted)", fontSize: "0.9rem" }}>
              <div style={{ background: "rgba(255,255,255,0.05)", padding: "1rem", borderRadius: "8px", border: "1px solid rgba(255,255,255,0.1)", marginBottom: "2rem" }}>
                 <h3 style={{ color: "white", marginBottom: "0.5rem" }}>Legacy Report Detected</h3>
                 <p>This report was generated before the HTML layout engine was active. Please generate a new analysis to see the full ATS view.</p>
              </div>
              <div style={{ textAlign: "left", display: "flex", flexDirection: "column", gap: "0.5rem" }}>
                {filteredLines?.map((line, i) => (
                  <div key={i} style={{ 
                    padding: "0.5rem", 
                    borderRadius: "4px", 
                    background: line.score === "red" ? "rgba(239, 68, 68, 0.2)" : line.score === "yellow" ? "rgba(249, 115, 22, 0.2)" : "rgba(255,255,255,0.05)",
                    borderLeft: `3px solid ${line.score === "red" ? "#ef4444" : line.score === "yellow" ? "#f97316" : "transparent"}`,
                    color: "white"
                  }}>
                    {line.text}
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* ── Fullscreen Modal ── */}
      {isFullscreen && (
        <div className="heatmap-fullscreen-modal">
          <div className="heatmap-fullscreen-header">
            <button className="heatmap-fullscreen-close" onClick={() => setIsFullscreen(false)} title="Close Fullscreen">
              <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                <line x1="18" y1="6" x2="6" y2="18"></line>
                <line x1="6" y1="6" x2="18" y2="18"></line>
              </svg>
            </button>
          </div>
          <div className="heatmap-fullscreen-content" style={{ overflowY: 'auto' }}>
            <div style={{ padding: "2rem", display: "flex", justifyContent: "center" }}>
               {resumeText ? (
                 <ResumeRenderer 
                   resumeData={resumeData}
                   heatmapData={heatmapData}
                   activeFilter={filter}
                 />
               ) : (
                 <div style={{ color: "white" }}>Please generate a new report to view the ATS fullscreen.</div>
               )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ResumeHeatmap;
