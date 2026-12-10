const path = require("path");
require("dotenv").config({ path: path.join(__dirname, ".env") });
const connectDB = require("./config/db");
const bcrypt = require("bcryptjs");
const User = require("./models/User");

async function createAdmin() {
  await connectDB();
  const adminEmail = "admin@apexquiz.com";
  const adminPass = "admin123";
  const existing = await User.findOne({ email: adminEmail });
  if (existing) {
    existing.role = "admin";
    existing.password = await bcrypt.hash(adminPass, 10);
    await existing.save();
    console.log(`Admin account updated: ${adminEmail} (password: ${adminPass})`);
  } else {
    await User.create({
      name: "Quiz Administrator",
      email: adminEmail,
      password: await bcrypt.hash(adminPass, 10),
      role: "admin"
    });
    console.log(`Admin account created: ${adminEmail} (password: ${adminPass})`);
  }
  process.exit(0);
}

createAdmin().catch(err => {
  console.error(err);
  process.exit(1);
});
