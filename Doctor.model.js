import mongoose from "mongoose";

const availableSlotSchema = new mongoose.Schema(
  {
    date: { type: String, required: true }, // ISO date (YYYY-MM-DD)
    time: { type: String, required: true }, // e.g., "10:30"
    isBooked: { type: Boolean, default: false },
  },
  { _id: false }
);

const doctorSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true },
    specialization: { type: String, required: true },
    location: { type: String, required: true },
    bio: { type: String },
    approved: { type: Boolean, default: false },
    availableSlots: { type: [availableSlotSchema], default: [] },
    rating: { type: Number, default: 0 },
    ratingCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("Doctor", doctorSchema);


