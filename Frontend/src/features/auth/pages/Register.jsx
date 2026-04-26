import React, { useState } from "react";
import { useNavigate, Link } from "react-router";
import { useAuth } from "../hooks/useAuth";

const Register = () => {
  const navigate = useNavigate();
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const { loading, handleRegister } = useAuth();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const trimmedUsername = username?.trim() || "";
    const trimmedEmail = email?.trim() || "";

    if (trimmedUsername.length < 3) {
      setError("Username must be at least 3 characters long.");
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(trimmedEmail)) {
      setError("Please enter a valid email address containing '@' and '.'.");
      return;
    }

    const result = await handleRegister({
      username: trimmedUsername,
      email: trimmedEmail,
      password,
    });
    if (result?.ok) {
      navigate("/dashboard");
      return;
    }
    setError(result?.message || "Unable to register.");
  };

  if (loading) {
    return (
      <main className="loading-screen">
        <div className="loading-card">
          <div className="loader" />
          <h2 className="loading-title">Creating your account</h2>
          <p className="loading-text">
            Setting things up and securing your session.
          </p>
        </div>
      </main>
    );
  }

  return (
    <main className="auth-page">
      <div className="form-container">
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">
          Start generating focused interview roadmaps in minutes.
        </p>

        <form onSubmit={handleSubmit}>
          <div className="input-group">
            <label htmlFor="username">Username</label>
            <input
              onChange={(e) => {
                setUsername(e.target.value);
              }}
              type="text"
              id="username"
              name="username"
              placeholder="Enter username"
            />
          </div>
          <div className="input-group">
            <label htmlFor="email">Email</label>
            <input
              onChange={(e) => {
                setEmail(e.target.value);
              }}
              type="email"
              id="email"
              name="email"
              placeholder="Enter email address"
            />
          </div>
          <div className="input-group">
            <label htmlFor="password">Password</label>
            <input
              onChange={(e) => {
                setPassword(e.target.value);
              }}
              type="password"
              id="password"
              name="password"
              placeholder="Enter password"
            />
          </div>

          <button className="button primary-button">Register</button>
        </form>
        {error && <p className="auth-error">{error}</p>}

        <p>
          Already have an account? <Link to={"/login"}>Login</Link>{" "}
        </p>
      </div>
    </main>
  );
};

export default Register;
