import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import Doctor from "../models/Doctor.model.js";
import User from "../models/User.model.js";

const router = Router();

// Public: search doctors (only approved doctors shown) - MUST come before /:id
router.get("/search", async (req, res) => {
  try {
    const { q, specialization, location } = req.query;
    const filter = { approved: true }; // Only show approved doctors
    
    // Build filters - use regex for partial matching
    if (specialization) {
      filter.specialization = new RegExp(specialization.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "i");
    }
    if (location) {
      // Split location by comma and match any part (city or state)
      const locationParts = location.split(',').map(p => p.trim()).filter(p => p);
      if (locationParts.length > 0) {
        filter.location = new RegExp(locationParts.join('|'), "i");
      }
    }
    
    let doctors = await Doctor.find(filter).populate({ path: "userId", select: "name email" });
    
    // Additional filtering by query string if provided
    if (q) {
      const rx = new RegExp(q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), "i");
      doctors = doctors.filter((d) => 
        rx.test(d.userId?.name || "") || 
        rx.test(d.location) || 
        rx.test(d.specialization)
      );
    }
    
    return res.json(doctors);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Public: get doctor by ID
router.get("/:id", async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.id).populate({ path: "userId", select: "name email" });
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    // Only show approved doctors to public
    if (!doctor.approved) {
      return res.status(404).json({ message: "Doctor not found" });
    }
    return res.json(doctor);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Doctor: get own profile
router.get("/me", requireAuth, requireRole("doctor"), async (req, res) => {
  const doc = await Doctor.findOne({ userId: req.user.userId }).populate({ path: "userId", select: "name email" });
  return res.json(doc);
});

// Doctor: update profile
router.put("/me", requireAuth, requireRole("doctor"), async (req, res) => {
  try {
    const { specialization, location, bio } = req.body;
    const doc = await Doctor.findOneAndUpdate(
      { userId: req.user.userId },
      { $set: { specialization, location, bio } },
      { new: true }
    );
    return res.json(doc);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Doctor: set available slots (replace all)
router.put("/me/slots", requireAuth, requireRole("doctor"), async (req, res) => {
  try {
    const { availableSlots } = req.body; // [{date, time}]
    if (!Array.isArray(availableSlots)) return res.status(400).json({ message: "availableSlots must be array" });
    const normalized = availableSlots.map((s) => ({ date: s.date, time: s.time, isBooked: !!s.isBooked }));
    const doc = await Doctor.findOneAndUpdate(
      { userId: req.user.userId },
      { $set: { availableSlots: normalized } },
      { new: true }
    );
    return res.json(doc);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;


