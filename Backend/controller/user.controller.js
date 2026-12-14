import bcrypt from "bcryptjs";
import User from "../models/user.model.js";
import createTokenAndSaveCookie, { COOKIE_NAME } from "../jwt/generateToken.js";
import { failureLimiter } from "../utils/rateLimit.js";

const loginFailures = failureLimiter({ max: 8, windowMs: 15 * 60 * 1000 });
const isHash = (s) => typeof s === "string" && s.startsWith("$2");
const publicUser = (u) => ({ _id: u._id, fullname: u.fullname, email: u.email });

export const signup = async (req, res) => {
  try {
    const { fullname, email, password } = req.body;
    if (await User.exists({ email })) {
      return res.status(400).json({ error: "An account with this email already exists. Please log in." });
    }
    const user = await User.create({
      fullname,
      email,
      password: await bcrypt.hash(password, 10),
      lastLoginAt: new Date(),
    });
    createTokenAndSaveCookie(user, res);
    res.status(201).json({ message: "Account created", user: publicUser(user) });
  } catch (error) {
    console.log("signup error:", error);
    res.status(500).json({ error: "Could not create the account" });
  }
};

export const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    const key = `${req.ip}|${email}`;
    const wait = loginFailures.lockedFor(key);
    if (wait) {
      return res.status(429).json({ error: `Too many wrong attempts. Try again in ${Math.ceil(wait / 60)} minute(s).` });
    }

    const user = await User.findOne({ email });
    const ok = user && isHash(user.password) && (await bcrypt.compare(password, user.password));
    if (!ok) {
      loginFailures.fail(key);
      return res.status(400).json({ error: "Wrong email or password" });
    }
    if (user.blocked) {
      return res.status(403).json({ error: "Your account has been blocked" });
    }

    loginFailures.reset(key);
    user.lastLoginAt = new Date();
    await user.save();
    createTokenAndSaveCookie(user, res);
    res.status(200).json({ message: "Login successful", user: publicUser(user) });
  } catch (error) {
    console.log("login error:", error);
    res.status(500).json({ error: "Login failed" });
  }
};

// Works even with an expired/blocked session: just clears the cookie.
// lastSeen is set by the socket server when the user's last tab disconnects.
export const logout = (req, res) => {
  res.clearCookie(COOKIE_NAME, { httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax" });
  res.status(200).json({ message: "User logged out successfully" });
};

export const allUsers = async (req, res) => {
  try {
    const filteredUsers = await User.find({ _id: { $ne: req.user._id }, blocked: { $ne: true } })
      .select("fullname email lastSeen")
      .sort({ fullname: 1 });
    res.status(200).json(filteredUsers);
  } catch (error) {
    console.log("Error in allUsers Controller: " + error);
    res.status(500).json({ error: "Could not load users" });
  }
};
