const express = require("express");
const Quiz = require("../models/Quiz");
const Attempt = require("../models/Attempt");
const auth = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");
const router = express.Router();

router.get("/", async (req, res) => {
  try {
    const quizzes = await Quiz.find().select("title category institutionType institutionName description questions createdAt").sort({ createdAt: 1 });
    res.json(quizzes.map(q => ({
      _id: q._id,
      title: q.title,
      category: q.category,
      institutionType: q.institutionType || "both",
      institutionName: q.institutionName || "",
      description: q.description,
      totalQuestions: q.questions.length
    })));
  } catch { res.status(500).json({ message: "Could not load quizzes." }); }
});

// Get full quiz details including correct answers for editing (Admin)
router.get("/:id/edit", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    res.json(quiz);
  } catch {
    res.status(400).json({ message: "Invalid quiz ID." });
  }
});

router.get("/:id", async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    res.json({
      _id: quiz._id,
      title: quiz.title,
      category: quiz.category,
      institutionType: quiz.institutionType || "both",
      institutionName: quiz.institutionName || "",
      description: quiz.description,
      questions: quiz.questions.map(q => ({ question: q.question, options: q.options }))
    });
  } catch { res.status(400).json({ message: "Invalid quiz ID." }); }
});

// Update an existing quiz
router.put("/:id", auth, async (req, res) => {
  try {
    const { title, category, institutionType, institutionName, description, questions } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Quiz title is required." });
    }

    const cleanInstType = ["school", "college", "both"].includes(institutionType) ? institutionType : "both";
    const cleanInstName = cleanInstType === "both" ? "" : String(institutionName || "").trim();

    const formattedQuestions = Array.isArray(questions)
      ? questions.map(q => ({
          question: q.question.trim(),
          options: (q.options || []).map(opt => String(opt).trim()),
          correctAnswer: Number(q.correctAnswer) || 0
        }))
      : [];

    const updatedQuiz = await Quiz.findByIdAndUpdate(
      req.params.id,
      {
        title: title.trim(),
        category: (category || "General").trim(),
        institutionType: cleanInstType,
        institutionName: cleanInstName,
        description: (description || "").trim(),
        questions: formattedQuestions
      },
      { new: true, runValidators: true }
    );

    if (!updatedQuiz) return res.status(404).json({ message: "Quiz not found." });

    // Update quizTitle on past attempts if title changed
    await Attempt.updateMany({ quiz: updatedQuiz._id }, { quizTitle: updatedQuiz.title });

    res.json(updatedQuiz);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to update quiz." });
  }
});

// Create a new quiz with questions
router.post("/", auth, async (req, res) => {
  try {
    const { title, category, institutionType, institutionName, description, questions } = req.body;
    if (!title || !title.trim()) {
      return res.status(400).json({ message: "Quiz title is required." });
    }

    const cleanInstType = ["school", "college", "both"].includes(institutionType) ? institutionType : "both";
    const cleanInstName = cleanInstType === "both" ? "" : String(institutionName || "").trim();

    const formattedQuestions = Array.isArray(questions)
      ? questions.map(q => ({
          question: q.question.trim(),
          options: (q.options || []).map(opt => String(opt).trim()),
          correctAnswer: Number(q.correctAnswer) || 0
        }))
      : [];

    const newQuiz = await Quiz.create({
      title: title.trim(),
      category: (category || "General").trim(),
      institutionType: cleanInstType,
      institutionName: cleanInstName,
      description: (description || "").trim(),
      questions: formattedQuestions
    });

    res.status(201).json(newQuiz);
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to create quiz." });
  }
});

// Delete a quiz (accessible by admin or client request)
router.delete("/:id", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findByIdAndDelete(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    await Attempt.deleteMany({ quiz: req.params.id });
    res.json({ message: "Quiz deleted successfully." });
  } catch {
    res.status(500).json({ message: "Failed to delete quiz." });
  }
});

// Submit quiz attempt
router.post("/:id/submit", auth, async (req, res) => {
  try {
    const quiz = await Quiz.findById(req.params.id);
    if (!quiz) return res.status(404).json({ message: "Quiz not found." });
    const answers = req.body.answers;
    if (!Array.isArray(answers) || answers.length !== quiz.questions.length) return res.status(400).json({ message: "Please answer every question before submitting." });
    let score = 0;
    quiz.questions.forEach((q, i) => { if (Number(answers[i]) === q.correctAnswer) score++; });
    const marksPerQuestion = 10;
    const marks = score * marksPerQuestion;
    const totalMarks = quiz.questions.length * marksPerQuestion;
    const attempt = await Attempt.create({
      user: req.user.id,
      quiz: quiz._id,
      quizTitle: quiz.title,
      score,
      marks,
      totalMarks,
      totalQuestions: quiz.questions.length,
      answers
    });
    res.json({
      attemptId: attempt._id,
      quizTitle: quiz.title,
      score,
      marks,
      totalMarks,
      totalQuestions: quiz.questions.length,
      percentage: Math.round(score / quiz.questions.length * 100),
      answers,
      correctAnswers: quiz.questions.map(q => q.correctAnswer),
      questions: quiz.questions.map(q => ({ question: q.question, options: q.options }))
    });
  } catch { res.status(500).json({ message: "Could not submit quiz." }); }
});

module.exports = router;