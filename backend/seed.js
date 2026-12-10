require("dotenv").config();
const connectDB = require("./config/db");
const Quiz = require("./models/Quiz");
const User = require("./models/User");
const bcrypt = require("bcryptjs");

const quizzes = [
  {
    title: "JavaScript Basics", category: "Programming", description: "Test your JavaScript fundamentals.",
    questions: [
      { question: "Which keyword declares a block-scoped variable that can be reassigned?", options: ["const", "let", "static", "final"], correctAnswer: 1 },
      { question: "What does DOM stand for?", options: ["Document Object Model", "Data Object Mode", "Digital Ordinance Model", "Document Oriented Machine"], correctAnswer: 0 },
      { question: "Which method converts JSON text into a JavaScript object?", options: ["JSON.stringify()", "JSON.parse()", "JSON.object()", "JSON.convert()"], correctAnswer: 1 },
      { question: "Which symbol is used for strict equality?", options: ["=", "==", "===", "!="], correctAnswer: 2 },
      { question: "Which array method adds an item to the end?", options: ["pop()", "shift()", "push()", "unshift()"], correctAnswer: 2 }
    ]
  },
  {
    title: "Python Fundamentals", category: "Programming", description: "Check your Python knowledge.",
    questions: [
      { question: "Which symbol starts a comment in Python?", options: ["//", "#", "/*", "--"], correctAnswer: 1 },
      { question: "Which type stores key-value pairs?", options: ["list", "tuple", "dictionary", "set"], correctAnswer: 2 },
      { question: "What is len([1, 2, 3])?", options: ["2", "3", "4", "Error"], correctAnswer: 1 },
      { question: "Which keyword defines a function?", options: ["function", "func", "def", "method"], correctAnswer: 2 },
      { question: "Which value represents no value in Python?", options: ["undefined", "null", "None", "void"], correctAnswer: 2 }
    ]
  },
  {
    title: "Web Development", category: "Web", description: "HTML, CSS and web fundamentals.",
    questions: [
      { question: "What does HTML stand for?", options: ["HyperText Markup Language", "HighText Machine Language", "Hyperlink Text Management Language", "Home Tool Markup Language"], correctAnswer: 0 },
      { question: "Which CSS property changes text color?", options: ["font-style", "text-color", "color", "background"], correctAnswer: 2 },
      { question: "Which protocol is commonly used to transfer web pages?", options: ["FTP only", "HTTP", "SMTP", "SSH"], correctAnswer: 1 },
      { question: "Which HTML tag creates a hyperlink?", options: ["<link>", "<a>", "<href>", "<url>"], correctAnswer: 1 },
      { question: "Which language adds interactivity to web pages?", options: ["SQL", "JavaScript", "XML", "Markdown"], correctAnswer: 1 }
    ]
  },
  {
    title: "General Knowledge", category: "General", description: "A short general knowledge quiz.",
    questions: [
      { question: "What is the capital of India?", options: ["Mumbai", "New Delhi", "Kolkata", "Chennai"], correctAnswer: 1 },
      { question: "How many days are there in a leap year?", options: ["364", "365", "366", "367"], correctAnswer: 2 },
      { question: "Which planet is known as the Red Planet?", options: ["Venus", "Jupiter", "Mars", "Mercury"], correctAnswer: 2 },
      { question: "Which is the largest ocean on Earth?", options: ["Atlantic", "Indian", "Arctic", "Pacific"], correctAnswer: 3 },
      { question: "How many sides does a hexagon have?", options: ["5", "6", "7", "8"], correctAnswer: 1 }
    ]
  }
];

async function seed() {
  await connectDB();

  // Ensure default admin exists
  const adminEmail = "admin@apexquiz.com";
  const existingAdmin = await User.findOne({ email: adminEmail });
  if (!existingAdmin) {
    await User.create({
      name: "Quiz Administrator",
      email: adminEmail,
      password: await bcrypt.hash("admin123", 10),
      role: "admin"
    });
    console.log("Admin account created: admin@apexquiz.com / admin123");
  } else {
    existingAdmin.role = "admin";
    await existingAdmin.save();
  }

  for (const item of quizzes) {
    await Quiz.findOneAndUpdate({ title: item.title }, item, { upsert: true, new: true, setDefaultsOnInsert: true });
  }
  console.log("Sample quizzes added successfully.");
  process.exit(0);
}
seed().catch(err => { console.error(err); process.exit(1); });