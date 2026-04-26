import React, { useEffect, useRef, useState } from "react";
import { Link, useLocation, useNavigate } from "react-router";
import { useAuth } from "../../auth/hooks/useAuth";
import DarkModeToggle from "./DarkModeToggle";
import "./app-navbar.scss";

const AppNavbar = () => {
  const { user, handleLogout } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);
  const profileMenuRef = useRef(null);

  useEffect(() => {
    const onClickOutside = (event) => {
      if (!profileMenuRef.current?.contains(event.target)) {
        setIsProfileMenuOpen(false);
      }
    };

    document.addEventListener("mousedown", onClickOutside);
    return () => document.removeEventListener("mousedown", onClickOutside);
  }, []);

  const onLogout = async () => {
    await handleLogout();
    setIsProfileMenuOpen(false);
    navigate("/dashboard");
  };

  return (
    <nav className="app-navbar">
      <div className="brand-left">
        <button className="brand-name" onClick={() => navigate("/dashboard")}>
          ResumeIQ
        </button>
        <div className="tabs">
          <Link
            className={location.pathname === "/dashboard" ? "active" : ""}
            to="/dashboard"
          >
            Home
          </Link>
          <Link
            className={location.pathname === "/workspace" ? "active" : ""}
            to="/workspace"
          >
            Resume Analysis
          </Link>
          {user && (
            <>
              <Link
                className={location.pathname === "/compare" ? "active" : ""}
                to="/compare"
              >
                Compare
              </Link>
              <Link
                className={location.pathname === "/build" ? "active" : ""}
                to="/build"
              >
                Build Resume
              </Link>
            </>
          )}
          {user && (
            <>
              <Link
                className={
                  location.pathname.startsWith("/interview/") ? "active" : ""
                }
                to={
                  location.pathname.startsWith("/interview/") ||
                  location.pathname.startsWith("/heatmap/")
                    ? `/interview/${location.pathname.split("/")[2]}`
                    : "/workspace"
                }
              >
                Interview
              </Link>
              <Link
                className={
                  location.pathname.startsWith("/heatmap/") ? "active" : ""
                }
                to={
                  location.pathname.startsWith("/interview/") ||
                  location.pathname.startsWith("/heatmap/")
                    ? `/heatmap/${location.pathname.split("/")[2]}`
                    : "/workspace"
                }
              >
                Heatmap
              </Link>
            </>
          )}
        </div>
      </div>
      <div className="nav-right">
        <DarkModeToggle />
        {!user ? (
          <>
            <Link to="/auth?mode=signin" className="login-button">
              Login
            </Link>
            <Link to="/auth?mode=signup" className="signup-button">
              Sign Up
            </Link>
          </>
        ) : (
          <div className="user-menu" ref={profileMenuRef}>
            <button
              className="avatar avatar-btn"
              onClick={() => setIsProfileMenuOpen((prev) => !prev)}
              aria-haspopup="menu"
              aria-expanded={isProfileMenuOpen}
            >
              <span className="avatar-content">
                {user.avatarUrl ? (
                  <img
                    src={user.avatarUrl}
                    alt="Profile avatar"
                    className="avatar-image"
                  />
                ) : (
                  <span className="avatar-text">
                    {user.username?.slice(0, 1)?.toUpperCase() || "U"}
                  </span>
                )}
              </span>
            </button>
            {isProfileMenuOpen && (
              <div className="profile-dropdown" role="menu">
                <button
                  onClick={() => {
                    navigate("/profile");
                    setIsProfileMenuOpen(false);
                  }}
                >
                  Edit Profile
                </button>
                <button onClick={onLogout}>Logout</button>
              </div>
            )}
          </div>
        )}
      </div>
    </nav>
  );
};

export default AppNavbar;
