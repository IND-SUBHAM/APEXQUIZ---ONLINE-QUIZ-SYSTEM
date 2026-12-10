const express = require("express");
const Attempt = require("../models/Attempt");
const auth = require("../middleware/auth");
const requireAdmin = require("../middleware/admin");
const router = express.Router();

router.get("/mine", auth, async (req, res) => {
  try {
    const attempts = await Attempt.find({ user: req.user.id }).sort({ createdAt: -1 }).limit(100);
    res.json(attempts);
  } catch { res.status(500).json({ message: "Could not load attempt history." }); }
});

// View all student scores and attempts (with quiz question details for wrong answers breakdown)
router.get("/all", auth, async (req, res) => {
  try {
    const attempts = await Attempt.find()
      .populate("user", "name email role institutionType institutionName")
      .populate("quiz", "title category institutionType institutionName questions")
      .sort({ createdAt: -1 })
      .limit(200);
    res.json(attempts);
  } catch {
    res.status(500).json({ message: "Could not load all attempts." });
  }
});

// Delete an attempt (Admin can delete any attempt, student can delete their own)
router.delete("/:id", auth, async (req, res) => {
  try {
    const attempt = await Attempt.findById(req.params.id);
    if (!attempt) return res.status(404).json({ message: "Attempt not found." });

    const isAdmin = req.user.role === "admin";
    const attemptUserId = attempt.user ? attempt.user.toString() : "";
    if (!isAdmin && attemptUserId !== req.user.id) {
      return res.status(403).json({ message: "Not authorized to delete this attempt." });
    }

    await Attempt.findByIdAndDelete(req.params.id);
    res.json({ message: "Attempt deleted successfully." });
  } catch (err) {
    res.status(500).json({ message: err.message || "Failed to delete attempt." });
  }
});

module.exports = router;