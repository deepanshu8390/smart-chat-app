// Loads .env BEFORE anything else reads process.env, and fills in safe defaults
// so the only settings you must provide are EMAIL_USER and EMAIL_PASS.
import "dotenv/config";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
export const DATA_DIR = path.join(__dirname, ".data");
fs.mkdirSync(DATA_DIR, { recursive: true });

process.env.PORT ||= "8871";

// JWT secret: generated once and kept in .data so logins survive restarts.
if (!process.env.JWT_TOKEN) {
  const secretFile = path.join(DATA_DIR, "jwt-secret");
  if (!fs.existsSync(secretFile)) {
    fs.writeFileSync(secretFile, crypto.randomBytes(48).toString("hex"));
  }
  process.env.JWT_TOKEN = fs.readFileSync(secretFile, "utf8").trim();
}

export const emailConfigured = Boolean(process.env.EMAIL_USER && process.env.EMAIL_PASS);
