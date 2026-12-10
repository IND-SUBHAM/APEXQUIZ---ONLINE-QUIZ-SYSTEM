import React, { useEffect, useState } from "react";
import { Routes, Route, Navigate, useNavigate, useLocation } from "react-router-dom";
import { Home, Clock, User, LogOut, Menu, X, ChevronDown, ShieldAlert } from "lucide-react";
import { getUser, logout } from "./api";
import brandIcon from "./assets/brand_icon.png";
import CyberWavesBackground from "./components/CyberWavesBackground";
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import QuizAttempt from "./pages/QuizAttempt";
import Result from "./pages/Result";
import QuizHistory from "./pages/QuizHistory";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import { DialogProvider } from "./context/DialogContext";

function Protected({ children, adminOnly = false }) {
  const token = localStorage.getItem("quiz_token");
  if (!token) return <Navigate to="/login" replace />;
  return children;
}

function Layout({ children }) {
  const [user, setUser] = useState(getUser());
  const [open, setOpen] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();

  useEffect(() => setUser(getUser()), [location.pathname]);

  const isAdmin = user?.role === "admin";

  const links = [
    { to: "/", label: "Dashboard", icon: Home },
    ...(isAdmin ? [{ to: "/admin", label: "Admin Portal", icon: ShieldAlert }] : []),
    { to: "/history", label: "My Attempts", icon: Clock },
    { to: "/profile", label: "Profile", icon: User }
  ];

  const signOut = () => {
    logout();
    navigate("/login");
  };

  const displayName = user?.name || (isAdmin ? "Quiz Administrator" : "Student");
  const userInitial = displayName.charAt(0).toUpperCase();

  const getBreadcrumbName = () => {
    if (location.pathname === "/") return "Dashboard";
    if (location.pathname === "/admin") return "Admin Portal";
    if (location.pathname.startsWith("/quiz")) return "Quiz Attempt";
    if (location.pathname === "/history") return "My Attempts";
    if (location.pathname === "/result") return "Result";
    if (location.pathname === "/profile") return "Profile";
    return location.pathname.slice(1).replace("-", " ");
  };

  return (
    <div className="app-shell">
      <CyberWavesBackground />
      <aside className={`sidebar ${open ? "sidebar-open" : ""}`}>
        <div className="brand">
          <div className="brand-logo-wrap">
            <img src={brandIcon} alt="ApexQuiz Logo" className="brand-logo-img" />
          </div>
          <span className="brand-text">
            Apex<span className="brand-orange">Quiz</span>
          </span>
          <button className="mobile-close" onClick={() => setOpen(false)} aria-label="Close menu">
            <X size={18} />
          </button>
        </div>

        <div className="side-caption">MENU</div>

        <nav className="side-nav">
          {links.map((item) => {
            const isActive =
              location.pathname === item.to ||
              (item.to === "/" && location.pathname.startsWith("/quiz"));
            const Icon = item.icon;
            return (
              <button
                key={item.to}
                className={`nav-link ${isActive ? "active" : ""}`}
                onClick={() => {
                  navigate(item.to);
                  setOpen(false);
                }}
              >
                <Icon size={18} strokeWidth={isActive ? 2.2 : 1.8} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="sidebar-bottom">
          <div
            className="side-user clickable"
            onClick={() => {
              navigate("/profile");
              setOpen(false);
            }}
            title="View Student Profile"
          >
            <div className="avatar">{userInitial}</div>
            <div className="user-meta">
              <strong>{displayName}</strong>
              <small>{isAdmin ? "Administrator" : "Student"}</small>
            </div>
          </div>
          <button className="nav-link logout-btn" onClick={signOut}>
            <LogOut size={17} />
            <span>Log out</span>
          </button>
        </div>
      </aside>

      {open && (
        <button
          aria-label="Close navigation"
          className="mobile-backdrop"
          onClick={() => setOpen(false)}
        />
      )}

      <div className="main-area">
        <header className="topbar">
          <button className="menu-button" onClick={() => setOpen(true)} aria-label="Open menu">
            <Menu size={20} />
          </button>
          <div className="breadcrumb">
            <span className="breadcrumb-workspace">Workspace</span>
            <span className="breadcrumb-sep">/</span>
            <strong className="breadcrumb-current">{getBreadcrumbName()}</strong>
          </div>

          <div
            className="top-user-pill clickable"
            onClick={() => navigate("/profile")}
            title="View Student Profile"
          >
            <div className="avatar small">{userInitial}</div>
            <div className="top-user-text">
              <strong>{displayName}</strong>
              <small>{isAdmin ? "Administrator" : "Student"}</small>
            </div>
            <ChevronDown size={14} className="top-user-chevron" />
          </div>
        </header>

        <main className="content-container">{children}</main>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <DialogProvider>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="*"
          element={
            <Protected>
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route
                    path="/admin"
                    element={
                      <Protected adminOnly={true}>
                        <AdminDashboard />
                      </Protected>
                    }
                  />
                  <Route path="/quiz/:id" element={<QuizAttempt />} />
                  <Route path="/result" element={<Result />} />
                  <Route path="/history" element={<QuizHistory />} />
                  <Route path="/profile" element={<Profile />} />
                </Routes>
              </Layout>
            </Protected>
          }
        />
      </Routes>
    </DialogProvider>
  );
}