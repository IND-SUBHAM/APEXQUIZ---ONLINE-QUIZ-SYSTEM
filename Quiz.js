const mongoose = require("mongoose");

const questionSchema = new mongoose.Schema({
  question: { type: String, required: true },
  options: [{ type: String, required: true }],
  correctAnswer: { type: Number, required: true }
}, { _id: false });

const quizSchema = new mongoose.Schema({
  title: { type: String, required: true },
  category: { type: String, default: "General" },
  institutionType: { type: String, enum: ["school", "college", "both"], default: "both" },
  institutionName: { type: String, trim: true, default: "" },
  description: { type: String, default: "" },
  questions: [questionSchema]
}, { timestamps: true });

module.exports = mongoose.model("Quiz", quizSchema);