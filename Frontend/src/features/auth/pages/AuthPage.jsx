import React, { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { useAuth } from "../hooks/useAuth";
import AppNavbar from "../../ui/components/AppNavbar";
import "./auth.page.scss";

const AuthPage = ({ initialMode = "signin" }) => {
  const { handleLogin, handleRegister } = useAuth();
  const [searchParams] = useSearchParams();
  const queryMode = searchParams.get("mode");
  const [mode, setMode] = useState(
    queryMode === "signup" ? "signup" : initialMode,
  );
  const isSignUp = mode === "signup";
  const navigate = useNavigate();

  const [form, setForm] = useState({ username: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (queryMode === "signin" || queryMode === "signup") {
      setMode(queryMode);
    }
  }, [queryMode]);

  const title = useMemo(
    () => (isSignUp ? "Create your account" : "Welcome back"),
    [isSignUp],
  );

  const updateField = (key, value) =>
    setForm((prev) => ({ ...prev, [key]: value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    const result = isSignUp
      ? await handleRegister({
          username: form.username,
          email: form.email,
          password: form.password,
        })
      : await handleLogin({ email: form.email, password: form.password });
    setSubmitting(false);

    if (result?.ok) {
      navigate("/dashboard");
      return;
    }
    setError(result?.message || "Authentication failed.");
  };

  return (
    <main className="auth-replica-page">
      <div className="background-blobs">
        <span />
        <span />
        <span />
      </div>

      <AppNavbar />

      <section
        className={`auth-shell ${isSignUp ? "mode-signup" : "mode-signin"}`}
      >
        <div className="form-panel">
          <h1>{title}</h1>
          <p className="subtitle">
            {isSignUp
              ? "Start your resume analysis journey now."
              : "Sign in to get resume insights instantly."}
          </p>

          <form onSubmit={onSubmit}>
            {isSignUp && (
              <input
                className={error ? "input-field input-error" : "input-field"}
                placeholder="Name"
                value={form.username}
                onChange={(e) => updateField("username", e.target.value)}
              />
            )}
            <input
              className={error ? "input-field input-error" : "input-field"}
              placeholder="Email"
              type="email"
              value={form.email}
              onChange={(e) => updateField("email", e.target.value)}
            />
            <input
              className={error ? "input-field input-error" : "input-field"}
              placeholder="Password"
              type="password"
              value={form.password}
              onChange={(e) => updateField("password", e.target.value)}
            />
            <button disabled={submitting} className="btn-primary submit-btn">
              {submitting
                ? isSignUp
                  ? "Creating account..."
                  : "Signing in..."
                : isSignUp
                  ? "Sign Up"
                  : "Sign In"}
            </button>
            {error && <p className="error-text">{error}</p>}
          </form>
        </div>

        <div className="welcome-panel">
          <h2>{isSignUp ? "Already have an account?" : "New here?"}</h2>
          <p>
            {isSignUp
              ? "Sign in to review your personalized resume analysis."
              : "Create an account and start data-driven resume scoring."}
          </p>
          <button
            className="switch-btn"
            onClick={() => setMode(isSignUp ? "signin" : "signup")}
            type="button"
          >
            {isSignUp ? "SIGN IN" : "SIGN UP"}
          </button>
        </div>
      </section>
    </main>
  );
};

export default AuthPage;
