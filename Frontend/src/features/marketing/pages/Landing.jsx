import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import "../styles/landing.scss";

const features = [
  {
    title: "AI Interview Strategy",
    description:
      "Upload your resume + target role and get personalized interview questions, intent, and answer approach.",
    stat: "Tailored for your profile",
  },
  {
    title: "Skill Gap Intelligence",
    description:
      "Get your weak areas by severity and a focused roadmap so you know exactly what to improve next.",
    stat: "Actionable in minutes",
  },
  {
    title: "One-Click Resume Generation",
    description:
      "Generate a polished role-specific resume PDF from your data and interview report context.",
    stat: "ATS-aware formatting",
  },
];

const steps = [
  {
    number: 1,
    title: "Upload or Describe",
    description:
      "Paste your resume or write a quick self-description along with the target job description.",
  },
  {
    number: 2,
    title: "AI Analysis",
    description:
      "Our AI analyzes your profile against the job requirements to identify gaps and strengths.",
  },
  {
    number: 3,
    title: "Get Questions",
    description:
      "Receive tailored technical, behavioral, and situational interview questions specific to the role.",
  },
  {
    number: 4,
    title: "Skill Roadmap",
    description:
      "Get a personalized preparation plan with daily tasks to bridge skill gaps before your interview.",
  },
  {
    number: 5,
    title: "Download Resume",
    description:
      "Generate a polished, ATS-optimized resume tailored to the job description in one click.",
  },
];

const Landing = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isDark, setIsDark] = useState(true);
  const slideCount = useMemo(() => features.length, []);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % slideCount);
    }, 4200);

    return () => window.clearInterval(timer);
  }, [slideCount]);

  return (
    <main className={`landing-page ${isDark ? "theme-dark" : "theme-light"}`}>
      <header className="landing-nav">
        <div className="brand">
          <span className="brand-dot" />
          <span>ResumeIQ AI</span>
        </div>

        <div className="nav-actions">
          <button
            className="theme-toggle"
            onClick={() => setIsDark((prev) => !prev)}
            aria-label="Toggle theme"
          >
            {isDark ? "Light mode" : "Dark mode"}
          </button>
          <Link className="nav-btn ghost" to="/login">
            Login
          </Link>
          <Link className="nav-btn solid" to="/register">
            Sign Up
          </Link>
        </div>
      </header>

      <section className="hero">
        <div className="hero-content">
          <p className="hero-kicker">Interview prep reimagined</p>
          <h1>Build your interview game plan with AI.</h1>
          <p className="hero-subtitle">
            ResumeIQ AI helps you convert resume + job description into a
            practical preparation strategy, not generic advice.
          </p>

          <div className="hero-ctas">
            <Link className="cta solid" to="/register">
              Get Started Free
            </Link>
            <Link className="cta ghost" to="/login">
              I already have an account
            </Link>
          </div>
        </div>

        <div className="hero-panel">
          <div className="feature-carousel">
            <div
              className="slides-track"
              style={{ transform: `translateX(-${currentSlide * 100}%)` }}
            >
              {features.map((feature) => (
                <article className="slide" key={feature.title}>
                  <span className="slide-chip">{feature.stat}</span>
                  <h3>{feature.title}</h3>
                  <p>{feature.description}</p>
                </article>
              ))}
            </div>

            <div className="carousel-dots">
              {features.map((item, index) => (
                <button
                  key={item.title}
                  className={`dot ${index === currentSlide ? "dot-active" : ""}`}
                  aria-label={`View feature ${index + 1}`}
                  onClick={() => setCurrentSlide(index)}
                />
              ))}
            </div>
          </div>
        </div>
      </section>

      <section className="how-it-works">
        <div className="how-it-works-container">
          <div className="section-header">
            <p className="section-kicker">Process</p>
            <h2>How It Works</h2>
            <p className="section-subtitle">
              From resume to interview ready in 5 simple steps.
            </p>
          </div>

          <div className="steps-grid">
            {steps.map((step) => (
              <div key={step.number} className="step-card">
                <div className="step-number">{step.number}</div>
                <div className="step-content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          <div className="steps-timeline">
            {steps.map((step, index) => (
              <React.Fragment key={step.number}>
                <div className="timeline-dot" />
                {index < steps.length - 1 && <div className="timeline-line" />}
              </React.Fragment>
            ))}
          </div>
        </div>
      </section>

      <footer className="landing-footer">
        <div className="footer-content">
          <div className="footer-section">
            <div className="footer-brand">
              <span className="brand-dot" />
              <span>ResumeIQ AI</span>
            </div>
            <p className="footer-tagline">
              Ace your interview with AI-powered preparation.
            </p>
          </div>

          <div className="footer-section">
            <h4>Quick Links</h4>
            <Link to="/register">Get Started</Link>
            <Link to="/login">Sign In</Link>
          </div>

          <div className="footer-section">
            <h4>Product</h4>
            <a href="#features">Features</a>
            <a href="#how">How It Works</a>
          </div>

          <div className="footer-section">
            <h4>Connect</h4>
            <a
              href="https://twitter.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              Twitter
            </a>
            <a
              href="https://linkedin.com"
              target="_blank"
              rel="noopener noreferrer"
            >
              LinkedIn
            </a>
          </div>
        </div>

        <div className="footer-bottom">
          <p>&copy; 2026 ResumeIQ AI. All rights reserved.</p>
          <div className="footer-links">
            <a href="#privacy">Privacy Policy</a>
            <a href="#terms">Terms of Service</a>
          </div>
        </div>
      </footer>
    </main>
  );
};

export default Landing;
