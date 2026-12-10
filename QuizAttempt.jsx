import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock3, Send } from "lucide-react";
import { request } from "../api";
import { useDialog } from "../context/DialogContext";

export default function QuizAttempt() {
  const { showConfirm } = useDialog();
  const { id } = useParams();
  const navigate = useNavigate();
  const [quiz, setQuiz] = useState(null);
  const [answers, setAnswers] = useState([]);
  const [current, setCurrent] = useState(0);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    request(`/quizzes/${id}`)
      .then((q) => {
        setQuiz(q);
        setAnswers(Array(q.questions?.length || 0).fill(-1));
      })
      .catch((e) => setError(e.message));
  }, [id]);

  if (error)
    return (
      <section className="page">
        <div className="error-box">{error}</div>
        <button className="btn primary" onClick={() => navigate("/")}>
          Back to dashboard
        </button>
      </section>
    );

  if (!quiz) return <div className="loading">Loading quiz...</div>;

  if (!quiz.questions || quiz.questions.length === 0) {
    return (
      <section className="page">
        <div className="empty-state">
          <h2>No questions available</h2>
          <p>This quiz currently has no questions configured.</p>
          <button className="btn primary" onClick={() => navigate("/")}>
            Back to dashboard
          </button>
        </div>
      </section>
    );
  }

  const q = quiz.questions[current];
  const setAnswer = (optIndex) => {
    const next = [...answers];
    next[current] = optIndex;
    setAnswers(next);
  };

  async function submit() {
    if (answers.some((a) => a === -1)) {
      const confirmed = await showConfirm({
        title: "Unanswered Questions",
        message: "You have unanswered questions. Do you still want to submit?"
      });
      if (!confirmed) return;
    }
    setBusy(true);
    try {
      const data = await request(`/quizzes/${id}/submit`, {
        method: "POST",
        body: JSON.stringify({ answers })
      });
      sessionStorage.setItem("last_quiz_result", JSON.stringify(data));
      navigate("/result");
    } catch (err) {
      setError(err.message || "Failed to submit quiz.");
    } finally {
      setBusy(false);
    }
  }

  const answeredCount = answers.filter((a) => a !== -1).length;
  const pct = Math.round((answeredCount / quiz.questions.length) * 100);

  return (
    <section className="page">
      <button className="back-link" onClick={() => navigate("/")}>
        <ArrowLeft size={16} /> Back to dashboard
      </button>
      <div className="quiz-title-row">
        <div>
          <p className="eyebrow">{quiz.category.toUpperCase()} QUIZ</p>
          <h1>{quiz.title}</h1>
          <p className="muted">{quiz.description}</p>
        </div>
        <div className="timer-pill">
          <Clock3 size={16} /> Question {current + 1} of {quiz.questions.length}
        </div>
      </div>
      <div className="progress-card">
        <div className="progress-copy">
          <span>Progress</span>
          <strong>
            {answeredCount} of {quiz.questions.length} answered ({pct}%)
          </strong>
        </div>
        <div className="progress-track">
          <div style={{ width: `${pct}%` }}></div>
        </div>
        <div className="question-dots">
          {quiz.questions.map((_, i) => (
            <button
              key={i}
              className={`${i === current ? "selected" : ""} ${answers[i] !== -1 ? "answered" : ""}`}
              onClick={() => setCurrent(i)}
            >
              {i + 1}
            </button>
          ))}
        </div>
      </div>
      <div className="panel question-panel">
        <div className="question-top">
          <span className="question-label">QUESTION {current + 1}</span>
          <span className="points-label">10 points</span>
        </div>
        <h2>{q?.question}</h2>
        <p className="muted">Select one correct answer below.</p>
        <div className="options-list">
          {q?.options.map((opt, i) => (
            <button
              key={i}
              className={`option ${answers[current] === i ? "chosen" : ""}`}
              onClick={() => setAnswer(i)}
            >
              <span className="option-letter">{String.fromCharCode(65 + i)}</span>
              <span>{opt}</span>
              <span className="option-radio">{answers[current] === i && <span></span>}</span>
            </button>
          ))}
        </div>
        <div className="question-actions">
          <button
            className="btn secondary"
            disabled={current === 0}
            onClick={() => setCurrent((c) => c - 1)}
          >
            <ArrowLeft size={16} /> Previous
          </button>
          {current < quiz.questions.length - 1 ? (
            <button className="btn primary" onClick={() => setCurrent((c) => c + 1)}>
              Next question <ArrowRight size={16} />
            </button>
          ) : (
            <button className="btn primary" disabled={busy} onClick={submit}>
              {busy ? "Submitting..." : "Submit quiz"} <Send size={16} />
            </button>
          )}
        </div>
      </div>
    </section>
  );
}
