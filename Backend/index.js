import "./config.js"; // must be first: loads .env and defaults
import express from "express";
import cors from "cors";
import cookieParser from "cookie-parser";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";

import { connectDB } from "./db.js";
import userRoute from "./routes/user.route.js";
import adminRoute from "./routes/admin.route.js";
import messageRoute from "./routes/message.route.js";
import { app, server } from "./SocketIO/server.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

// Behind Render/other proxies: use the real client IP (for wrong-password limits)
app.set("trust proxy", 1);

// middleware – CORS allow all origins (credentials for cookie auth)
app.use(
  cors({
    origin: true,
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization", "x-admin-key"],
  })
);
app.use(express.json());
app.use(cookieParser());

//routes
app.use("/api/user", userRoute);
app.use("/api/message", messageRoute);
app.use("/api/admin", adminRoute);
app.use("/api", (req, res) => res.status(404).json({ error: "Not found" }));

// Serve the built frontend (npm run build) so the whole app runs on one port.
const dist = path.join(__dirname, "..", "Frontend", "dist");
if (fs.existsSync(dist)) {
  app.use(express.static(dist));
  app.get(/^\/(?!api|socket\.io).*/, (req, res) => res.sendFile(path.join(dist, "index.html")));
}

const PORT = process.env.PORT;

// Open the port first (hosts like Render give up if nothing listens quickly),
// then connect the database. Mongoose queues queries until the connection is up.
server.listen(PORT, () => {
  console.log(`Server is Running on http://localhost:${PORT}`);
});

try {
  await connectDB();
} catch (error) {
  console.error("Startup failed:", error.message);
  process.exit(1);
}
