import crypto from "crypto";
import User from "../models/user.model.js";
import Otp from "../models/otp.model.js";
import createTokenAndSaveCookie from "../jwt/generateToken.js";
import { sendOtpEmail, sendWelcomeEmail } from "../utils/mail.js";

const OTP_EXPIRY_MINUTES = 10;
const OTP_LENGTH = 6;
const MIN_RESEND_SECONDS = 60; // anti-spam: same email not within 1 min

function generateOtp() {
  return crypto.randomInt(100000, 999999).toString();
}

export const requestOtp = async (req, res) => {
  try {
    const { email, type, fullname } = req.body;

    if (type === "signup") {
      if (!fullname || fullname.length < 2) {
        return res.status(400).json({ error: "Full name is required for signup" });
      }
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ error: "User already registered. Use Login." });
      }
    } else {
      const user = await User.findOne({ email });
      if (!user) {
        return res.status(400).json({ error: "No account found with this email" });
      }
    }

    const recent = await Otp.findOne({ email }).sort({ createdAt: -1 });
    if (recent && (Date.now() - recent.createdAt.getTime()) < MIN_RESEND_SECONDS * 1000) {
      return res.status(429).json({
        error: `Please wait ${MIN_RESEND_SECONDS} seconds before requesting another OTP`,
      });
    }

    const otp = generateOtp();
    const expiresAt = new Date(Date.now() + OTP_EXPIRY_MINUTES * 60 * 1000);
    await Otp.create({ email, otp, expiresAt });
    await sendOtpEmail(email, otp);

    res.status(200).json({ message: "OTP sent to your email", email });
  } catch (error) {
    console.log("requestOtp error:", error);
    res.status(500).json({ error: "Failed to send OTP" });
  }
};

export const verifyOtp = async (req, res) => {
  try {
    const { email, otp, type, fullname } = req.body;

    const record = await Otp.findOne({ email }).sort({ createdAt: -1 });
    if (!record) {
      return res.status(400).json({ error: "No OTP found. Request a new one." });
    }
    if (record.otp !== otp) {
      return res.status(400).json({ error: "Invalid OTP" });
    }
    if (new Date() > record.expiresAt) {
      await Otp.deleteOne({ _id: record._id });
      return res.status(400).json({ error: "OTP expired. Request a new one." });
    }

    if (type === "signup") {
      if (!fullname || fullname.length < 2) {
        return res.status(400).json({ error: "Full name is required" });
      }
      const existing = await User.findOne({ email });
      if (existing) {
        return res.status(400).json({ error: "User already registered" });
      }
      const newUser = await User.create({
        fullname,
        email,
        password: crypto.randomBytes(32).toString("hex"),
      });
      await Otp.deleteMany({ email });
      await sendWelcomeEmail(email, fullname);
      createTokenAndSaveCookie(newUser._id, res);
      return res.status(201).json({
        message: "Account created successfully",
        user: { _id: newUser._id, fullname: newUser.fullname, email: newUser.email },
      });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ error: "User not found" });
    }
    await Otp.deleteMany({ email });
    createTokenAndSaveCookie(user._id, res);
    return res.status(200).json({
      message: "Login successful",
      user: { _id: user._id, fullname: user.fullname, email: user.email },
    });
  } catch (error) {
    console.log("verifyOtp error:", error);
    res.status(500).json({ error: "Verification failed" });
  }
};
