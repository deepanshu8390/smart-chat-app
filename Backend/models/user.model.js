import mongoose from "mongoose";

const userSchema = mongoose.Schema(
  {
    fullname: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: { type: String, required: false }, // bcrypt hash
    lastSeen: { type: Date, default: null },
    lastLoginAt: { type: Date, default: null },
    blocked: { type: Boolean, default: false },
    // Bumped on password reset / block / forced logout: every older login token stops working.
    tokenVersion: { type: Number, default: 0 },
  },
  { timestamps: true }
);

const User = mongoose.model("User", userSchema);
export default User;
