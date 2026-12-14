import bcrypt from "bcryptjs";
import mongoose from "mongoose";
import User from "../models/user.model.js";
import Message from "../models/message.model.js";
import Conversation from "../models/conversation.model.js";
import { forceLogout, getOnlineUserIds, renameOnlineUser } from "../SocketIO/server.js";

const isId = (id) => mongoose.isValidObjectId(id);
const startOfToday = () => {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  return d;
};

const handle = (fn) => async (req, res) => {
  try {
    await fn(req, res);
  } catch (error) {
    console.log("admin error:", error);
    res.status(500).json({ error: "Something went wrong" });
  }
};

async function findUser(req, res) {
  if (!isId(req.params.id)) {
    res.status(400).json({ error: "Invalid user id" });
    return null;
  }
  const user = await User.findById(req.params.id);
  if (!user) res.status(404).json({ error: "User not found" });
  return user;
}

export const check = (req, res) => res.json({ ok: true });

export const stats = handle(async (req, res) => {
  const today = startOfToday();
  const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  const [users, blocked, newUsers7d, messages, messagesToday, conversations] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ blocked: true }),
    User.countDocuments({ createdAt: { $gte: weekAgo } }),
    Message.countDocuments(),
    Message.countDocuments({ createdAt: { $gte: today } }),
    Conversation.countDocuments(),
  ]);
  res.json({ users, online: getOnlineUserIds().length, blocked, newUsers7d, messages, messagesToday, conversations });
});

export const listUsers = handle(async (req, res) => {
  const [users, sent] = await Promise.all([
    User.find().select("fullname email createdAt lastSeen lastLoginAt blocked password").sort({ createdAt: -1 }).lean(),
    Message.aggregate([{ $group: { _id: "$senderId", count: { $sum: 1 } } }]),
  ]);
  const sentBy = new Map(sent.map((s) => [String(s._id), s.count]));
  const online = new Set(getOnlineUserIds());
  res.json(
    users.map(({ password, ...u }) => ({
      ...u,
      online: online.has(String(u._id)),
      messagesSent: sentBy.get(String(u._id)) || 0,
      hasPassword: typeof password === "string" && password.startsWith("$2"),
    }))
  );
});

export const createUser = handle(async (req, res) => {
  const { fullname, email, password } = req.body;
  if (await User.exists({ email })) {
    return res.status(400).json({ error: "An account with this email already exists" });
  }
  const user = await User.create({ fullname, email, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: `Created ${user.fullname}`, id: user._id });
});

export const updateUser = handle(async (req, res) => {
  const user = await findUser(req, res);
  if (!user) return;
  const { fullname, blocked } = req.body;
  if (fullname !== undefined) {
    user.fullname = fullname;
    renameOnlineUser(String(user._id), fullname);
  }
  if (blocked !== undefined && blocked !== user.blocked) {
    user.blocked = blocked;
    if (blocked) user.tokenVersion = (user.tokenVersion || 0) + 1;
  }
  await user.save();
  if (blocked) forceLogout(user._id, "Your account has been blocked");
  res.json({ message: `Updated ${user.fullname}` });
});

export const resetPassword = handle(async (req, res) => {
  const user = await findUser(req, res);
  if (!user) return;
  user.password = await bcrypt.hash(req.body.password, 10);
  user.tokenVersion = (user.tokenVersion || 0) + 1; // logs out every existing session
  await user.save();
  forceLogout(user._id, "Your password was changed. Please log in again.");
  res.json({ message: `Password changed for ${user.fullname}` });
});

export const logoutUser = handle(async (req, res) => {
  const user = await findUser(req, res);
  if (!user) return;
  user.tokenVersion = (user.tokenVersion || 0) + 1;
  await user.save();
  forceLogout(user._id, "You were logged out. Please log in again.");
  res.json({ message: `${user.fullname} logged out everywhere` });
});

export const deleteUser = handle(async (req, res) => {
  const user = await findUser(req, res);
  if (!user) return;
  const id = user._id;
  forceLogout(id, "Your account was deleted");
  const [msgs, convs] = await Promise.all([
    Message.deleteMany({ $or: [{ senderId: id }, { receiverId: id }] }),
    Conversation.deleteMany({ members: id }),
  ]);
  await User.deleteOne({ _id: id });
  res.json({ message: `Deleted ${user.fullname} (${msgs.deletedCount} messages, ${convs.deletedCount} chats)` });
});
