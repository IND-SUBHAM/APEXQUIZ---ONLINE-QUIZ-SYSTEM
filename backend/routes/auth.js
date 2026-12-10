const express = require("express");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const Quiz = require("../models/Quiz");
const auth = require("../middleware/auth");
const router = express.Router();

const DEFAULT_INSTITUTIONS = {
  school: [
    "Delhi Public School",
    "Kendriya Vidyalaya",
    "St. Xavier's High School",
    "National Public School"
  ],
  college: [
    "IIT Delhi",
    "NIT Trichy",
    "Delhi University",
    "Christ University",
    "Anna University"
  ]
};

function formatUserResponse(user) {
  return {
    id: user._id,
    name: user.name,
    email: user.email,
    role: user.role || "student",
    institutionType: user.institutionType || "",
    institutionName: user.institutionName || "",
    createdAt: user.createdAt,
    updatedAt: user.updatedAt
  };
}

router.get("/institutions", async (req, res) => {
  try {
    const [users, quizzes] = await Promise.all([
      User.find({ institutionName: { $ne: "" } }).select("institutionType institutionName"),
      Quiz.find({ institutionName: { $ne: "" } }).select("institutionType institutionName")
    ]);

    const schoolSet = new Set(DEFAULT_INSTITUTIONS.school);
    const collegeSet = new Set(DEFAULT_INSTITUTIONS.college);

    const addEntry = (type, name) => {
      const clean = (name || "").trim();
      if (!clean) return;
      if (type === "school") schoolSet.add(clean);
      if (type === "college") collegeSet.add(clean);
    };

    users.forEach(u => addEntry(u.institutionType, u.institutionName));
    quizzes.forEach(q => addEntry(q.institutionType, q.institutionName));

    res.json({
      school: Array.from(schoolSet).sort((a, b) => a.localeCompare(b)),
      college: Array.from(collegeSet).sort((a, b) => a.localeCompare(b))
    });
  } catch {
    res.json(DEFAULT_INSTITUTIONS);
  }
});

router.post("/register", async (req, res) => {
  try {
    const { name, email, password, institutionType, institutionName } = req.body;
    if (!name || !email || !password) return res.status(400).json({ message: "Name, email and password are required." });
    if (password.length < 6) return res.status(400).json({ message: "Password must be at least 6 characters." });
    const normalizedEmail = email.trim().toLowerCase();
    if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "An account with this email already exists." });
    const role = normalizedEmail === "admin@apexquiz.com" ? "admin" : "student";

    const cleanType = ["school", "college"].includes(institutionType) ? institutionType : "";
    const cleanInstName = (institutionName || "").trim();

    if (role !== "admin") {
      if (!cleanType) return res.status(400).json({ message: "Please select whether you belong to a School or College." });
      if (!cleanInstName) return res.status(400).json({ message: `Please select or enter your ${cleanType} name.` });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: await bcrypt.hash(password, 10),
      role,
      institutionType: cleanType,
      institutionName: cleanInstName
    });
    const token = jwt.sign({ id: user._id, name: user.name, role: user.role }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.status(201).json({ token, user: formatUserResponse(user) });
  } catch (error) { res.status(500).json({ message: "Could not register user." }); }
});

router.post("/login", async (req, res) => {
  try {
    const { email, password, institutionType, institutionName } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();

    // Auto-create/upsert default admin on login if not yet in database
    if (cleanEmail === "admin@apexquiz.com" && password === "admin123") {
      const cleanAdminType = ["school", "college", "both"].includes(institutionType)
        ? institutionType
        : "";
      const cleanAdminInstName =
        cleanAdminType === "both" ? "" : (institutionName || "").trim();

      let adminUser = await User.findOne({ email: "admin@apexquiz.com" });
      if (!adminUser) {
        adminUser = await User.create({
          name: "Quiz Administrator",
          email: "admin@apexquiz.com",
          password: await bcrypt.hash("admin123", 10),
          role: "admin",
          institutionType: cleanAdminType || "both",
          institutionName: cleanAdminInstName
        });
      } else {
        adminUser.role = "admin";
        if (cleanAdminType) {
          adminUser.institutionType = cleanAdminType;
          adminUser.institutionName = cleanAdminInstName;
        }
        await adminUser.save();
      }
      const token = jwt.sign(
        { id: adminUser._id, name: adminUser.name, role: "admin" },
        process.env.JWT_SECRET,
        { expiresIn: "7d" }
      );
      return res.json({
        token,
        user: formatUserResponse(adminUser)
      });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || !(await bcrypt.compare(password || "", user.password))) return res.status(401).json({ message: "Invalid email or password." });

    if (user.role !== "admin") {
      const cleanType = ["school", "college"].includes(institutionType) ? institutionType : "";
      const cleanInstName = (institutionName || "").trim();
      if (!cleanType) {
        return res.status(400).json({ message: "Please select whether you belong to a School or College." });
      }
      if (!cleanInstName) {
        return res.status(400).json({ message: `Please select or enter your ${cleanType} name.` });
      }
      user.institutionType = cleanType;
      user.institutionName = cleanInstName;
      await user.save();
    }

    const token = jwt.sign({ id: user._id, name: user.name, role: user.role || "student" }, process.env.JWT_SECRET, { expiresIn: "7d" });
    res.json({ token, user: formatUserResponse(user) });
  } catch { res.status(500).json({ message: "Could not log in." }); }
});

router.post("/reset-password", async (req, res) => {
  try {
    const { name, email, newPassword } = req.body;
    const cleanEmail = (email || "").trim().toLowerCase();
    const cleanName = (name || "").trim().toLowerCase();

    if (!cleanEmail || !cleanName || !newPassword) {
      return res.status(400).json({ message: "Full name, email, and new password are required." });
    }
    if (cleanEmail === "admin@apexquiz.com") {
      return res.status(403).json({ message: "Admin password cannot be reset from this screen." });
    }
    if (newPassword.length < 6) {
      return res.status(400).json({ message: "New password must be at least 6 characters." });
    }

    const user = await User.findOne({ email: cleanEmail });
    if (!user || (user.name || "").trim().toLowerCase() !== cleanName) {
      return res.status(404).json({ message: "No matching account found with that name and email." });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();

    res.json({ message: "Password reset successful. You can now sign in with your new password." });
  } catch {
    res.status(500).json({ message: "Could not reset password." });
  }
});

router.get("/me", auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user: formatUserResponse(user) });
  } catch {
    res.status(500).json({ message: "Could not fetch user details." });
  }
});

router.put("/profile", auth, async (req, res) => {
  try {
    const { name, institutionType, institutionName } = req.body;
    if (!name || !name.trim()) {
      return res.status(400).json({ message: "Name cannot be empty." });
    }
    const updateFields = { name: name.trim() };
    if (["school", "college", ""].includes(institutionType)) {
      updateFields.institutionType = institutionType;
    }
    if (typeof institutionName === "string") {
      updateFields.institutionName = institutionName.trim();
    }

    const user = await User.findByIdAndUpdate(
      req.user.id,
      updateFields,
      { new: true }
    ).select("-password");
    if (!user) return res.status(404).json({ message: "User not found." });
    res.json({ user: formatUserResponse(user) });
  } catch {
    res.status(500).json({ message: "Could not update user profile." });
  }
});

module.exports = router;