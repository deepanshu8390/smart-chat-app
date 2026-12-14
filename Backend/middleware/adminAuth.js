import crypto from "crypto";
import { failureLimiter } from "../utils/rateLimit.js";

// The admin screen sends ADMIN_PASSWORD in the "x-admin-key" header on every request.
const failures = failureLimiter({ max: 5, windowMs: 15 * 60 * 1000 });
const digest = (s) => crypto.createHash("sha256").update(String(s)).digest();

export default function adminAuth(req, res, next) {
  const expected = process.env.ADMIN_PASSWORD;
  if (!expected) {
    return res.status(503).json({ error: "Admin is turned off. Set ADMIN_PASSWORD on the server." });
  }
  const wait = failures.lockedFor(req.ip);
  if (wait) {
    return res.status(429).json({ error: `Too many wrong attempts. Try again in ${Math.ceil(wait / 60)} minute(s).` });
  }
  const given = req.get("x-admin-key") || "";
  if (!crypto.timingSafeEqual(digest(given), digest(expected))) {
    failures.fail(req.ip);
    return res.status(401).json({ error: "Wrong admin password" });
  }
  failures.reset(req.ip);
  next();
}
