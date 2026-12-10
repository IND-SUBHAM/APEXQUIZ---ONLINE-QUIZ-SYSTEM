const mongoose = require("mongoose");

const attemptSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  quiz: { type: mongoose.Schema.Types.ObjectId, ref: "Quiz", required: true },
  quizTitle: { type: String, required: true },
  score: { type: Number, required: true }, // correct answers or raw score
  marks: { type: Number, default: 0 }, // weighted marks (e.g. 50/100 or 10 marks per question)
  totalMarks: { type: Number, default: 0 }, // total maximum marks
  totalQuestions: { type: Number, required: true },
  answers: [{ type: Number }], // student's chosen option index
  notes: { type: String, default: "" }
}, { timestamps: true });

module.exports = mongoose.model("Attempt", attemptSchema);