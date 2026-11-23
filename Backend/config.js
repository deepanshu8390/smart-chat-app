// Loads .env BEFORE anything else reads process.env, and fills in safe defaults
// so only the email and database settings are required.
import dotenv from "dotenv";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
// Always Backend/.env, whichever folder the server is started from. Variables
// already set by the host (e.g. Render's dashboard) win over the file.
dotenv.config({ path: path.join(__dirname, ".env") });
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

export const emailConfigured = Boolean(
  process.env.EMAIL_USER && (process.env.EMAIL_PASS || process.env.BREVO_API_KEY)
);
