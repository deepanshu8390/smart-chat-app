import { Server } from "socket.io";
import http from "http";
import express from "express";
import User from "../models/user.model.js";
import { COOKIE_NAME, userFromToken } from "../jwt/generateToken.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: { origin: true, credentials: true },
});

// userId -> { fullname, sockets: Set<socketId> }  (one entry per user, any number of tabs)
const users = {};

function readCookie(header, name) {
  const match = (header || "").split(";").map((s) => s.trim()).find((s) => s.startsWith(name + "="));
  return match ? decodeURIComponent(match.slice(name.length + 1)) : null;
}

// Who is connecting comes from the login cookie, never from what the browser claims.
io.use(async (socket, next) => {
  try {
    const { user, error } = await userFromToken(readCookie(socket.handshake.headers.cookie, COOKIE_NAME), User);
    if (error) return next(new Error(error));
    socket.data.userId = String(user._id);
    socket.data.fullname = user.fullname;
    next();
  } catch (e) {
    next(new Error("Auth failed"));
  }
});

export const getReceiverSocketId = (receiverId) => {
  const sockets = users[receiverId]?.sockets;
  return sockets && sockets.size ? [...sockets] : null;
};

export const getOnlineUserIds = () => Object.keys(users);

function getOnlineUsersList() {
  return Object.entries(users).map(([userId, data]) => ({ userId, fullname: data.fullname }));
}

const broadcastOnline = () => io.emit("getOnlineUsers", getOnlineUsersList());

// Admin actions: tell every tab of this user to log out, then drop the connections.
export function forceLogout(userId, reason) {
  const sockets = getReceiverSocketId(String(userId));
  if (!sockets) return;
  io.to(sockets).emit("forceLogout", { reason });
  for (const id of sockets) io.sockets.sockets.get(id)?.disconnect(true);
}

export function renameOnlineUser(userId, fullname) {
  if (users[userId]) {
    users[userId].fullname = fullname;
    broadcastOnline();
  }
}

io.on("connection", (socket) => {
  const { userId, fullname } = socket.data;
  if (!users[userId]) users[userId] = { fullname, sockets: new Set() };
  users[userId].sockets.add(socket.id);
  broadcastOnline();

  socket.on("typing", (receiverId) => {
    const receiver = getReceiverSocketId(String(receiverId));
    if (receiver) io.to(receiver).emit("typing", { userId, fullname: users[userId]?.fullname || fullname });
  });

  socket.on("stopTyping", (receiverId) => {
    const receiver = getReceiverSocketId(String(receiverId));
    if (receiver) io.to(receiver).emit("stopTyping", { userId });
  });

  socket.on("disconnect", async () => {
    const entry = users[userId];
    if (!entry) return;
    entry.sockets.delete(socket.id);
    if (entry.sockets.size > 0) return; // still open in another tab
    delete users[userId];
    broadcastOnline();
    try {
      await User.findByIdAndUpdate(userId, { lastSeen: new Date() });
    } catch (e) {
      console.log("lastSeen update error:", e.message);
    }
  });
});

export { app, io, server };
