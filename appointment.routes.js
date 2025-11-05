import { Router } from "express";
import { requireAuth, requireRole } from "../middleware/auth.middleware.js";
import Appointment from "../models/Appointment.model.js";
import Doctor from "../models/Doctor.model.js";
import User from "../models/User.model.js";
import { sendMail } from "../utils/mailer.js";
import { appointmentLimiter } from "../middleware/rateLimit.middleware.js";

const router = Router();

// Patient: create appointment (request)
router.post("/", appointmentLimiter, requireAuth, requireRole("patient"), async (req, res) => {
  try {
    const { doctorId, date, time, notes } = req.body;
    if (!doctorId || !date || !time) {
      return res.status(400).json({ message: "Missing required fields: doctorId, date, and time are required" });
    }

    // Validate date format (should be YYYY-MM-DD)
    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      return res.status(400).json({ message: "Invalid date format. Please use YYYY-MM-DD format" });
    }

    // Validate time format (should be HH:MM)
    if (!/^\d{2}:\d{2}$/.test(time)) {
      return res.status(400).json({ message: "Invalid time format. Please use HH:MM format (24-hour)" });
    }

    const doctor = await Doctor.findById(doctorId).populate({ path: "userId", select: "email name" });
    if (!doctor) {
      return res.status(404).json({ message: "Doctor not found" });
    }

    // Check if doctor is approved
    if (!doctor.approved) {
      return res.status(403).json({ message: "This doctor is not approved for appointments" });
    }

    // Check for existing appointment at same slot
    const existingAppt = await Appointment.findOne({
      doctorId,
      date,
      time,
      status: { $in: ["pending", "approved"] }
    });

    if (existingAppt) {
      return res.status(409).json({ message: "This time slot is already booked. Please choose another time." });
    }

    const appointment = await Appointment.create({ patientId: req.user.userId, doctorId, date, time, notes });

    // mark slot booked if exists in doctor's available slots
    await Doctor.updateOne(
      { _id: doctorId, "availableSlots.date": date, "availableSlots.time": time },
      { $set: { "availableSlots.$.isBooked": true } }
    );

    // send confirmation (pending) to patient and doctor
    const patient = await User.findById(req.user.userId);
    try {
      await Promise.all([
        sendMail({
          to: patient.email,
          subject: "Appointment Request Received",
          html: `<p>Hi ${patient.name},</p><p>Your appointment request with Dr. ${doctor.userId.name} on ${date} at ${time} is received and pending approval.</p>`,
        }),
        sendMail({
          to: doctor.userId.email,
          subject: "New Appointment Request",
          html: `<p>You have a new appointment request from ${patient.name} on ${date} at ${time}.</p>`,
        })
      ]);
    } catch (emailErr) {
      console.error("Email sending failed:", emailErr);
      // Don't fail the appointment creation if email fails
    }

    return res.status(201).json(appointment);
  } catch (err) {
    console.error("Appointment creation error:", err);
    
    // Handle duplicate key error (unique constraint violation)
    if (err.code === 11000) {
      return res.status(409).json({ message: "This appointment slot is already booked. Please choose another time." });
    }
    
    // Handle validation errors
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: "Validation error", errors: err.errors });
    }
    
    return res.status(500).json({ message: "Server error", error: err.message });
  }
});

// Patient: list own appointments
router.get("/me", requireAuth, requireRole("patient"), async (req, res) => {
  const items = await Appointment.find({ patientId: req.user.userId })
    .sort({ createdAt: -1 })
    .populate({ path: "doctorId", populate: { path: "userId", select: "name email" } });
  return res.json(items);
});

// Doctor: list appointments for self
router.get("/doctor/me", requireAuth, requireRole("doctor"), async (req, res) => {
  const doc = await Doctor.findOne({ userId: req.user.userId });
  const items = await Appointment.find({ doctorId: doc._id })
    .sort({ createdAt: -1 })
    .populate({ path: "patientId", select: "name email" });
  return res.json(items);
});

// Doctor: approve or reject
router.post("/:id/status", requireAuth, requireRole("doctor"), async (req, res) => {
  try {
    const { status } = req.body; // approved/rejected
    if (!["approved", "rejected"].includes(status)) return res.status(400).json({ message: "Invalid status" });
    const doc = await Doctor.findOne({ userId: req.user.userId });
    const appt = await Appointment.findOne({ _id: req.params.id, doctorId: doc._id }).populate("patientId");
    if (!appt) return res.status(404).json({ message: "Appointment not found" });
    appt.status = status;
    await appt.save();

    // email
    try {
      await sendMail({
        to: appt.patientId.email,
        subject: `Appointment ${status}`,
        html: `<p>Your appointment on ${appt.date} at ${appt.time} was ${status}.</p>`,
      });
    } catch {}

    return res.json(appt);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Patient: cancel own appointment
router.post("/:id/cancel", requireAuth, requireRole("patient"), async (req, res) => {
  try {
    const appt = await Appointment.findOne({ _id: req.params.id, patientId: req.user.userId });
    if (!appt) return res.status(404).json({ message: "Appointment not found" });
    appt.status = "cancelled";
    await appt.save();
    // free slot
    await Doctor.updateOne(
      { _id: appt.doctorId, "availableSlots.date": appt.date, "availableSlots.time": appt.time },
      { $set: { "availableSlots.$.isBooked": false } }
    );
    // email patient and doctor
    try {
      const [patient, doctor] = await Promise.all([
        User.findById(req.user.userId),
        Doctor.findById(appt.doctorId).populate({ path: "userId", select: "email name" })
      ]);
      await Promise.all([
        sendMail({ to: patient.email, subject: "Appointment Cancelled", html: `<p>Your appointment on ${appt.date} at ${appt.time} has been cancelled.</p>` }),
        sendMail({ to: doctor.userId.email, subject: "Appointment Cancelled", html: `<p>Appointment with ${patient.name} on ${appt.date} at ${appt.time} has been cancelled.</p>` })
      ]);
    } catch {}
    return res.json(appt);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

// Patient: reschedule own appointment (changes date/time)
router.post("/:id/reschedule", requireAuth, requireRole("patient"), async (req, res) => {
  try {
    const { date, time } = req.body;
    if (!date || !time) return res.status(400).json({ message: "Missing fields" });
    const appt = await Appointment.findOne({ _id: req.params.id, patientId: req.user.userId });
    if (!appt) return res.status(404).json({ message: "Appointment not found" });

    // free old slot
    await Doctor.updateOne(
      { _id: appt.doctorId, "availableSlots.date": appt.date, "availableSlots.time": appt.time },
      { $set: { "availableSlots.$.isBooked": false } }
    );

    // apply new slot, ensure no double-booking via unique index
    appt.date = date; appt.time = time; appt.status = "pending"; // back to pending for doctor approval
    await appt.save();

    await Doctor.updateOne(
      { _id: appt.doctorId, "availableSlots.date": date, "availableSlots.time": time },
      { $set: { "availableSlots.$.isBooked": true } }
    );

    // notify both parties
    try {
      const [patient, doctor] = await Promise.all([
        User.findById(req.user.userId),
        Doctor.findById(appt.doctorId).populate({ path: "userId", select: "email name" })
      ]);
      await Promise.all([
        sendMail({ to: patient.email, subject: "Appointment Rescheduled", html: `<p>Your appointment was rescheduled to ${date} at ${time} and is pending approval.</p>` }),
        sendMail({ to: doctor.userId.email, subject: "Appointment Rescheduled", html: `<p>Appointment with ${patient.name} rescheduled to ${date} at ${time}.</p>` })
      ]);
    } catch {}

    return res.json(appt);
  } catch (err) {
    if (err?.code === 11000) return res.status(409).json({ message: "Slot already booked" });
    console.error(err);
    return res.status(500).json({ message: "Server error" });
  }
});

export default router;


