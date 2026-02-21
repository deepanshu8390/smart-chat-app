import { Server } from "socket.io";
import http from "http";
import express from "express";
import User from "../models/user.model.js";

const app = express();
const server = http.createServer(app);
const io = new Server(server, {
  cors: {
    origin: "*",
    methods: ["GET", "POST"],
    allowedHeaders: ["*"],
  },
});

// userId -> { socketId, fullname }
const users = {};

export const getReceiverSocketId = (receiverId) => {
  return users[receiverId]?.socketId || null;
};

function getOnlineUsersList() {
  return Object.entries(users).map(([userId, data]) => ({
    userId,
    fullname: data.fullname || "User",
  }));
}

io.on("connection", (socket) => {
  const userId = socket.handshake.query.userId;
  const fullname = socket.handshake.query.fullname || "User";

  if (userId) {
    users[userId] = { socketId: socket.id, fullname };
    io.emit("getOnlineUsers", getOnlineUsersList());
  }

  socket.on("typing", (receiverId) => {
    const receiver = users[receiverId]?.socketId;
    if (receiver) {
      io.to(receiver).emit("typing", { userId, fullname });
    }
  });

  socket.on("stopTyping", (receiverId) => {
    const receiver = users[receiverId]?.socketId;
    if (receiver) {
      io.to(receiver).emit("stopTyping", { userId });
    }
  });

  socket.on("disconnect", async () => {
    if (userId) {
      try {
        await User.findByIdAndUpdate(userId, { lastSeen: new Date() });
      } catch (e) {
        console.log("lastSeen update error:", e);
      }
      delete users[userId];
      io.emit("getOnlineUsers", getOnlineUsersList());
    }
  });
});

export { app, io, server };
