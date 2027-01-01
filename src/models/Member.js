import mongoose from "mongoose";

const memberSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, "Name is required"],
    trim: true,
    minlength: [1, "Name must not be empty"]
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    trim: true,
    lowercase: true,
    match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Email must be a valid email address"]
  },
  phone: {
    type: String,
    required: [true, "Phone is required"],
    trim: true,
    match: [/^\+?[0-9][0-9\s().-]{6,14}[0-9]$/, "Phone must be a valid phone number"]
  }
}, { timestamps: true });

memberSchema.index({ email: 1 }, { unique: true });

export default mongoose.model("Member", memberSchema);
