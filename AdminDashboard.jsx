import React, { useEffect, useState } from "react";
import {
  PlusCircle,
  Trash2,
  Users,
  Award,
  BookOpen,
  CheckCircle2,
  AlertCircle,
  Eye,
  X,
  Check,
  XCircle,
  Pencil,
  Save,
  School,
  GraduationCap,
  Building2
} from "lucide-react";
import { getUser, request } from "../api";
import { useDialog } from "../context/DialogContext";

export default function AdminDashboard() {
  const { showConfirm, showAlert } = useDialog();
  const adminUser = getUser();
  const activeAdminInstType = ["school", "college", "both"].includes(adminUser?.institutionType)
    ? adminUser.institutionType
    : "both";
  const activeAdminInstName =
    activeAdminInstType !== "both" ? (adminUser?.institutionName || "") : "";

  const [quizzes, setQuizzes] = useState([]);
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("scores"); // Default to scores

  // Selected attempt for reviewing mistakes / wrong answers
  const [reviewAttempt, setReviewAttempt] = useState(null);

  // Edit Quiz Modal state
  const [editModalQuiz, setEditModalQuiz] = useState(null);
  const [savingEdit, setSavingEdit] = useState(false);
  const [editError, setEditError] = useState("");

  // Create Quiz form state (completely independent)
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General");
  const [description, setDescription] = useState("");
  const [questions, setQuestions] = useState([
    {
      question: "",
      options: ["", "", "", ""],
      correctAnswer: 0
    }
  ]);

  const [saving, setSaving] = useState(false);
  const [formMsg, setFormMsg] = useState("");

  const fetchData = async () => {
    setLoading(true);
    setError("");
    try {
      const [qList, aList] = await Promise.all([
        request("/quizzes"),
        request("/attempts/all")
      ]);
      setQuizzes(qList);
      setAttempts(aList);
    } catch (err) {
      setError(err.message || "Failed to load admin data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  // Question builder helpers for CREATE form
  const addQuestion = () => {
    setQuestions([
      ...questions,
      { question: "", options: ["", "", "", ""], correctAnswer: 0 }
    ]);
  };

  const removeQuestion = (index) => {
    if (questions.length <= 1) return;
    setQuestions(questions.filter((_, i) => i !== index));
  };

  const updateQuestionText = (index, val) => {
    const updated = [...questions];
    updated[index].question = val;
    setQuestions(updated);
  };

  const updateOptionText = (qIndex, optIndex, val) => {
    const updated = [...questions];
    updated[qIndex].options[optIndex] = val;
    setQuestions(updated);
  };

  const updateCorrectAnswer = (qIndex, correctIndex) => {
    const updated = [...questions];
    updated[qIndex].correctAnswer = Number(correctIndex);
    setQuestions(updated);
  };

  const handleCreateQuiz = async (e) => {
    e.preventDefault();
    setFormMsg("");
    setError("");

    if (!title.trim()) {
      setError("Please provide a quiz title.");
      return;
    }

    for (let i = 0; i < questions.length; i++) {
      if (!questions[i].question.trim()) {
        setError(`Question #${i + 1} text is required.`);
        return;
      }
      if (questions[i].options.some((opt) => !opt.trim())) {
        setError(`All 4 options for Question #${i + 1} must be filled.`);
        return;
      }
    }

    setSaving(true);
    try {
      await request("/quizzes", {
        method: "POST",
        body: JSON.stringify({
          title,
          category,
          institutionType: activeAdminInstType,
          institutionName: activeAdminInstName,
          description,
          questions: questions.filter((q) => q.question.trim().length > 0)
        })
      });

      setFormMsg("Quiz created successfully!");
      setTitle("");
      setCategory("General");
      setDescription("");
      setQuestions([{ question: "", options: ["", "", "", ""], correctAnswer: 0 }]);
      fetchData();
      setActiveTab("quizzes");
    } catch (err) {
      setError(err.message || "Failed to create quiz.");
    } finally {
      setSaving(false);
    }
  };

  // ================= EDIT MODAL HELPERS =================
  const openEditModal = async (quizId) => {
    setEditError("");
    try {
      const q = await request(`/quizzes/${quizId}/edit`);
      setEditModalQuiz({
        _id: q._id,
        title: q.title || "",
        category: q.category || "General",
        institutionType: q.institutionType || "both",
        institutionName: q.institutionName || "",
        description: q.description || "",
        questions:
          q.questions && q.questions.length > 0
            ? q.questions.map((item) => ({
                question: item.question || "",
                options:
                  item.options && item.options.length === 4
                    ? [...item.options]
                    : [
                        item.options?.[0] || "",
                        item.options?.[1] || "",
                        item.options?.[2] || "",
                        item.options?.[3] || ""
                      ],
                correctAnswer: Number(item.correctAnswer) || 0
              }))
            : [{ question: "", options: ["", "", "", ""], correctAnswer: 0 }]
      });
    } catch (err) {
      await showAlert({
        title: "Could Not Load Quiz",
        message: err.message || "Failed to load quiz details for editing."
      });
    }
  };

  const closeEditModal = () => {
    setEditModalQuiz(null);
    setEditError("");
  };

  const updateEditField = (field, val) => {
    setEditModalQuiz((prev) => ({ ...prev, [field]: val }));
  };

  const addEditQuestion = () => {
    setEditModalQuiz((prev) => ({
      ...prev,
      questions: [
        ...prev.questions,
        { question: "", options: ["", "", "", ""], correctAnswer: 0 }
      ]
    }));
  };

  const removeEditQuestion = (index) => {
    if (editModalQuiz.questions.length <= 1) return;
    setEditModalQuiz((prev) => ({
      ...prev,
      questions: prev.questions.filter((_, i) => i !== index)
    }));
  };

  const updateEditQuestionText = (index, val) => {
    setEditModalQuiz((prev) => {
      const updated = [...prev.questions];
      updated[index].question = val;
      return { ...prev, questions: updated };
    });
  };

  const updateEditOptionText = (qIndex, optIndex, val) => {
    setEditModalQuiz((prev) => {
      const updated = [...prev.questions];
      updated[qIndex].options[optIndex] = val;
      return { ...prev, questions: updated };
    });
  };

  const updateEditCorrectAnswer = (qIndex, correctIndex) => {
    setEditModalQuiz((prev) => {
      const updated = [...prev.questions];
      updated[qIndex].correctAnswer = Number(correctIndex);
      return { ...prev, questions: updated };
    });
  };

  const handleSaveEditedQuiz = async (e) => {
    e.preventDefault();
    setEditError("");

    if (!editModalQuiz.title.trim()) {
      setEditError("Quiz title is required.");
      return;
    }

    for (let i = 0; i < editModalQuiz.questions.length; i++) {
      if (!editModalQuiz.questions[i].question.trim()) {
        setEditError(`Question #${i + 1} text is required.`);
        return;
      }
      if (editModalQuiz.questions[i].options.some((opt) => !opt.trim())) {
        setEditError(`All 4 options for Question #${i + 1} must be filled.`);
        return;
      }
    }

    setSavingEdit(true);
    try {
      await request(`/quizzes/${editModalQuiz._id}`, {
        method: "PUT",
        body: JSON.stringify({
          title: editModalQuiz.title,
          category: editModalQuiz.category,
          institutionType: editModalQuiz.institutionType || "both",
          institutionName: editModalQuiz.institutionName || "",
          description: editModalQuiz.description,
          questions: editModalQuiz.questions.filter((q) => q.question.trim().length > 0)
        })
      });
      setFormMsg(`Quiz "${editModalQuiz.title}" updated successfully!`);
      closeEditModal();
      fetchData();
    } catch (err) {
      setEditError(err.message || "Failed to update quiz.");
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteQuiz = async (quizId, quizTitle) => {
    const confirmed = await showConfirm({
      title: `Delete quiz "${quizTitle}"?`,
      message: "All student attempts will also be removed."
    });
    if (!confirmed) return;

    try {
      await request(`/quizzes/${quizId}`, { method: "DELETE" });
      if (editModalQuiz?._id === quizId) {
        closeEditModal();
      }
      fetchData();
    } catch (err) {
      await showAlert({
        title: "Delete Failed",
        message: err.message || "Failed to delete quiz."
      });
    }
  };

  const handleDeleteAttempt = async (attemptId, studentName, quizTitle) => {
    const confirmed = await showConfirm({
      title: `Delete attempt record?`,
      message: `Are you sure you want to delete the attempt for "${studentName || 'Student'}" on "${quizTitle}"?`
    });
    if (!confirmed) return;

    try {
      await request(`/attempts/${attemptId}`, { method: "DELETE" });
      if (reviewAttempt?._id === attemptId) {
        setReviewAttempt(null);
      }
      fetchData();
    } catch (err) {
      await showAlert({
        title: "Delete Failed",
        message: err.message || "Failed to delete attempt."
      });
    }
  };

  return (
    <section className="page admin-page">
      <div className="page-heading">
        <div>
          <p className="eyebrow">ADMINISTRATOR CONTROL</p>
          <h1>Admin Portal</h1>
          <p className="muted">Manage quizzes, inspect student mistakes, and evaluate scores & marks.</p>
        </div>
      </div>

      {/* Top Stats */}
      <div className="admin-stats-row">
        <div className="panel admin-stat-card">
          <BookOpen className="stat-icon blue" size={24} />
          <div>
            <span>Total Quizzes</span>
            <strong>{quizzes.length}</strong>
          </div>
        </div>
        <div className="panel admin-stat-card">
          <Award className="stat-icon orange" size={24} />
          <div>
            <span>Total Attempts</span>
            <strong>{attempts.length}</strong>
          </div>
        </div>
        <div className="panel admin-stat-card">
          <Users className="stat-icon green" size={24} />
          <div>
            <span>Active Students</span>
            <strong>{new Set(attempts.map((a) => a.user?._id || a.user)).size}</strong>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="admin-tabs">
        <button
          className={`tab-btn ${activeTab === "scores" ? "active" : ""}`}
          onClick={() => setActiveTab("scores")}
        >
          <Award size={16} /> Student Scores & Marks ({attempts.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "quizzes" ? "active" : ""}`}
          onClick={() => setActiveTab("quizzes")}
        >
          <BookOpen size={16} /> All Quizzes ({quizzes.length})
        </button>
        <button
          className={`tab-btn ${activeTab === "create" ? "active" : ""}`}
          onClick={() => setActiveTab("create")}
        >
          <PlusCircle size={16} /> Add New Quiz
        </button>
      </div>

      {error && <div className="error-box"><AlertCircle size={18} /> {error}</div>}
      {formMsg && <div className="profile-toast success"><CheckCircle2 size={18} /> {formMsg}</div>}

      {/* TAB 1: Student Scores & Marks */}
      {activeTab === "scores" && (
        <div className="panel admin-panel">
          <div className="panel-header">
            <div>
              <h2>Student Quiz Scores & Marks</h2>
              <p className="muted">
                <strong>Score</strong> represents correct answers (e.g. 4/5), while <strong>Marks</strong> represents weighted points (e.g. 40/50).
              </p>
            </div>
          </div>

          {attempts.length === 0 ? (
            <div className="empty-state">
              <Award size={34} />
              <h3>No student attempts yet</h3>
              <p>When students take quizzes, submissions and their question answers appear here.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Student Name & Email</th>
                    <th>School / College</th>
                    <th>Quiz Title</th>
                    <th>Score (Correct)</th>
                    <th>Marks (Total)</th>
                    <th>Percentage</th>
                    <th>Review Mistakes</th>
                    <th>Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {attempts.map((att) => {
                    const pct = att.totalMarks
                      ? Math.round((att.marks / att.totalMarks) * 100)
                      : Math.round((att.score / (att.totalQuestions || 1)) * 100);

                    return (
                      <tr key={att._id}>
                        <td>
                          <strong>{att.user?.name || "Student"}</strong>
                          <div className="muted small">{att.user?.email || "—"}</div>
                        </td>
                        <td>
                          {att.user?.institutionType ? (
                            <div className="inst-cell">
                              <span className={`badge-pill inst-${att.user.institutionType}`}>
                                {att.user.institutionType === "school" ? "School" : "College"}
                              </span>
                              <div className="muted small">{att.user?.institutionName || "—"}</div>
                            </div>
                          ) : (
                            <span className="muted small">—</span>
                          )}
                        </td>
                        <td>
                          <strong>{att.quizTitle}</strong>
                          <span className="badge-pill mcq">MCQ</span>
                        </td>
                        <td>
                          <span className="score-val">{att.score} / {att.totalQuestions}</span>
                          <span className="muted small block">correct questions</span>
                        </td>
                        <td>
                          <strong className="marks-val">
                            {att.marks ?? (att.score * 10)} / {att.totalMarks ?? (att.totalQuestions * 10)}
                          </strong>
                          <span className="muted small block">marks earned</span>
                        </td>
                        <td>
                          <span className={`score-chip ${pct >= 75 ? "good" : pct >= 50 ? "average" : "low"}`}>
                            {pct}%
                          </span>
                        </td>
                        <td>
                          <button
                            className="btn outline sm-action-btn"
                            onClick={() => setReviewAttempt(att)}
                            title="Inspect student submission and mistakes"
                          >
                            <Eye size={14} /> View Mistakes
                          </button>
                        </td>
                        <td className="muted small">
                          {new Date(att.createdAt).toLocaleDateString()}
                        </td>
                        <td>
                          <button
                            className="action-btn delete sm-action-btn"
                            onClick={() => handleDeleteAttempt(att._id, att.user?.name, att.quizTitle)}
                            title="Delete this attempt record"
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
          )}
        </div>
      )}

      {/* TAB 2: Quizzes List */}
      {activeTab === "quizzes" && (
        <div className="panel admin-panel">
          <div className="panel-header">
            <h2>Active Quizzes</h2>
            <button className="btn primary" onClick={() => setActiveTab("create")}>
              <PlusCircle size={16} /> Add Quiz
            </button>
          </div>

          {quizzes.length === 0 ? (
            <div className="empty-state">
              <BookOpen size={34} />
              <h3>No quizzes yet</h3>
              <p>Add your first quiz using the button above.</p>
            </div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Title</th>
                    <th>Category</th>
                    <th>School / College</th>
                    <th>Questions</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {quizzes.map((q) => (
                    <tr key={q._id}>
                      <td>
                        <strong>{q.title}</strong>
                        <span className="badge-pill mcq">Interactive MCQ</span>
                      </td>
                      <td>{q.category}</td>
                      <td>
                        <div className="inst-cell">
                          <span className={`badge-pill inst-${q.institutionType || "both"}`}>
                            {q.institutionType === "school"
                              ? "School"
                              : q.institutionType === "college"
                                ? "College"
                                : "School & College"}
                          </span>
                          {q.institutionName && (
                            <div className="muted small">{q.institutionName}</div>
                          )}
                        </div>
                      </td>
                      <td>{q.totalQuestions} Questions</td>
                      <td>
                        <div className="table-actions-cell">
                          <button
                            className="action-btn edit"
                            onClick={() => openEditModal(q._id)}
                            title="Edit this quiz"
                          >
                            <Pencil size={14} /> Edit
                          </button>
                          <button
                            className="action-btn delete"
                            onClick={() => handleDeleteQuiz(q._id, q.title)}
                            title="Delete Quiz"
                          >
                            <Trash2 size={14} /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* TAB 3: Create Quiz (ALWAYS "Add New Quiz") */}
      {activeTab === "create" && (
        <div className="panel admin-panel">
          <div className="panel-header">
            <div>
              <h2>Create New Quiz</h2>
              <p className="muted">Add a multiple choice interactive quiz with questions, options, and designated correct answers.</p>
            </div>
            <span className={`badge-pill inst-${activeAdminInstType}`}>
              {activeAdminInstType === "school" ? (
                <School size={14} style={{ marginRight: 6 }} />
              ) : activeAdminInstType === "college" ? (
                <GraduationCap size={14} style={{ marginRight: 6 }} />
              ) : (
                <Building2 size={14} style={{ marginRight: 6 }} />
              )}
              {activeAdminInstType === "school"
                ? `School${activeAdminInstName ? `: ${activeAdminInstName}` : " (All)"}`
                : activeAdminInstType === "college"
                  ? `College${activeAdminInstName ? `: ${activeAdminInstName}` : " (All)"}`
                  : "Both (School & College)"}
            </span>
          </div>

          <form onSubmit={handleCreateQuiz} className="admin-form">
            <div className="form-grid">
              <label className="field">
                <span>Quiz Title *</span>
                <input
                  required
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="e.g. Science Midterm Exam / React Mastery"
                />
              </label>

              <label className="field">
                <span>Category</span>
                <input
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  placeholder="e.g. General, Programming, Science"
                />
              </label>
            </div>

            <label className="field">
              <span>Short Description</span>
              <textarea
                rows={2}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Brief summary or instructions for students..."
              />
            </label>

            <div className="mcq-builder-wrap">
              <div className="mcq-header">
                <div>
                  <h3>Questions ({questions.length})</h3>
                  <p className="muted small">Select the radio button next to the option that is the correct answer.</p>
                </div>
                <button type="button" className="btn secondary" onClick={addQuestion}>
                  <PlusCircle size={15} /> Add Question
                </button>
              </div>

              {questions.map((q, qIndex) => (
                <div key={qIndex} className="question-card-builder">
                  <div className="q-card-top">
                    <strong>Question #{qIndex + 1}</strong>
                    {questions.length > 1 && (
                      <button
                        type="button"
                        className="delete-q-btn"
                        onClick={() => removeQuestion(qIndex)}
                      >
                        <Trash2 size={14} /> Remove
                      </button>
                    )}
                  </div>

                  <input
                    required
                    value={q.question}
                    onChange={(e) => updateQuestionText(qIndex, e.target.value)}
                    placeholder={`Enter question text #${qIndex + 1}`}
                    className="q-input"
                  />

                  <div className="options-grid">
                    {q.options.map((opt, optIndex) => (
                      <div key={optIndex} className="option-row">
                        <input
                          type="radio"
                          name={`correct_${qIndex}`}
                          checked={q.correctAnswer === optIndex}
                          onChange={() => updateCorrectAnswer(qIndex, optIndex)}
                          title="Mark as correct answer"
                        />
                        <input
                          required
                          value={opt}
                          onChange={(e) => updateOptionText(qIndex, optIndex, e.target.value)}
                          placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                          className="opt-input"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="form-actions">
              <button className="btn primary" disabled={saving}>
                <PlusCircle size={18} />
                <span>{saving ? "Publishing Quiz..." : "Publish Quiz"}</span>
              </button>
            </div>
          </form>
        </div>
      )}

      {/* ================= MODAL 1: EDIT QUIZ MODAL ================= */}
      {editModalQuiz && (
        <div className="modal-backdrop" onClick={closeEditModal}>
          <div className="modal-box panel edit-quiz-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <div>
                <p className="eyebrow">EDIT QUIZ</p>
                <h2>{editModalQuiz.title || "Untitled Quiz"}</h2>
                <p className="muted">Modify questions, options, and correct answers.</p>
              </div>
              <button className="modal-close-btn" onClick={closeEditModal} title="Close editor">
                <X size={18} />
              </button>
            </div>

            {editError && (
              <div className="error-box" style={{ marginTop: "12px" }}>
                <AlertCircle size={16} /> {editError}
              </div>
            )}

            <form onSubmit={handleSaveEditedQuiz} className="admin-form edit-quiz-modal-body">
              <div className="form-grid">
                <label className="field">
                  <span>Quiz Title *</span>
                  <input
                    required
                    value={editModalQuiz.title}
                    onChange={(e) => updateEditField("title", e.target.value)}
                    placeholder="e.g. Science Midterm Exam / React Mastery"
                  />
                </label>

                <label className="field">
                  <span>Category</span>
                  <input
                    value={editModalQuiz.category}
                    onChange={(e) => updateEditField("category", e.target.value)}
                    placeholder="e.g. General, Programming, Science"
                  />
                </label>
              </div>

              <label className="field">
                <span>Short Description</span>
                <textarea
                  rows={2}
                  value={editModalQuiz.description}
                  onChange={(e) => updateEditField("description", e.target.value)}
                  placeholder="Brief summary or instructions for students..."
                />
              </label>

              <div className="mcq-builder-wrap">
                <div className="mcq-header">
                  <div>
                    <h3>Questions ({editModalQuiz.questions?.length || 0})</h3>
                    <p className="muted small">Select the radio button next to the correct answer.</p>
                  </div>
                  <button type="button" className="btn secondary" onClick={addEditQuestion}>
                    <PlusCircle size={15} /> Add Question
                  </button>
                </div>

                {editModalQuiz.questions?.map((q, qIndex) => (
                  <div key={qIndex} className="question-card-builder">
                    <div className="q-card-top">
                      <strong>Question #{qIndex + 1}</strong>
                      {editModalQuiz.questions.length > 1 && (
                        <button
                          type="button"
                          className="delete-q-btn"
                          onClick={() => removeEditQuestion(qIndex)}
                        >
                          <Trash2 size={14} /> Remove
                        </button>
                      )}
                    </div>

                    <input
                      required
                      value={q.question}
                      onChange={(e) => updateEditQuestionText(qIndex, e.target.value)}
                      placeholder={`Enter question text #${qIndex + 1}`}
                      className="q-input"
                    />

                    <div className="options-grid">
                      {q.options.map((opt, optIndex) => (
                        <div key={optIndex} className="option-row">
                          <input
                            type="radio"
                            name={`edit_correct_${qIndex}`}
                            checked={q.correctAnswer === optIndex}
                            onChange={() => updateEditCorrectAnswer(qIndex, optIndex)}
                            title="Mark as correct answer"
                          />
                          <input
                            required
                            value={opt}
                            onChange={(e) => updateEditOptionText(qIndex, optIndex, e.target.value)}
                            placeholder={`Option ${String.fromCharCode(65 + optIndex)}`}
                            className="opt-input"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              <div className="modal-actions" style={{ marginTop: "16px", paddingTop: "12px", borderTop: "1px solid rgba(255,255,255,0.08)" }}>
                <button type="button" className="btn secondary" onClick={closeEditModal}>
                  Cancel
                </button>
                <button className="btn primary" disabled={savingEdit}>
                  <Save size={16} />
                  <span>{savingEdit ? "Saving Changes..." : "Save Changes"}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ================= MODAL 2: VIEW WRONG ANSWERS & MISTAKES ================= */}
      {reviewAttempt && (
        <div className="modal-backdrop" onClick={() => setReviewAttempt(null)}>
          <div className="modal-box panel review-mistakes-modal" onClick={(e) => e.stopPropagation()}>
            <div className="modal-topbar">
              <div>
                <p className="eyebrow">ATTEMPT BREAKDOWN & MISTAKES</p>
                <h2>{reviewAttempt.quizTitle}</h2>
                <p className="muted">
                  Student: <strong>{reviewAttempt.user?.name}</strong> ({reviewAttempt.user?.email})
                  {reviewAttempt.user?.institutionType && (
                    <>
                      {" · "}
                      <strong>
                        {reviewAttempt.user.institutionType === "school" ? "School" : "College"}
                        {reviewAttempt.user.institutionName ? `: ${reviewAttempt.user.institutionName}` : ""}
                      </strong>
                    </>
                  )}
                </p>
              </div>
              <button className="modal-close-btn" onClick={() => setReviewAttempt(null)}>
                <X size={18} />
              </button>
            </div>

            <div className="review-summary-banner">
              <div className="summary-pill">
                <span>Score:</span>
                <strong>{reviewAttempt.score} / {reviewAttempt.totalQuestions} correct</strong>
              </div>
              <div className="summary-pill">
                <span>Marks:</span>
                <strong>{reviewAttempt.marks ?? (reviewAttempt.score * 10)} / {reviewAttempt.totalMarks ?? (reviewAttempt.totalQuestions * 10)}</strong>
              </div>
              <div className="summary-pill">
                <span>Accuracy:</span>
                <strong>{Math.round((reviewAttempt.score / (reviewAttempt.totalQuestions || 1)) * 100)}%</strong>
              </div>
            </div>

            <div className="review-questions-list">
              {reviewAttempt.quiz?.questions && reviewAttempt.quiz.questions.length > 0 ? (
                reviewAttempt.quiz.questions.map((q, idx) => {
                  const studentAnsIndex = reviewAttempt.answers ? reviewAttempt.answers[idx] : -1;
                  const isCorrect = studentAnsIndex === q.correctAnswer;
                  const isSkipped = studentAnsIndex === -1;

                  return (
                    <div
                      key={idx}
                      className={`review-question-card ${isCorrect ? "correct" : "incorrect"}`}
                    >
                      <div className="rq-header">
                        <span className="rq-num">Question {idx + 1}</span>
                        {isCorrect ? (
                          <span className="badge-status correct">
                            <Check size={14} /> Correct (+10 Marks)
                          </span>
                        ) : isSkipped ? (
                          <span className="badge-status skipped">
                            Skipped / Unanswered
                          </span>
                        ) : (
                          <span className="badge-status incorrect">
                            <XCircle size={14} /> Wrong Answer
                          </span>
                        )}
                      </div>

                      <h4 className="rq-title">{q.question}</h4>

                      <div className="rq-options">
                        {q.options.map((opt, optIdx) => {
                          const isStudentPick = studentAnsIndex === optIdx;
                          const isTheCorrectPick = q.correctAnswer === optIdx;

                          let stateClass = "";
                          if (isTheCorrectPick) stateClass = "opt-correct";
                          if (isStudentPick && !isTheCorrectPick) stateClass = "opt-wrong";

                          return (
                            <div key={optIdx} className={`rq-option-item ${stateClass}`}>
                              <span className="opt-prefix">
                                {String.fromCharCode(65 + optIdx)}
                              </span>
                              <span className="opt-text">{opt}</span>
                              {isStudentPick && (
                                <span className="opt-tag student">Student Choice</span>
                              )}
                              {isTheCorrectPick && (
                                <span className="opt-tag answer">Correct Answer</span>
                              )}
                            </div>
                          );
                        })}
                      </div>
                    </div>
                  );
                })
              ) : (
                <div className="empty-state">
                  <p>Questions schema not available for this legacy attempt.</p>
                </div>
              )}
            </div>

            <div className="modal-actions modal-actions-split">
              <button
                type="button"
                className="action-btn delete"
                onClick={() => handleDeleteAttempt(reviewAttempt._id, reviewAttempt.user?.name, reviewAttempt.quizTitle)}
                title="Delete this attempt"
              >
                <Trash2 size={15} /> Delete Attempt
              </button>
              <button className="btn primary" onClick={() => setReviewAttempt(null)}>
                Done Reviewing
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
