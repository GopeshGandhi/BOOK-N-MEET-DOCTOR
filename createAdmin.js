import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../models/User.model.js";

dotenv.config();

async function createAdmin() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error("MONGO_URI not set in environment");
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB\n");

    // Get admin details from command line or use defaults
    const args = process.argv.slice(2);
    const name = args[0] || "Admin User";
    const email = args[1] || "admin@medconnect.com";
    const password = args[2] || "admin123";

    // Check if admin already exists
    const existing = await User.findOne({ email });
    if (existing) {
      if (existing.role === "admin") {
        console.log(`✅ Admin already exists: ${email}`);
        console.log(`   Password: ${password}`);
      } else {
        console.log(`⚠️  User ${email} exists but is not an admin. Updating to admin...`);
        existing.role = "admin";
        existing.passwordHash = await bcrypt.hash(password, 10);
        await existing.save();
        console.log(`✅ Updated user to admin: ${email}`);
        console.log(`   Password: ${password}`);
      }
    } else {
      // Create new admin
      const passwordHash = await bcrypt.hash(password, 10);
      const admin = await User.create({
        name,
        email,
        passwordHash,
        role: "admin"
      });
      console.log(`✅ Admin created successfully!`);
      console.log(`   Name: ${name}`);
      console.log(`   Email: ${email}`);
      console.log(`   Password: ${password}`);
    }

    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("Error creating admin:", err);
    process.exit(1);
  }
}

createAdmin();

