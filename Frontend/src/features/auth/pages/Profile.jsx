import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router";
import AppNavbar from "../../ui/components/AppNavbar";
import { useAuth } from "../hooks/useAuth";
import { getAllInterviewReports } from "../../interview/services/interview.api";
import "./profile.scss";

const Profile = () => {
  const navigate = useNavigate();
  const { user, handleUpdateProfile, handleChangePassword } = useAuth();
  const [profileForm, setProfileForm] = useState({
    username: user?.username || "",
    email: user?.email || "",
    avatarUrl: user?.avatarUrl || "",
  });
  const [passwordForm, setPasswordForm] = useState({
    currentPassword: "",
    newPassword: "",
  });
  const [reports, setReports] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    setProfileForm({
      username: user?.username || "",
      email: user?.email || "",
      avatarUrl: user?.avatarUrl || "",
    });
  }, [user]);

  useEffect(() => {
    const loadHistory = async () => {
      try {
        const data = await getAllInterviewReports();
        setReports(data.interviewReports || []);
      } catch (err) {
        setReports([]);
      }
    };
    loadHistory();
  }, []);

  const avatarPreview = useMemo(() => {
    if (profileForm.avatarUrl) return profileForm.avatarUrl;
    return "";
  }, [profileForm.avatarUrl]);

  const onAvatarFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      setProfileForm((prev) => ({
        ...prev,
        avatarUrl: String(reader.result || ""),
      }));
    };
    reader.readAsDataURL(file);
  };

  const onSaveProfile = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const result = await handleUpdateProfile(profileForm);
    if (result.ok) {
      setMessage(result.message || "Profile updated.");
    } else {
      setError(result.message);
    }
  };

  const onChangePassword = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");
    const result = await handleChangePassword(passwordForm);
    if (result.ok) {
      setMessage(result.message || "Password changed.");
      setPasswordForm({ currentPassword: "", newPassword: "" });
    } else {
      setError(result.message);
    }
  };

  const getScoreMeta = (rawScore) => {
    const score = Number(rawScore);
    if (Number.isNaN(score)) {
      return { label: "Unknown", className: "score-unknown" };
    }
    if (score >= 85) {
      return { label: "Excellent", className: "score-excellent" };
    }
    if (score >= 70) {
      return { label: "Good", className: "score-good" };
    }
    if (score >= 50) {
      return { label: "Fair", className: "score-fair" };
    }
    return { label: "Low", className: "score-low" };
  };

  return (
    <div className="dashboard-page">
      <AppNavbar />
      <main className="dashboard-content">
        <section className="profile-grid">
          <article className="card profile-card">
            <h1>Edit Profile</h1>
            <form onSubmit={onSaveProfile} className="profile-form">
              <div className="avatar-block">
                <div className="avatar-preview">
                  {avatarPreview ? (
                    <img src={avatarPreview} alt="Avatar preview" />
                  ) : (
                    <span>
                      {user?.username?.slice(0, 1)?.toUpperCase() || "U"}
                    </span>
                  )}
                </div>
                <label className="btn-secondary upload-avatar-btn">
                  Change Icon
                  <input
                    type="file"
                    accept="image/*"
                    hidden
                    onChange={onAvatarFileChange}
                  />
                </label>
              </div>
              <input
                className="input-field"
                placeholder="Username"
                value={profileForm.username}
                onChange={(e) =>
                  setProfileForm((prev) => ({
                    ...prev,
                    username: e.target.value,
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="Email"
                value={profileForm.email}
                onChange={(e) =>
                  setProfileForm((prev) => ({ ...prev, email: e.target.value }))
                }
              />
              <button className="btn-primary">Save Profile</button>
            </form>
          </article>

          <article className="card profile-card">
            <h2>Change Password</h2>
            <form onSubmit={onChangePassword} className="profile-form">
              <input
                className="input-field"
                placeholder="Current password"
                type="password"
                value={passwordForm.currentPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    currentPassword: e.target.value,
                  }))
                }
              />
              <input
                className="input-field"
                placeholder="New password"
                type="password"
                value={passwordForm.newPassword}
                onChange={(e) =>
                  setPasswordForm((prev) => ({
                    ...prev,
                    newPassword: e.target.value,
                  }))
                }
              />
              <button className="btn-primary">Update Password</button>
            </form>
          </article>
        </section>

        {(message || error) && (
          <section className="card status-card">
            <p className={error ? "error-text" : "success-text"}>
              {error || message}
            </p>
          </section>
        )}

        <section className="card">
          <h2>History of Analysis</h2>
          <div className="analysis-history">
            {reports.length === 0 && <p>No analysis history yet.</p>}
            {reports.map((report) => {
              const scoreMeta = getScoreMeta(report.matchScore);
              return (
                <article key={report._id} className="history-item">
                  <div className="history-header">
                    <h3>{report.title || "Untitled Position"}</h3>
                    <span className={`score-pill ${scoreMeta.className}`}>
                      {scoreMeta.label}: {Number(report.matchScore || 0)}%
                    </span>
                  </div>
                  <p className="history-meta">
                    Generated on {new Date(report.createdAt).toLocaleString()}
                  </p>
                  <button
                    className="btn-secondary view-plan-button"
                    onClick={() => navigate(`/interview/${report._id}`)}
                  >
                    View Plan
                  </button>
                </article>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
};

export default Profile;
