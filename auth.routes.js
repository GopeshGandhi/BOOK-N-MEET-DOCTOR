import { Router } from "express";
import bcrypt from "bcryptjs";
import User from "../models/User.model.js";
import Doctor from "../models/Doctor.model.js";
import { signToken } from "../utils/jwt.js";
import { authLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

router.post("/register", authLimiter, async (req, res) => {
  try {
    const { name, email, password, role, specialization, location, bio } = req.body;
    const missing = [];
    if (!name) missing.push("name");
    if (!email) missing.push("email");
    if (!password) missing.push("password");
    if (!role) missing.push("role");
    if (missing.length) return res.status(400).json({ message: "Missing fields", missing });
    if (!["patient", "doctor"].includes(role)) return res.status(400).json({ message: "Invalid role" });

    const existing = await User.findOne({ email });
    if (existing) return res.status(409).json({ message: "Email already registered" });

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ name, email, passwordHash, role });

    if (role === "doctor") {
      if (!specialization || !location) return res.status(400).json({ message: "Doctor requires specialization and location", missing: [
        ...(specialization?[]:["specialization"]),
        ...(location?[]:["location"]) ] });
      await Doctor.create({ userId: user._id, specialization, location, bio, approved: false });
    }

    const token = signToken({ userId: user._id, role: user.role, name: user.name, email: user.email });
    return res.status(201).json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

router.post("/login", authLimiter, async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid credentials" });
    const ok = await bcrypt.compare(password, user.passwordHash);
    if (!ok) return res.status(401).json({ message: "Invalid credentials" });
    const token = signToken({ userId: user._id, role: user.role, name: user.name, email: user.email });
    return res.json({ token, user: { id: user._id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;


