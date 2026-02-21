import mongoose from "mongoose";

const userSchema = mongoose.Schema(
  {
    fullname: { type: String, required: true },
    email: { type: String, required: true, unique: true },
    password: { type: String, required: false }, // optional for OTP-only
    lastSeen: { type: Date, default: null },
  },
  { timestamps: true }
);

// Index on email for fast lookup (and unique is already an index)
userSchema.index({ email: 1 });

const User = mongoose.model("User", userSchema);
export default User;