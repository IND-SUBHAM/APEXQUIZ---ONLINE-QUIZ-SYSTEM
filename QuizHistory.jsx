import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { History, Trophy, ArrowUpRight, BookOpen, Trash2 } from "lucide-react";
import { request } from "../api";
import { useDialog } from "../context/DialogContext";

export default function QuizHistory() {
  const { showConfirm, showAlert } = useDialog();
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState("");
  const navigate = useNavigate();

  useEffect(() => {
    request("/attempts/mine")
      .then(setAttempts)
      .catch((e) => setError(e.message));
  }, []);

  const handleDeleteAttempt = async (attemptId, quizTitle) => {
    const confirmed = await showConfirm({
      title: `Delete attempt record?`,
      message: `Are you sure you want to delete your attempt for "${quizTitle}"?`
    });
    if (!confirmed) return;

    try {
      await request(`/attempts/${attemptId}`, { method: "DELETE" });
      setAttempts((prev) => prev.filter((a) => a._id !== attemptId));
    } catch (err) {
      await showAlert({
        title: "Delete Failed",
        message: err.message || "Failed to delete attempt."
      });
    }
  };

  const bestScore = attempts.length
    ? Math.max(
        ...attempts.map((a) =>
          a.totalMarks
            ? Math.round((a.marks / a.totalMarks) * 100)
            : Math.round((a.score / a.totalQuestions) * 100)
        )
      )
    : 0;

  return (
    <section className="page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">YOUR PROGRESS</p>
          <h1>My attempts</h1>
          <p className="muted">Every quiz you've completed, all in one place.</p>
        </div>
        <div className="heading-icon">
          <History size={23} />
        </div>
      </div>

      <div className="history-summary">
        <div className="panel summary-tile">
          <BookOpen />
          <span>Total attempts</span>
          <strong>{attempts.length}</strong>
        </div>
        <div className="panel summary-tile">
          <Trophy />
          <span>Best score</span>
          <strong>{attempts.length ? `${bestScore}%` : "—"}</strong>
        </div>
      </div>

      {error && <div className="error-box">{error}</div>}

      {attempts.length ? (
        <div className="panel table-wrap">
          <table>
            <thead>
              <tr>
                <th>Quiz name</th>
                <th>Score (Questions)</th>
                <th>Marks Earned</th>
                <th>Percentage</th>
                <th>Date attempted</th>
                <th>Action</th>
              </tr>
            </thead>
            <tbody>
              {attempts.map((a) => {
                const marksEarned = a.marks ?? a.score * 10;
                const maxMarks = a.totalMarks || a.totalQuestions * 10;
                const pct = maxMarks
                  ? Math.round((marksEarned / maxMarks) * 100)
                  : Math.round((a.score / a.totalQuestions) * 100);

                return (
                  <tr key={a._id}>
                    <td>
                      <div className="table-title">
                        <span className="table-icon">
                          <BookOpen size={16} />
                        </span>
                        <strong>{a.quizTitle}</strong>
                      </div>
                    </td>
                    <td>
                      {a.score} / {a.totalQuestions}
                    </td>
                    <td>
                      <strong className="marks-val">{marksEarned}</strong> / {maxMarks}
                    </td>
                    <td>
                      <span className={`score-chip ${pct >= 70 ? "good" : "average"}`}>
                        {pct}%
                      </span>
                    </td>
                    <td>{new Date(a.createdAt).toLocaleString()}</td>
                    <td>
                      <button
                        className="action-btn delete sm-action-btn"
                        onClick={() => handleDeleteAttempt(a._id, a.quizTitle)}
                        title="Delete this attempt"
                      >
                        <Trash2 size={14} /> Delete
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="empty-state">
          <History size={34} />
          <h2>No attempts yet</h2>
          <p>Complete your first quiz and your results will be saved here.</p>
          <button className="btn primary" onClick={() => navigate("/")}>
            Explore quizzes <ArrowUpRight size={16} />
          </button>
        </div>
      )}
    </section>
  );
}
