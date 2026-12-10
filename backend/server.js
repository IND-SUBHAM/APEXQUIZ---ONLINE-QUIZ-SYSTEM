require("dotenv").config();
const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const authRoutes = require("./routes/auth");
const quizRoutes = require("./routes/quizzes");
const attemptRoutes = require("./routes/attempts");

const bcrypt = require("bcryptjs");
const User = require("./models/User");

const app = express();
app.use(cors());
app.use(express.json());

app.get("/", (req, res) => res.json({ message: "Online Quiz System API is running!" }));
app.use("/api/auth", authRoutes);
app.use("/api/quizzes", quizRoutes);
app.use("/api/attempts", attemptRoutes);

// Fallback JSON 404 for API routes
app.use("/api/*", (req, res) => {
  res.status(404).json({ message: `API endpoint not found: ${req.method} ${req.originalUrl}` });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error("Server error:", err);
  res.status(err.status || 500).json({ message: err.message || "Internal server error" });
});

const start = async () => {
  await connectDB();

  // Ensure default admin user is initialized
  try {
    const adminEmail = "admin@apexquiz.com";
    const existing = await User.findOne({ email: adminEmail });
    if (!existing) {
      await User.create({
        name: "Quiz Administrator",
        email: adminEmail,
        password: await bcrypt.hash("admin123", 10),
        role: "admin"
      });
      console.log("Default admin account initialized: admin@apexquiz.com");
    } else {
      existing.role = "admin";
      existing.password = await bcrypt.hash("admin123", 10);
      await existing.save();
    }
  } catch (e) {
    console.error("Could not sync admin user:", e.message);
  }

  const port = process.env.PORT || 5000;
  app.listen(port, () => console.log(`Server running on http://localhost:${port}`));
};
start();