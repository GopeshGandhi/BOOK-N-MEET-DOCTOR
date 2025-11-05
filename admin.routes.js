import { Router } from "express";
import bcrypt from "bcryptjs";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import User from "../models/User.model.js";
import Doctor from "../models/Doctor.model.js";
import Appointment from "../models/Appointment.model.js";

const router = Router();

// Admin: get all users (basic fields)
router.get("/users", requireAuth, requireRole("admin"), async (req, res) => {
  const users = await User.find({}, { passwordHash: 0 }).sort({ createdAt: -1 });
  return res.json(users);
});

// Admin: get all appointments
router.get("/appointments", requireAuth, requireRole("admin"), async (req, res) => {
  const items = await Appointment.find()
    .sort({ createdAt: -1 })
    .populate({ path: "patientId", select: "name email" })
    .populate({ path: "doctorId", populate: { path: "userId", select: "name email" } });
  return res.json(items);
});

// Admin: list doctors
router.get("/doctors", requireAuth, requireRole("admin"), async (req, res) => {
  const docs = await Doctor.find().populate({ path: "userId", select: "name email" });
  return res.json(docs);
});

// Admin: create/add a new doctor
router.post("/doctors", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const { name, email, password, specialization, location, bio, approved = true } = req.body;
    
    // Validation
    if (!name || !email || !specialization || !location) {
      return res.status(400).json({ message: "Missing required fields: name, email, specialization, location" });
    }
    
    // Check if email already exists
    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(409).json({ message: "Email already registered" });
    }
    
    // Generate password if not provided (default: "doctor123" - admin should change this)
    const finalPassword = password || "doctor123";
    const passwordHash = await bcrypt.hash(finalPassword, 10);
    
    // Create user with doctor role
    const user = await User.create({
      name,
      email,
      passwordHash,
      role: "doctor"
    });
    
    // Create doctor profile
    const doctor = await Doctor.create({
      userId: user._id,
      specialization,
      location,
      bio: bio || "",
      approved: !!approved
    });
    
    // Populate and return
    const populatedDoctor = await Doctor.findById(doctor._id).populate({ path: "userId", select: "name email" });
    
    return res.status(201).json({
      doctor: populatedDoctor,
      message: approved ? "Doctor created and approved" : "Doctor created (pending approval)",
      defaultPassword: !password ? "doctor123" : undefined
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Admin: bulk create doctors (add multiple doctors at once)
router.post("/doctors/bulk", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const { doctors } = req.body; // Array of doctor objects
    if (!Array.isArray(doctors) || doctors.length === 0) {
      return res.status(400).json({ message: "Please provide an array of doctors" });
    }
    
    const results = [];
    const errors = [];
    
    for (let i = 0; i < doctors.length; i++) {
      const doc = doctors[i];
      const { name, email, password, specialization, location, bio, approved = true } = doc;
      
      try {
        // Validation
        if (!name || !email || !specialization || !location) {
          errors.push({ index: i, email: email || "unknown", error: "Missing required fields" });
          continue;
        }
        
        // Check if email already exists
        const existingUser = await User.findOne({ email });
        if (existingUser) {
          errors.push({ index: i, email, error: "Email already registered" });
          continue;
        }
        
        // Generate password if not provided
        const finalPassword = password || "doctor123";
        const passwordHash = await bcrypt.hash(finalPassword, 10);
        
        // Create user with doctor role
        const user = await User.create({
          name,
          email,
          passwordHash,
          role: "doctor"
        });
        
        // Create doctor profile
        const doctor = await Doctor.create({
          userId: user._id,
          specialization,
          location,
          bio: bio || "",
          approved: !!approved
        });
        
        const populatedDoctor = await Doctor.findById(doctor._id).populate({ path: "userId", select: "name email" });
        
        results.push({
          index: i,
          doctor: populatedDoctor,
          success: true
        });
      } catch (err) {
        errors.push({ index: i, email: doc.email || "unknown", error: err.message });
      }
    }
    
    return res.status(201).json({
      success: results.length,
      failed: errors.length,
      results,
      errors: errors.length > 0 ? errors : undefined
    });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Admin: approve or unapprove doctor
router.post("/doctors/:id/approve", requireAuth, requireRole("admin"), async (req, res) => {
  const { approved } = req.body; // boolean
  const doc = await Doctor.findByIdAndUpdate(req.params.id, { $set: { approved: !!approved } }, { new: true })
    .populate({ path: "userId", select: "name email" });
  if (!doc) return res.status(404).json({ message: "Doctor not found" });
  return res.json(doc);
});

// Admin: delete user (and cascade doctor + appointments)
router.delete("/users/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const user = await User.findByIdAndDelete(req.params.id);
  if (!user) return res.status(404).json({ message: "User not found" });
  const doctor = await Doctor.findOneAndDelete({ userId: user._id });
  if (doctor) {
    await Appointment.deleteMany({ doctorId: doctor._id });
  }
  await Appointment.deleteMany({ patientId: user._id });
  return res.json({ ok: true });
});

// Admin: analytics summary
router.get("/analytics", requireAuth, requireRole("admin"), async (req, res) => {
  const totalUsers = await User.countDocuments();
  const patients = await User.countDocuments({ role: "patient" });
  const doctorsUsers = await User.countDocuments({ role: "doctor" });
  const doctors = await Doctor.countDocuments();
  const approvedDoctors = await Doctor.countDocuments({ approved: true });
  const pendingDoctors = await Doctor.countDocuments({ approved: false });
  const apptTotal = await Appointment.countDocuments();
  const byStatusAgg = await Appointment.aggregate([
    { $group: { _id: "$status", count: { $sum: 1 } } }
  ]);
  const byStatus = Object.fromEntries(byStatusAgg.map(x => [x._id, x.count]));
  return res.json({
    users: { total: totalUsers, patients, doctorsUsers },
    doctors: { total: doctors, approved: approvedDoctors, pending: pendingDoctors },
    appointments: { total: apptTotal, byStatus }
  });
});

// Admin: update doctor profile (specialization/location/bio)
router.put("/doctors/:id", requireAuth, requireRole("admin"), async (req, res) => {
  const { specialization, location, bio } = req.body;
  const doc = await Doctor.findByIdAndUpdate(
    req.params.id,
    { $set: { specialization, location, bio } },
    { new: true }
  ).populate({ path: "userId", select: "name email" });
  if (!doc) return res.status(404).json({ message: "Doctor not found" });
  return res.json(doc);
});

// Admin: delete appointment
router.delete("/appointments/:id", requireAuth, requireRole("admin"), async (req, res) => {
  try {
    const appt = await Appointment.findById(req.params.id);
    if (!appt) return res.status(404).json({ message: "Appointment not found" });
    
    // Free the slot
    await Doctor.updateOne(
      { _id: appt.doctorId, "availableSlots.date": appt.date, "availableSlots.time": appt.time },
      { $set: { "availableSlots.$.isBooked": false } }
    );
    
    await Appointment.findByIdAndDelete(req.params.id);
    return res.json({ ok: true });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;


