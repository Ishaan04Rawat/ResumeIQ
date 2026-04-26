import React, { useState, useEffect } from "react";
import "../style/interview.scss";
import { useInterview } from "../hooks/useInterview.js";
import { useParams } from "react-router";
import AppNavbar from "../../ui/components/AppNavbar.jsx";
import ResumeHeatmap from "../components/ResumeHeatmap.jsx";

const NAV_ITEMS = [
  {
    id: "technical",
    label: "Technical Questions",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polyline points="16 18 22 12 16 6" />
        <polyline points="8 6 2 12 8 18" />
      </svg>
    ),
  },
  {
    id: "behavioral",
    label: "Behavioral Questions",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z" />
      </svg>
    ),
  },
  {
    id: "roadmap",
    label: "Road Map",
    icon: (
      <svg
        xmlns="http://www.w3.org/2000/svg"
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <polygon points="3 11 22 2 13 21 11 13 3 11" />
      </svg>
    ),
  },
];

// ── Sub-components ────────────────────────────────────────────────────────────
const QuestionCard = ({ item, index }) => {
  const [open, setOpen] = useState(false);
  return (
    <div className="q-card">
      <div className="q-card__header" onClick={() => setOpen((o) => !o)}>
        <span className="q-card__index">Q{index + 1}</span>
        <p className="q-card__question">{item.question}</p>
        <span
          className={`q-card__chevron ${open ? "q-card__chevron--open" : ""}`}
        >
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16"
            height="16"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          >
            <polyline points="6 9 12 15 18 9" />
          </svg>
        </span>
      </div>
      {open && (
        <div className="q-card__body">
          <div className="q-card__section">
            <span className="q-card__tag q-card__tag--intention">
              Intention
            </span>
            <p>{item.intention}</p>
          </div>
          <div className="q-card__section">
            <span className="q-card__tag q-card__tag--answer">
              Model Answer
            </span>
            <p>{item.answer}</p>
          </div>
        </div>
      )}
    </div>
  );
};

const RoadMapDay = ({ day }) => (
  <div className="roadmap-day">
    <div className="roadmap-day__header">
      <span className="roadmap-day__badge">Day {day.day}</span>
      <h3 className="roadmap-day__focus">{day.focus}</h3>
    </div>
    <ul className="roadmap-day__tasks">
      {day.tasks.map((task, i) => (
        <li key={i}>
          <span className="roadmap-day__bullet" />
          {task}
        </li>
      ))}
    </ul>
  </div>
);

// ── Main Component ────────────────────────────────────────────────────────────
const Interview = () => {
  const [activeNav, setActiveNav] = useState("technical");
  const { report, getReportById, loading, loadingMessage, getResumePdf, generateHeatmapForPastReport } =
    useInterview();
  const { interviewId } = useParams();

  useEffect(() => {
    if (interviewId) {
      getReportById(interviewId);
    }
  }, [interviewId]);

  if (loading || !report) {
    return (
      <main className="loading-screen">
        <div className="loading-card">
          <div className="loader" />
          <h2 className="loading-title">
            {loadingMessage || "Preparing your interview report"}
          </h2>
          <p className="loading-text">
            {loadingMessage === "Downloading your optimised resume"
              ? "Your resume PDF is being prepared for download."
              : "Analyzing questions, skill gaps, and your preparation roadmap."}
          </p>
        </div>
      </main>
    );
  }

  const getScoreMeta = (score) => {
    if (score > 85) {
      return {
        badge: "Strong Match for this Role",
        ringClass: "score--dark-green",
        textClass: "score-text--dark-green",
      };
    }
    if (score >= 75) {
      return {
        badge: "Good Match for this Role",
        ringClass: "score--light-green",
        textClass: "score-text--light-green",
      };
    }
    if (score >= 60) {
      return {
        badge: "Not a strong match. Need Changes",
        ringClass: "score--light-yellow",
        textClass: "score-text--dark-yellow",
      };
    }
    if (score >= 40) {
      return {
        badge: "Weak Match for this Role",
        ringClass: "score--dark-yellow",
        textClass: "score-text--dark-yellow",
      };
    }
    if (score >= 25) {
      return {
        badge: "Very Weak Match Score. Not fit for this role.",
        ringClass: "score--light-red",
        textClass: "score-text--dark-red",
      };
    }
    return {
      badge: "Very Weak Match Score. Not fit for this role.",
      ringClass: "score--dark-red",
      textClass: "score-text--dark-red",
    };
  };

  const scoreMeta = getScoreMeta(report.matchScore);

  return (
    <div className="interview-page">
      <AppNavbar />
      <div className="interview-layout">
        {/* ── Left Nav ── */}
        <nav className="interview-nav">
          <div className="nav-content">
            <p className="interview-nav__label">Sections</p>
            {NAV_ITEMS.map((item) => (
              <button
                key={item.id}
                className={`interview-nav__item ${activeNav === item.id ? "interview-nav__item--active" : ""}`}
                onClick={() => setActiveNav(item.id)}
              >
                <span className="interview-nav__icon">{item.icon}</span>
                {item.label}
              </button>
            ))}
          </div>
          <button
            onClick={() => {
              getResumePdf(interviewId);
            }}
            className="button primary-button"
          >
            <svg
              height={"0.8rem"}
              style={{ marginRight: "0.8rem" }}
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              fill="currentColor"
            >
              <path d="M10.6144 17.7956 11.492 15.7854C12.2731 13.9966 13.6789 12.5726 15.4325 11.7942L17.8482 10.7219C18.6162 10.381 18.6162 9.26368 17.8482 8.92277L15.5079 7.88394C13.7092 7.08552 12.2782 5.60881 11.5105 3.75894L10.6215 1.61673C10.2916.821765 9.19319.821767 8.8633 1.61673L7.97427 3.75892C7.20657 5.60881 5.77553 7.08552 3.97685 7.88394L1.63658 8.92277C.868537 9.26368.868536 10.381 1.63658 10.7219L4.0523 11.7942C5.80589 12.5726 7.21171 13.9966 7.99275 15.7854L8.8704 17.7956C9.20776 18.5682 10.277 18.5682 10.6144 17.7956ZM19.4014 22.6899 19.6482 22.1242C20.0882 21.1156 20.8807 20.3125 21.8695 19.8732L22.6299 19.5353C23.0412 19.3526 23.0412 18.7549 22.6299 18.5722L21.9121 18.2532C20.8978 17.8026 20.0911 16.9698 19.6586 15.9269L19.4052 15.3156C19.2285 14.8896 18.6395 14.8896 18.4628 15.3156L18.2094 15.9269C17.777 16.9698 16.9703 17.8026 15.956 18.2532L15.2381 18.5722C14.8269 18.7549 14.8269 19.3526 15.2381 19.5353L15.9985 19.8732C16.9874 20.3125 17.7798 21.1156 18.2198 22.1242L18.4667 22.6899C18.6473 23.104 19.2207 23.104 19.4014 22.6899Z"></path>
            </svg>
            Download Resume
          </button>
        </nav>

        <div className="interview-divider" />

        {/* ── Center Content ── */}
        <main className="interview-content">
          {activeNav === "technical" && (
            <section>
              <div className="content-header">
                <h2>Technical Questions</h2>
                <span className="content-header__count">
                  {report.technicalQuestions.length} questions
                </span>
              </div>
              <div className="q-list">
                {report.technicalQuestions.map((q, i) => (
                  <QuestionCard key={i} item={q} index={i} />
                ))}
              </div>
            </section>
          )}

          {activeNav === "behavioral" && (
            <section>
              <div className="content-header">
                <h2>Behavioral Questions</h2>
                <span className="content-header__count">
                  {report.behavioralQuestions.length} questions
                </span>
              </div>
              <div className="q-list">
                {report.behavioralQuestions.map((q, i) => (
                  <QuestionCard key={i} item={q} index={i} />
                ))}
              </div>
            </section>
          )}

          {activeNav === "roadmap" && (
            <section>
              <div className="content-header">
                <h2>Preparation Road Map</h2>
                <span className="content-header__count">
                  {report.preparationPlan.length}-day plan
                </span>
              </div>
              <div className="roadmap-list">
                {report.preparationPlan.map((day) => (
                  <RoadMapDay key={day.day} day={day} />
                ))}
              </div>
            </section>
          )}

        </main>

        <div className="interview-divider" />

        {/* ── Right Sidebar ── */}
        <aside className="interview-sidebar">
          {/* Match Score */}
          <div className="match-score">
            <p className="match-score__label">Match Score</p>
            <div className="match-score__ring-wrapper">
              <svg className="match-score__ring" viewBox="0 0 110 110">
                <defs>
                  <linearGradient id="scoreGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%"   stopColor="#00D4AA" />
                    <stop offset="100%" stopColor="#7C3AED" />
                  </linearGradient>
                </defs>
                <circle
                  className="match-score__ring-bg"
                  cx="55" cy="55" r="46"
                />
                <circle
                  className="match-score__ring-progress"
                  cx="55" cy="55" r="46"
                  style={{
                    strokeDasharray: 289,
                    strokeDashoffset: 289 - (289 * report.matchScore) / 100,
                  }}
                />
              </svg>
              <div className="match-score__value-wrap">
                <span className="match-score__value">{report.matchScore}</span>
                <span className="match-score__pct">%</span>
              </div>
            </div>
            <p className={`match-score__sub ${scoreMeta.textClass}`}>
              {scoreMeta.badge}
            </p>
          </div>

          <div className="sidebar-divider" />

          {/* Skill Gaps */}
          <div className="skill-gaps">
            <p className="skill-gaps__label">Skill Gaps</p>
            <div className="skill-gaps__list">
              {report.skillGaps && report.skillGaps.length > 0 ? (
                report.skillGaps.map((gap, i) => (
                  <span
                    key={i}
                    className={`skill-tag skill-tag--${gap.severity}`}
                  >
                    {gap.skill}
                  </span>
                ))
              ) : (
                <p className="skill-gaps__empty">No skill gaps identified</p>
              )}
            </div>
          </div>

          <div className="sidebar-divider" />

          {/* Skills Matched */}
          <div className="skills-matched">
            <p className="skills-matched__label">Skills Matched</p>
            <div className="skills-matched__list">
              {report.matchedSkills && report.matchedSkills.length > 0 ? (
                report.matchedSkills.map((skill, i) => (
                  <span key={i} className="skill-tag skill-tag--matched">
                    {skill.skill}
                  </span>
                ))
              ) : (
                <p className="skills-matched__empty">No matched skills</p>
              )}
            </div>
          </div>

          {/* Deep Score Breakdown */}
          {report.deepScore && report.deepScore.breakdown && (
            <>
              <div className="sidebar-divider" />
              <div className="score-breakdown">
                <div className="score-breakdown__header">
                  <p className="score-breakdown__label">Score Breakdown</p>
                  {report.deepScore.grade && (
                    <span className={`score-breakdown__grade score-breakdown__grade--${report.deepScore.grade.toLowerCase().replace(/\s+/g, '-')}`}>
                      {report.deepScore.grade}
                    </span>
                  )}
                </div>
                {[
                  { key: "semantic_similarity", label: "Semantic Match", weight: "30%" },
                  { key: "skill_match", label: "Skill Match", weight: "25%" },
                  { key: "keyword_relevance", label: "Keyword Relevance", weight: "20%" },
                  { key: "bullet_quality", label: "Bullet Quality", weight: "15%" },
                  { key: "completeness", label: "Completeness", weight: "10%" },
                ].map(({ key, label, weight }) => {
                  const item = report.deepScore.breakdown[key];
                  if (!item) return null;
                  const barScore = Math.round(item.score || 0);
                  return (
                    <div key={key} className="breakdown-bar">
                      <div className="breakdown-bar__top">
                        <span className="breakdown-bar__label">{label}</span>
                        <span className="breakdown-bar__meta">
                          <span className="breakdown-bar__score">{barScore}</span>
                          <span className="breakdown-bar__weight">{weight}</span>
                        </span>
                      </div>
                      <div className="breakdown-bar__track">
                        <div
                          className="breakdown-bar__fill"
                          style={{ width: `${barScore}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </>
          )}

          {/* Insights */}
          {report.deepScore && report.deepScore.insights && report.deepScore.insights.length > 0 && (
            <>
              <div className="sidebar-divider" />
              <div className="nlp-insights">
                <p className="nlp-insights__label">AI Insights</p>
                <div className="nlp-insights__list">
                  {report.deepScore.insights.map((insight, i) => (
                    <div key={i} className={`insight-card insight-card--${insight.priority}`}>
                      <span className="insight-card__badge">{insight.priority}</span>
                      <p className="insight-card__message">{insight.message}</p>
                    </div>
                  ))}
                </div>
              </div>
            </>
          )}
        </aside>
      </div>
    </div>
  );
};

export default Interview;
