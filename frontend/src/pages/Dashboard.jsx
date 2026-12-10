import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  ArrowUpRight,
  BookOpen,
  CheckCircle2,
  Trophy,
  Target,
  Clock3,
  Globe2,
  Lightbulb,
  Sparkles,
  ChevronRight,
  School,
  GraduationCap,
  Building2
} from "lucide-react";
import { getUser, request } from "../api";

export default function Dashboard() {
  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const user = getUser();
  const [quizFilter, setQuizFilter] = useState(
    user?.role !== "admin" && user?.institutionType ? "my" : "all"
  );

  useEffect(() => {
    Promise.all([request("/quizzes"), request("/attempts/mine")])
      .then(([q, a]) => {
        setQuizzes(q);
        setAttempts(a);
      })
      .catch((err) => setError(err.message));
  }, []);

  const best = attempts.length
    ? Math.max(...attempts.map((a) => Math.round((a.score / (a.totalQuestions || 1)) * 100)))
    : 0;

  const average = attempts.length
    ? Math.round(
        attempts.reduce((s, a) => s + (a.score / (a.totalQuestions || 1)) * 100, 0) / attempts.length
      )
    : 0;

  const rawName = user?.name || "Student";
  const firstName = rawName.split(" ")[0] || "Student";

  const matchesStudentInstitution = (quiz) => {
    const qType = quiz.institutionType || "both";
    if (qType === "both") return true;
    if (!user?.institutionType) return true;
    if (qType !== user.institutionType) return false;
    if (!quiz.institutionName || !quiz.institutionName.trim()) return true;
    return (
      quiz.institutionName.trim().toLowerCase() ===
      (user.institutionName || "").trim().toLowerCase()
    );
  };

  const displayedQuizzes = quizzes.filter((q) => {
    const qType = q.institutionType || "both";
    if (quizFilter === "my") return matchesStudentInstitution(q);
    if (quizFilter === "school") return qType === "school" || qType === "both";
    if (quizFilter === "college") return qType === "college" || qType === "both";
    return true;
  });

  const quizConfig = [
    {
      title: "JavaScript Basics",
      category: "Programming",
      iconType: "braces",
      color: "violet",
      watermark: "{ }"
    },
    {
      title: "Python Fundamentals",
      category: "Programming",
      iconType: "code",
      color: "blue",
      watermark: "</>"
    },
    {
      title: "Web Development",
      category: "Web",
      iconType: "globe",
      color: "cyan",
      watermark: "🌐"
    },
    {
      title: "General Knowledge",
      category: "General",
      iconType: "bulb",
      color: "amber",
      watermark: "💡"
    }
  ];

  const getQuizConfig = (quiz, idx) => {
    const matched = quizConfig.find(
      (c) => c.title.toLowerCase() === (quiz.title || "").toLowerCase()
    );
    if (matched) return matched;
    return quizConfig[idx % quizConfig.length];
  };

  return (
    <div className="dashboard-page">
      {/* ================= HERO BANNER ================= */}
      <section className="welcome-banner">
        <div className="banner-left-content">
          <p className="eyebrow">YOUR LEARNING SPACE</p>
          <h1 className="banner-title">
            Hello, {firstName} <span className="title-star">✦</span>
          </h1>
          <p className="banner-subtitle">
            Ready to challenge yourself today? Pick a quiz and let’s get started.
          </p>
          <div className="welcome-tags">
            {user?.institutionType && (
              <span className="welcome-pill inst-highlight-pill">
                {user.institutionType === "school" ? (
                  <School size={14} className="pill-icon blue" />
                ) : (
                  <GraduationCap size={14} className="pill-icon green" />
                )}
                <span>
                  {user.institutionType === "school" ? "School" : "College"}
                  {user.institutionName ? `: ${user.institutionName}` : ""}
                </span>
              </span>
            )}
            <span className="welcome-pill">
              <BookOpen size={14} className="pill-icon blue" />
              <span>Learn at your pace</span>
            </span>
            <span className="welcome-pill">
              <Trophy size={14} className="pill-icon green" />
              <span>Celebrate progress</span>
            </span>
          </div>
        </div>

        {/* Banner Graphic: Glowing 3D Book Orb + Quote */}
        <div className="banner-right-group">
          <div className="glowing-orb-container">
            {/* Concentric Neon Rings */}
            <div className="orb-ring ring-outer" />
            <div className="orb-ring ring-middle" />

            {/* Glowing Orb Disc */}
            <div className="orb-disc">
              <div className="orb-specular" />
              <div className="orb-book-wrap">
                <BookOpen size={46} className="orb-book-icon" strokeWidth={2.2} />
              </div>
            </div>

            {/* Sparkling Star Accent */}
            <div className="orb-sparkle">
              <Sparkles size={26} className="sparkle-svg" />
            </div>
          </div>

          {/* Inspirational Quote */}
          <div className="banner-quote-box">
            <p className="banner-quote-text">
              “Small steps
              <br />
              create big
              <br />
              results.”
            </p>
            <div className="banner-quote-line" />
          </div>
        </div>
      </section>

      {/* ================= 4 STATS CARDS ================= */}
      <section className="stats-grid">
        {/* Card 1: Available Quizzes */}
        <div className="stat-card stat-blue">
          <div className="stat-card-top">
            <div className="stat-icon-wrap blue">
              <BookOpen size={18} strokeWidth={2.2} />
            </div>
            <ChevronRight size={17} className="stat-chevron" />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Available quizzes</span>
            <span className="stat-value">{displayedQuizzes.length}</span>
            <span className="stat-note">Ready when you are</span>
          </div>
        </div>

        {/* Card 2: Quizzes Attempted */}
        <div className="stat-card stat-green">
          <div className="stat-card-top">
            <div className="stat-icon-wrap green">
              <CheckCircle2 size={18} strokeWidth={2.2} />
            </div>
            <ChevronRight size={17} className="stat-chevron" />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Quizzes attempted</span>
            <span className="stat-value">{attempts.length}</span>
            <span className="stat-note">Keep the momentum</span>
          </div>
        </div>

        {/* Card 3: Best Score */}
        <div className="stat-card stat-purple">
          <div className="stat-card-top">
            <div className="stat-icon-wrap purple">
              <Trophy size={18} strokeWidth={2.2} />
            </div>
            <ChevronRight size={17} className="stat-chevron" />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Best score</span>
            <span className="stat-value">{best}%</span>
            <span className="stat-note">Your personal best</span>
          </div>
        </div>

        {/* Card 4: Average Score */}
        <div className="stat-card stat-pink">
          <div className="stat-card-top">
            <div className="stat-icon-wrap pink">
              <Target size={18} strokeWidth={2.2} />
            </div>
            <ChevronRight size={17} className="stat-chevron" />
          </div>
          <div className="stat-card-content">
            <span className="stat-label">Average score</span>
            <span className="stat-value">{average}%</span>
            <span className="stat-note">Across all attempts</span>
          </div>
        </div>
      </section>

      {/* ================= AVAILABLE QUIZZES SECTION ================= */}
      <section className="quiz-section">
        <div className="section-heading">
          <div>
            <p className="eyebrow">PICK YOUR CHALLENGE</p>
            <h2 className="section-title">Available quizzes</h2>
            <p className="muted">
              {quizFilter === "my" && user?.institutionType
                ? `Showing quizzes for ${user.institutionName || user.institutionType}.`
                : "Choose a topic and see what you know."}
            </p>
          </div>
          <div className="quiz-filter-controls">
            {user?.role !== "admin" && user?.institutionType && (
              <button
                type="button"
                className={`filter-pill-btn ${quizFilter === "my" ? "active" : ""}`}
                onClick={() => setQuizFilter("my")}
              >
                {user.institutionType === "school" ? <School size={14} /> : <GraduationCap size={14} />}
                <span>My {user.institutionType === "school" ? "School" : "College"}</span>
              </button>
            )}
            <button
              type="button"
              className={`filter-pill-btn ${quizFilter === "all" ? "active" : ""}`}
              onClick={() => setQuizFilter("all")}
            >
              <Building2 size={14} />
              <span>All Quizzes</span>
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${quizFilter === "school" ? "active" : ""}`}
              onClick={() => setQuizFilter("school")}
            >
              <School size={14} />
              <span>School</span>
            </button>
            <button
              type="button"
              className={`filter-pill-btn ${quizFilter === "college" ? "active" : ""}`}
              onClick={() => setQuizFilter("college")}
            >
              <GraduationCap size={14} />
              <span>College</span>
            </button>
            <div className="count-pill">
              <span>{displayedQuizzes.length} quizzes</span>
              <ArrowUpRight size={14} />
            </div>
          </div>
        </div>

        {error && (
          <div className="error-box">
            {error} Make sure the backend is running and sample quizzes are seeded.
          </div>
        )}

        {!error && displayedQuizzes.length === 0 && (
          <div className="empty-state">
            <BookOpen size={30} />
            <h3>No matching quizzes yet</h3>
            <p>
              {quizFilter !== "all"
                ? "Try switching to All Quizzes or check back when your administrator adds one."
                : "Admin will add quizzes soon."}
            </p>
          </div>
        )}

        <div className="quiz-grid">
          {displayedQuizzes.map((quiz, i) => {
            const conf = getQuizConfig(quiz, i);
            const instLabel =
              quiz.institutionType === "school"
                ? quiz.institutionName || "School"
                : quiz.institutionType === "college"
                  ? quiz.institutionName || "College"
                  : "School & College";
            return (
              <article className={`quiz-card card-${conf.color}`} key={quiz._id || i}>
                {/* Watermark in background */}
                <div className="quiz-card-watermark">{conf.watermark}</div>

                <div className="quiz-card-header">
                  <div className={`quiz-type-icon ${conf.color}`}>
                    {conf.iconType === "braces" && (
                      <span className="icon-text braces">{`{ }`}</span>
                    )}
                    {conf.iconType === "code" && (
                      <span className="icon-text code">{`</>`}</span>
                    )}
                    {conf.iconType === "globe" && <Globe2 size={21} />}
                    {conf.iconType === "bulb" && <Lightbulb size={21} />}
                  </div>
                  <div className="quiz-card-badges">
                    <span className={`inst-card-badge inst-${quiz.institutionType || "both"}`}>
                      {instLabel}
                    </span>
                    <span className="category-badge">{quiz.category || conf.category}</span>
                  </div>
                </div>

                <h3 className="quiz-title">{quiz.title}</h3>
                <p className="quiz-desc">{quiz.description}</p>

                <div className="quiz-meta-row">
                  <div className="meta-item">
                    <BookOpen size={14} className="meta-icon" />
                    <span>{quiz.totalQuestions || 5} questions</span>
                  </div>
                  <div className="meta-item">
                    <Clock3 size={14} className="meta-icon" />
                    <span>~{Math.max(2, Math.ceil((quiz.totalQuestions || 5) * 0.8))} min</span>
                  </div>
                </div>

                <button
                  className="quiz-action-btn"
                  onClick={() => navigate(`/quiz/${quiz._id}`)}
                >
                  <span>Start quiz</span>
                  <ArrowUpRight size={16} />
                </button>
              </article>
            );
          })}
        </div>
      </section>

      {/* ================= RECENT ACTIVITY SECTION ================= */}
      {attempts.length > 0 && (
        <section className="recent-activity-section">
          <div className="section-heading history-heading">
            <div>
              <p className="eyebrow">RECENT ACTIVITY</p>
              <h2>Your recent attempts</h2>
            </div>
            <button className="text-button" onClick={() => navigate("/history")}>
              <span>View history</span>
              <ArrowUpRight size={15} />
            </button>
          </div>

          <div className="panel table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Quiz name</th>
                  <th>Score</th>
                  <th>Date</th>
                </tr>
              </thead>
              <tbody>
                {attempts.slice(0, 4).map((a) => (
                  <tr key={a._id}>
                    <td>{a.quizTitle}</td>
                    <td>
                      <span
                        className={`score-chip ${
                          (a.score / (a.totalQuestions || 1)) >= 0.7 ? "good" : "average"
                        }`}
                      >
                        {Math.round((a.score / (a.totalQuestions || 1)) * 100)}%
                      </span>
                    </td>
                    <td>{new Date(a.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
