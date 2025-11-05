import dotenv from "dotenv";
import mongoose from "mongoose";
import Doctor from "../models/Doctor.model.js";
import User from "../models/User.model.js";

dotenv.config();

async function listDoctorIds() {
  try {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      console.error("MONGO_URI not set in environment");
      process.exit(1);
    }

    await mongoose.connect(mongoUri);
    console.log("Connected to MongoDB\n");

    const doctors = await Doctor.find().populate({ path: "userId", select: "name email" });
    
    if (doctors.length === 0) {
      console.log("No doctors found in database.");
    } else {
      console.log(`Found ${doctors.length} doctor(s):\n`);
      console.log("=".repeat(80));
      doctors.forEach((doc, index) => {
        console.log(`\n${index + 1}. ${doc.userId?.name || "Unknown"}`);
        console.log(`   Doctor ID: ${doc._id}`);
        console.log(`   User ID: ${doc.userId?._id}`);
        console.log(`   Email: ${doc.userId?.email || "N/A"}`);
        console.log(`   Specialization: ${doc.specialization}`);
        console.log(`   Location: ${doc.location}`);
        console.log(`   Approved: ${doc.approved ? "Yes" : "No"}`);
      });
      console.log("\n" + "=".repeat(80));
      console.log("\n📋 Quick Reference:");
      console.log("   - Use Doctor ID (_id) for booking appointments");
      console.log("   - Use User ID (userId) to link to user account");
      console.log(`   - API endpoint: GET /api/doctors/{doctorId}`);
    }

    await mongoose.disconnect();
    console.log("\nDisconnected from MongoDB");
    process.exit(0);
  } catch (err) {
    console.error("Error listing doctors:", err);
    process.exit(1);
  }
}

listDoctorIds();

