import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  User,
  Mail,
  Calendar,
  Award,
  Trophy,
  Target,
  CheckCircle2,
  BookOpen,
  ShieldCheck,
  Edit3,
  Copy,
  Check,
  Sparkles,
  Zap,
  Clock,
  ArrowRight,
  TrendingUp,
  Hash,
  Star,
  X,
  ExternalLink,
  ChevronRight
} from "lucide-react";
import { getUser, request, updateUserSession } from "../api";

export default function Profile() {
  const navigate = useNavigate();
  const [user, setUser] = useState(getUser());
  const [attempts, setAttempts] = useState([]);
  const [copied, setCopied] = useState(false);
  
  // State for showing the Student Account Details modal
  const [showDetailsModal, setShowDetailsModal] = useState(false);
  
  // Edit profile modal state
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editInstitutionType, setEditInstitutionType] = useState("");
  const [editInstitutionName, setEditInstitutionName] = useState("");
  const [saving, setSaving] = useState(false);
  const [editError, setEditError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");

  useEffect(() => {
    Promise.all([
      request("/auth/me").catch(() => null),
      request("/attempts/mine").catch(() => [])
    ])
      .then(([userData, attemptsData]) => {
        if (userData?.user) {
          setUser(userData.user);
          updateUserSession(userData.user);
        }
        if (Array.isArray(attemptsData)) {
          setAttempts(attemptsData);
        }
      });
  }, []);

  const displayName = user?.name || "biswagat m bairagi";
  const email = user?.email || "djsubham774@gmail.com";
  const initial = displayName.charAt(0).toUpperCase();

  const studentId = user?.id || user?._id
    ? `STU-${String(user.id || user._id).slice(-6).toUpperCase()}`
    : "STU-345C8F";

  const memberSince = user?.createdAt
    ? new Date(user.createdAt).toLocaleDateString("en-US", {
        month: "long",
        day: "numeric",
        year: "numeric"
      })
    : "October 27, 2026";

  const totalAttempts = attempts.length;
  const bestScore = totalAttempts
    ? Math.max(...attempts.map((a) => Math.round((a.score / a.totalQuestions) * 100)))
    : 0;

  const averageScore = totalAttempts
    ? Math.round(
        attempts.reduce((acc, a) => acc + (a.score / a.totalQuestions) * 100, 0) / totalAttempts
      )
    : 0;

  const totalQuestionsAnswered = attempts.reduce((acc, a) => acc + (a.totalQuestions || 0), 0);
  const totalCorrect = attempts.reduce((acc, a) => acc + (a.score || 0), 0);
  const passCount = attempts.filter((a) => a.score / a.totalQuestions >= 0.7).length;
  const passRate = totalAttempts ? Math.round((passCount / totalAttempts) * 100) : 0;

  const calculateTier = () => {
    if (totalAttempts >= 5 && averageScore >= 80) return { level: 4, title: "Quiz Grandmaster", color: "#f59e0b", xp: 100 };
    if (totalAttempts >= 3 && averageScore >= 70) return { level: 3, title: "Senior Scholar", color: "#38bdf8", xp: 75 };
    if (totalAttempts >= 1) return { level: 2, title: "Rising Challenger", color: "#a855f7", xp: 45 };
    return { level: 1, title: "Novice Student", color: "#10b981", xp: 20 };
  };

  const tier = calculateTier();

  const handleCopyId = (e) => {
    e?.stopPropagation?.();
    navigator.clipboard.writeText(studentId);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleOpenEdit = () => {
    setEditName(displayName);
    setEditInstitutionType(user?.institutionType || "");
    setEditInstitutionName(user?.institutionName || "");
    setEditError("");
    setIsEditing(true);
  };

  const handleSaveProfile = async (e) => {
    e.preventDefault();
    if (!editName.trim()) {
      setEditError("Name cannot be empty.");
      return;
    }
    if (user?.role !== "admin" && editInstitutionType && !editInstitutionName.trim()) {
      setEditError(`Please enter your ${editInstitutionType} name.`);
      return;
    }
    setSaving(true);
    setEditError("");
    try {
      const res = await request("/auth/profile", {
        method: "PUT",
        body: JSON.stringify({
          name: editName.trim(),
          ...(user?.role !== "admin"
            ? {
                institutionType: editInstitutionType,
                institutionName: editInstitutionName.trim()
              }
            : {})
        })
      });
      if (res.user) {
        setUser(res.user);
        updateUserSession(res.user);
        setSuccessMsg("Profile updated successfully!");
        setTimeout(() => setSuccessMsg(""), 3500);
        setIsEditing(false);
      }
    } catch (err) {
      setEditError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const badges = [
    {
      id: "first_quiz",
      title: "First Steps",
      desc: "Completed your first quiz",
      icon: Sparkles,
      unlocked: totalAttempts >= 1,
      color: "#38bdf8"
    },
    {
      id: "perfect_score",
      title: "Perfect Century",
      desc: "Scored 100% on any quiz",
      icon: Trophy,
      unlocked: bestScore === 100,
      color: "#f59e0b"
    },
    {
      id: "scholar",
      title: "Knowledge Seeker",
      desc: "Completed 3 or more quizzes",
      icon: BookOpen,
      unlocked: totalAttempts >= 3,
      color: "#a855f7"
    },
    {
      id: "high_performer",
      title: "High Honor",
      desc: "Maintained an average score ≥ 80%",
      icon: Target,
      unlocked: totalAttempts >= 2 && averageScore >= 80,
      color: "#10b981"
    }
  ];

  return (
    <section className="page profile-page">
      {/* Page Heading matching screenshot */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR ACCOUNT</p>
          <h1>Profile</h1>
          <p className="muted">Your ApexQuiz account details.</p>
        </div>
      </div>

      {successMsg && (
        <div className="profile-toast success centered-toast">
          <CheckCircle2 size={16} />
          <span>{successMsg}</span>
        </div>
      )}

      {/* The Centered Box ("this box thing was good") */}
      <div className="panel profile-card">
        <div className="profile-avatar">{initial}</div>
        <h2>{displayName}</h2>
        <p className="muted profile-email">{email}</p>
        {user?.institutionType && (
          <p className="muted profile-institution-line">
            {user.institutionType === "school" ? "School" : "College"}
            {user.institutionName ? `: ${user.institutionName}` : ""}
          </p>
        )}

        {/* The Student Account badge - clicking it opens full details! */}
        <div className="badge-wrapper">
          <button
            type="button"
            className="badge student-account-badge"
            onClick={() => setShowDetailsModal(true)}
            title="Click to check account details"
          >
            <span className="online-dot"></span>
            <span>{user?.role === "admin" ? "Administrator Account" : "Student account"}</span>
            <span className="badge-hint">Check details →</span>
          </button>
        </div>

        {/* Quick stats & action button */}
        <div className="profile-card-footer">
          <div className="card-quick-stats">
            <div className="quick-stat">
              <span className="stat-val">{totalAttempts}</span>
              <span className="stat-lbl">Quizzes</span>
            </div>
            <div className="quick-stat-sep"></div>
            <div className="quick-stat">
              <span className="stat-val">{totalAttempts ? `${bestScore}%` : "—"}</span>
              <span className="stat-lbl">Best Score</span>
            </div>
            <div className="quick-stat-sep"></div>
            <div className="quick-stat">
              <span className="stat-val">{totalAttempts ? `${averageScore}%` : "—"}</span>
              <span className="stat-lbl">Avg Score</span>
            </div>
          </div>

          <button
            className="btn primary full-width check-details-btn"
            onClick={() => setShowDetailsModal(true)}
          >
            <ShieldCheck size={16} />
            <span>Check Student Details</span>
          </button>
        </div>
      </div>

      {/* FULL STUDENT ACCOUNT DETAILS MODAL */}
      {showDetailsModal && (
        <div className="modal-backdrop" onClick={() => setShowDetailsModal(false)}>
          <div
            className="student-details-modal panel"
            onClick={(e) => e.stopPropagation()}
          >
            {/* Modal Header */}
            <div className="modal-topbar">
              <div className="modal-title-group">
                <div className="header-icon-wrap blue">
                  <ShieldCheck size={20} />
                </div>
                <div>
                  <p className="eyebrow">INSTITUTIONAL RECORD</p>
                  <h2>Student Account Details</h2>
                </div>
              </div>
              <button
                className="modal-close-btn"
                onClick={() => setShowDetailsModal(false)}
                aria-label="Close"
              >
                <X size={19} />
              </button>
            </div>

            {/* Modal Body */}
            <div className="modal-content-scroll">
              {/* Student Identity Banner */}
              <div className="modal-identity-row">
                <div className="modal-avatar">{initial}</div>
                <div className="modal-identity-info">
                  <div className="name-and-edit">
                    <h3>{displayName}</h3>
                    <button className="btn outline edit-sm-btn" onClick={handleOpenEdit}>
                      <Edit3 size={13} />
                      <span>Edit Name</span>
                    </button>
                  </div>
                  <p className="modal-email">
                    <Mail size={13} />
                    <span>{email}</span>
                    <span className="verified-pill">Verified</span>
                  </p>
                  <div className="modal-tags">
                    <span className="id-tag">
                      <Hash size={12} />
                      <span>ID: {studentId}</span>
                      <button className="copy-btn" onClick={handleCopyId} title="Copy ID">
                        {copied ? <Check size={12} className="text-emerald" /> : <Copy size={12} />}
                      </button>
                    </span>
                    <span className="tier-tag" style={{ color: tier.color, borderColor: `${tier.color}44` }}>
                      <Star size={12} />
                      <span>{tier.title} (Level {tier.level})</span>
                    </span>
                  </div>
                </div>
              </div>

              {/* KPI Performance Tiles */}
              <div className="modal-kpi-grid">
                <div className="modal-kpi">
                  <span className="kpi-title">Quizzes Taken</span>
                  <strong className="kpi-value">{totalAttempts}</strong>
                  <span className="kpi-hint">Completed exams</span>
                </div>
                <div className="modal-kpi">
                  <span className="kpi-title">Personal Best</span>
                  <strong className="kpi-value text-amber">{totalAttempts ? `${bestScore}%` : "—"}</strong>
                  <span className="kpi-hint">Top quiz score</span>
                </div>
                <div className="modal-kpi">
                  <span className="kpi-title">Average Score</span>
                  <strong className="kpi-value text-purple">{totalAttempts ? `${averageScore}%` : "—"}</strong>
                  <span className="kpi-hint">Overall accuracy</span>
                </div>
                <div className="modal-kpi">
                  <span className="kpi-title">Pass Rate</span>
                  <strong className="kpi-value text-emerald">{totalAttempts ? `${passRate}%` : "—"}</strong>
                  <span className="kpi-hint">{passCount} passed (≥70%)</span>
                </div>
              </div>

              {/* Complete Metadata Table */}
              <div className="modal-details-card">
                <h4>Academic & Profile Information</h4>
                <div className="detail-rows-wrap">
                  <div className="modal-row">
                    <span className="r-label">Full Legal Name</span>
                    <strong className="r-val">{displayName}</strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">Student Registration ID</span>
                    <strong className="r-val code-val">{studentId}</strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">Institutional Email</span>
                    <strong className="r-val">{email}</strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">Institution Type</span>
                    <strong className="r-val">
                      {user?.institutionType === "school"
                        ? "School"
                        : user?.institutionType === "college"
                          ? "College"
                          : "—"}
                    </strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">School / College Name</span>
                    <strong className="r-val">{user?.institutionName || "—"}</strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">Role Classification</span>
                    <strong className="r-val">
                      <span className={`status-pill ${user?.role === "admin" ? "admin" : "student"}`}>
                        {user?.role === "admin" ? "System Administrator" : "Enrolled Student"}
                      </span>
                    </strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">Enrollment Date</span>
                    <strong className="r-val">{memberSince}</strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">Account Standing</span>
                    <strong className="r-val">
                      <span className="status-pill active">
                        <span className="live-dot"></span> Active & In Good Standing
                      </span>
                    </strong>
                  </div>
                  <div className="modal-row">
                    <span className="r-label">System Timezone</span>
                    <strong className="r-val">{Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata (IST)"}</strong>
                  </div>
                </div>
              </div>

              {/* Achievements & Badges */}
              <div className="modal-details-card">
                <h4>Learning Achievements & Badges</h4>
                <div className="modal-badges-grid">
                  {badges.map((b) => {
                    const Icon = b.icon;
                    return (
                      <div key={b.id} className={`m-badge-card ${b.unlocked ? "unlocked" : "locked"}`}>
                        <div
                          className="m-badge-icon"
                          style={{
                            background: b.unlocked ? `${b.color}20` : "rgba(255,255,255,0.03)",
                            color: b.unlocked ? b.color : "#64748b",
                            borderColor: b.unlocked ? `${b.color}44` : "rgba(255,255,255,0.08)"
                          }}
                        >
                          <Icon size={18} />
                        </div>
                        <div className="m-badge-text">
                          <div className="m-badge-header">
                            <strong>{b.title}</strong>
                            <span className={`pill-status ${b.unlocked ? "unlocked" : "locked"}`}>
                              {b.unlocked ? "Unlocked" : "Locked"}
                            </span>
                          </div>
                          <p>{b.desc}</p>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Recent Quizzes */}
              <div className="modal-details-card">
                <div className="card-top-between">
                  <h4>Recent Quiz Activity</h4>
                  {attempts.length > 0 && (
                    <button
                      className="text-link-btn"
                      onClick={() => {
                        setShowDetailsModal(false);
                        navigate("/history");
                      }}
                    >
                      <span>All Attempts</span>
                      <ChevronRight size={14} />
                    </button>
                  )}
                </div>

                {attempts.length === 0 ? (
                  <div className="empty-attempts-box">
                    <BookOpen size={24} className="muted" />
                    <p className="muted small">No quiz attempts recorded yet.</p>
                    <button
                      className="btn outline sm-btn"
                      onClick={() => {
                        setShowDetailsModal(false);
                        navigate("/");
                      }}
                    >
                      Start a Quiz
                    </button>
                  </div>
                ) : (
                  <div className="recent-attempts-mini-list">
                    {attempts.slice(0, 4).map((a) => {
                      const pct = Math.round((a.score / a.totalQuestions) * 100);
                      const passed = pct >= 70;
                      return (
                        <div key={a._id} className="mini-attempt-row">
                          <div className="attempt-info">
                            <strong>{a.quizTitle}</strong>
                            <span className="attempt-date">{new Date(a.createdAt).toLocaleDateString()}</span>
                          </div>
                          <div className="attempt-right">
                            <span className={`score-chip ${passed ? "good" : "average"}`}>{pct}%</span>
                            <span className="score-ratio">{a.score}/{a.totalQuestions}</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>

            {/* Modal Footer */}
            <div className="modal-footer">
              <button className="btn outline" onClick={() => setShowDetailsModal(false)}>
                Close
              </button>
              <button
                className="btn primary"
                onClick={() => {
                  setShowDetailsModal(false);
                  navigate("/history");
                }}
              >
                <span>View Full Attempt History</span>
                <ArrowRight size={15} />
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Name Modal */}
      {isEditing && (
        <div className="modal-backdrop nested" onClick={() => setIsEditing(false)}>
          <div className="modal-box panel" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <div>
                <p className="eyebrow">UPDATE PROFILE</p>
                <h2>Edit Student Information</h2>
              </div>
            </div>

            <form onSubmit={handleSaveProfile} className="edit-form">
              {editError && <div className="error-box">{editError}</div>}

              <div className="form-group">
                <label htmlFor="edit-student-name">Full Student Name</label>
                <input
                  id="edit-student-name"
                  type="text"
                  className="input-field"
                  value={editName}
                  onChange={(e) => setEditName(e.target.value)}
                  placeholder="e.g. biswagat m bairagi"
                  autoFocus
                />
              </div>

              <div className="form-group">
                <label>Student Email (Institutional)</label>
                <input
                  type="email"
                  className="input-field disabled"
                  value={email}
                  disabled
                  title="Contact administrator to change registered email"
                />
                <small className="muted">Institutional email address is verified and locked.</small>
              </div>

              {user?.role !== "admin" && (
                <>
                  <div className="form-group">
                    <label>Institution Type</label>
                    <div className="institution-toggle-group">
                      <button
                        type="button"
                        className={`inst-type-btn ${editInstitutionType === "school" ? "active" : ""}`}
                        onClick={() => setEditInstitutionType("school")}
                      >
                        School
                      </button>
                      <button
                        type="button"
                        className={`inst-type-btn ${editInstitutionType === "college" ? "active" : ""}`}
                        onClick={() => setEditInstitutionType("college")}
                      >
                        College
                      </button>
                    </div>
                  </div>
                  <div className="form-group">
                    <label htmlFor="edit-inst-name">
                      {editInstitutionType === "school" ? "School Name" : "College Name"}
                    </label>
                    <input
                      id="edit-inst-name"
                      type="text"
                      className="input-field"
                      value={editInstitutionName}
                      onChange={(e) => setEditInstitutionName(e.target.value)}
                      placeholder={
                        editInstitutionType === "school"
                          ? "Enter your school name"
                          : "Enter your college name"
                      }
                    />
                  </div>
                </>
              )}

              <div className="modal-actions">
                <button
                  type="button"
                  className="btn outline"
                  onClick={() => setIsEditing(false)}
                  disabled={saving}
                >
                  Cancel
                </button>
                <button type="submit" className="btn primary" disabled={saving}>
                  {saving ? "Saving Changes..." : "Save Changes"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
