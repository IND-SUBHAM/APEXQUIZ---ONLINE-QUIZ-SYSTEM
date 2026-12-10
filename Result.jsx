import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Trophy, CheckCircle2, XCircle, ArrowLeft, RotateCcw, Sparkles, Award } from "lucide-react";

export default function Result() {
  const navigate = useNavigate();
  const [result, setResult] = useState(null);

  useEffect(() => {
    try {
      setResult(JSON.parse(sessionStorage.getItem("last_quiz_result") || "null"));
    } catch {}
  }, []);

  if (!result)
    return (
      <section className="page">
        <div className="empty-state">
          <Trophy size={34} />
          <h2>No result to show</h2>
          <p>Complete a quiz to see your score here.</p>
          <button className="btn primary" onClick={() => navigate("/")}>
            Browse quizzes
          </button>
        </div>
      </section>
    );

  const percentage = result.percentage;
  const marksEarned = result.marks ?? result.score * 10;
  const maxMarks = result.totalMarks || result.totalQuestions * 10;

  const message =
    percentage >= 80
      ? "Outstanding work!"
      : percentage >= 60
      ? "Nice job! Keep going."
      : "Good effort. Practice makes progress.";

  return (
    <section className="page result-page">
      <div className="result-hero">
        <div className="trophy-illustration">
          <Trophy size={44} />
          <Sparkles className="result-sparkle" />
        </div>
        <p className="eyebrow">QUIZ COMPLETED</p>
        <h1>{message}</h1>
        <p className="muted">
          You've finished <strong>{result.quizTitle}</strong>. Here's how you did.
        </p>

        <div className="result-score-ring" style={{ "--score": `${percentage}%` }}>
          <div>
            <strong>{percentage}%</strong>
            <small>Accuracy</small>
          </div>
        </div>

        <div className="result-mini-stats">
          <div>
            <CheckCircle2 />
            <strong>{result.score}</strong>
            <span>Correct Qs</span>
          </div>
          <div>
            <Award />
            <strong>{marksEarned}/{maxMarks}</strong>
            <span>Marks Earned</span>
          </div>
          <div>
            <XCircle />
            <strong>{result.totalQuestions - result.score}</strong>
            <span>Wrong Qs</span>
          </div>
          <div>
            <Trophy />
            <strong>{result.totalQuestions}</strong>
            <span>Total Qs</span>
          </div>
        </div>

        <div className="result-actions">
          <button className="btn primary" onClick={() => navigate("/")}>
            Back to dashboard <ArrowLeft size={16} />
          </button>
          <button className="btn secondary" onClick={() => navigate("/history")}>
            <RotateCcw size={16} /> View my history
          </button>
        </div>
      </div>

      <div className="section-heading">
        <div>
          <p className="eyebrow">ANSWER REVIEW</p>
          <h2>Review your answers</h2>
        </div>
      </div>

      <div className="review-list">
        {result.questions.map((q, i) => {
          const correct = result.correctAnswers[i];
          const picked = result.answers?.[i];
          const ok = picked === correct;

          return (
            <article className="panel review-card" key={i}>
              <div className="review-status">
                {ok ? (
                  <CheckCircle2 className="correct-icon" />
                ) : (
                  <XCircle className="wrong-icon" />
                )}
                <span>Question {i + 1}</span>
                <span className={`score-chip ${ok ? "good" : "bad"}`}>
                  {ok ? "Correct (+10 Marks)" : "Incorrect (0 Marks)"}
                </span>
              </div>
              <h3>{q.question}</h3>
              <p className="review-answer">
                Your answer: <strong>{picked >= 0 ? q.options[picked] : "Not answered"}</strong>
              </p>
              {!ok && (
                <p className="correct-answer">
                  Correct answer: <strong>{q.options[correct]}</strong>
                </p>
              )}
            </article>
          );
        })}
      </div>
    </section>
  );
}
