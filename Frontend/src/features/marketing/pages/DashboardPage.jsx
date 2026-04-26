import React from "react";
import { Link, useNavigate } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth";
import FeatureCarousel from "../components/FeatureCarousel";
import AppNavbar from "../../ui/components/AppNavbar";
import "../styles/dashboard.scss";

const guestFeatures = [
  {
    title: "AI-Based Resume Analysis",
    text: "Extract skills and experience, provide structured feedback and ATS-style scoring.",
    icon: "🤖",
  },
  {
    title: "Resume-to-Job Matching",
    text: "Compare your resume with job descriptions to identify role fit and improvement areas.",
    icon: "📊",
  },
  {
    title: "Personalized Preparation Support",
    text: "Generate technical and behavioral questions plus a tailored prep roadmap.",
    icon: "🗺️",
  },
];

const loggedInActions = [
  {
    title: "AI-Based Resume Analysis",
    text: "Extract skills and experience, provide ATS-style scoring and structured feedback.",
    icon: "🧷",
  },
  {
    title: "Resume-to-Job Matching",
    text: "Compare your resume to job descriptions to highlight fit and recommend improvements.",
    icon: "📈",
  },
  {
    title: "Personalized Preparation Support",
    text: "Generate technical/behavioral questions and a custom preparation roadmap.",
    icon: "➕",
  },
];

const processSteps = [
  {
    number: 1,
    title: "Upload JD + Resume",
    description:
      "Add your target job description and current resume or profile details.",
  },
  {
    number: 2,
    title: "AI Match Scan",
    description:
      "AI compares your resume with JD requirements and finds gaps and strengths.",
  },
  {
    number: 3,
    title: "Interview Questions",
    description:
      "Auto-generated technical and behavioral questions tailored to your role.",
  },
  {
    number: 4,
    title: "Skill Roadmap",
    description: "Get a day-by-day plan to close gaps before your interview.",
  },
  {
    number: 5,
    title: "Resume Output",
    description: "Download a polished role-optimized PDF resume in one click.",
  },
];

const DashboardPage = () => {
  const { user, loading } = useAuth();
  const navigate = useNavigate();

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loading-card">
          <div className="loader" />
          <h2 className="loading-title">Loading dashboard</h2>
          <p className="loading-text">Preparing your workspace.</p>
        </div>
      </main>
    );
  }

  return (
    <div className="dashboard-page">
      <AppNavbar />

      <main className="dashboard-content">
        {!user ? (
          <>
            <section className="hero card">
              <div className="hero-icon">✨</div>
              <h1>Welcome to ResumeIQ</h1>
              <p>
                Empower your job search with AI-driven resume insights and
                smart, personalized preparation guidance.
              </p>
              <Link to="/auth?mode=signup" className="get-started-button">
                Get Started
              </Link>
            </section>

            <section className="grid-3">
              {guestFeatures.map((feature) => (
                <article
                  key={feature.title}
                  className="card shimmer-card glow-hover"
                >
                  <div className="icon">{feature.icon}</div>
                  <h3>{feature.title}</h3>
                  <p>{feature.text}</p>
                </article>
              ))}
            </section>
          </>
        ) : (
          <>
            <section className="hero card">
              <h1>
                Welcome back <span>{user.username}</span>
              </h1>
              <p>
                Enhance your career journey with confidence through intelligent
                resume optimization and AI-driven preparation workflows.
              </p>
              <button
                className="btn-primary btn-analytic"
                onClick={() => navigate("/workspace")}
              >
                Start Analysing
              </button>
            </section>
            <section className="grid-3">
              {loggedInActions.map((action) => (
                <article
                  key={action.title}
                  className="card shimmer-card glow-hover-white"
                >
                  <div className="icon">{action.icon}</div>
                  <h3>{action.title}</h3>
                  <p>{action.text}</p>
                </article>
              ))}
            </section>
          </>
        )}

        <section className="features-section">
          <h2>Features</h2>
          <p>
            Explore what ResumeIQ can do for your interview preparation journey.
          </p>
          <FeatureCarousel />
        </section>

        <section className="how-it-works">
          <h2>How it Works</h2>
          <p>
            Turn your resume and job description into interview readiness in 5
            steps.
          </p>
          <div className="steps-grid">
            {processSteps.map((step) => (
              <article key={step.number} className="step-card">
                <div className="step-number">{step.number}</div>
                <h3>{step.title}</h3>
                <p>{step.description}</p>
              </article>
            ))}
          </div>
        </section>

        <footer className="dashboard-footer">
          <div className="footer-columns">
            <div>
              <h4>ResumeIQ AI</h4>
              <p>
                AI-powered interview prep and resume alignment in one platform.
              </p>
            </div>
            <div>
              <h4>Quick Links</h4>
              <Link to="/auth?mode=signup">Get Started</Link>
              <Link to="/workspace">Workspace</Link>
            </div>
            <div>
              <h4>Legal</h4>
              <a href="#privacy">Privacy</a>
              <a href="#terms">Terms</a>
            </div>
          </div>
          <div className="footer-bottom">
            <p>&copy; 2026 ResumeIQ AI. All rights reserved.</p>
          </div>
        </footer>
      </main>
    </div>
  );
};

export default DashboardPage;
