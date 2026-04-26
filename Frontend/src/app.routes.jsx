import { createBrowserRouter, Navigate } from "react-router";
import Protected from "./features/auth/components/Protected";
import Home from "./features/interview/pages/Home";
import Interview from "./features/interview/pages/Interview";
import HeatmapPage from "./features/interview/pages/HeatmapPage";
import AuthPage from "./features/auth/pages/AuthPage";
import DashboardPage from "./features/marketing/pages/DashboardPage";
import Profile from "./features/auth/pages/Profile";
import Compare from "./pages/Compare";
import Builder from "./pages/Builder";

export const router = createBrowserRouter([
    {
        path: "/",
        element: <Navigate to="/dashboard" />
    },
    {
        path: "/auth",
        element: <AuthPage />
    },
    {
        path: "/login",
        element: <AuthPage initialMode="signin" />
    },
    {
        path: "/register",
        element: <AuthPage initialMode="signup" />
    },
    {
        path: "/dashboard",
        element: <DashboardPage />
    },
    {
        path: "/workspace",
        element: <Protected><Home /></Protected>
    },
    {
        path:"/interview/:interviewId",
        element: <Protected><Interview /></Protected>
    },
    {
        path:"/heatmap/:interviewId",
        element: <Protected><HeatmapPage /></Protected>
    },
    {
        path: "/profile",
        element: <Protected><Profile /></Protected>
    },
    {
        path: "/compare",
        element: <Protected><Compare /></Protected>
    },
    {
        path: "/build",
        element: <Protected><Builder /></Protected>
    }
])