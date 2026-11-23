import nodemailer from "nodemailer";
import { emailConfigured } from "../config.js";

// OTPs are delivered by email only, through one of:
//   BREVO_API_KEY set → Brevo's HTTPS API (works on Render, whose free plan blocks SMTP)
//   EMAIL_PASS set    → SMTP, Gmail by default (EMAIL_PASS = a Gmail App Password;
//                       EMAIL_SERVICE for another provider nodemailer knows)
// EMAIL_USER is the sender address in both cases.
const APP_NAME = "Smart Chat App";
const OTP_MINUTES = 10;
const BREVO_API_KEY = process.env.BREVO_API_KEY;

const transporter =
  emailConfigured && !BREVO_API_KEY
    ? nodemailer.createTransport({
        service: process.env.EMAIL_SERVICE || "gmail",
        auth: { user: process.env.EMAIL_USER, pass: process.env.EMAIL_PASS },
        connectionTimeout: 15000,
        greetingTimeout: 15000,
      })
    : null;

async function sendWithBrevo({ to, subject, text, html }) {
  const res = await fetch("https://api.brevo.com/v3/smtp/email", {
    method: "POST",
    headers: { "api-key": BREVO_API_KEY, "content-type": "application/json", accept: "application/json" },
    body: JSON.stringify({
      sender: { name: APP_NAME, email: process.env.EMAIL_USER },
      to: [{ email: to }],
      subject,
      textContent: text,
      htmlContent: html,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!res.ok) throw new Error(`Brevo ${res.status}: ${(await res.text()).slice(0, 300)}`);
}

async function send(message) {
  if (!emailConfigured) {
    // Not configured: show the email in the server console so local dev still works.
    console.warn(`\n[email not configured] To: ${message.to}\nSubject: ${message.subject}\n${message.text}\n`);
    return;
  }
  if (BREVO_API_KEY) return sendWithBrevo(message);
  await transporter.sendMail({ from: `"${APP_NAME}" <${process.env.EMAIL_USER}>`, ...message });
}

export async function verifyMailer() {
  if (!emailConfigured) {
    console.warn("Email not set up (EMAIL_USER + EMAIL_PASS or BREVO_API_KEY): OTPs will be printed here instead of emailed.");
    return;
  }
  if (BREVO_API_KEY) {
    console.log(`Email ready: Brevo API, sending from ${process.env.EMAIL_USER}`);
    return;
  }
  try {
    await transporter.verify();
    console.log(`Email ready: sending from ${process.env.EMAIL_USER}`);
  } catch (err) {
    console.error("Email login failed. Check EMAIL_USER / EMAIL_PASS (Gmail needs an App Password):", err.message);
  }
}

// ---------- HTML layout ----------
// Table layout + inline styles: the only thing that renders the same in Gmail, Outlook and phones.

const escapeHtml = (s) =>
  String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);

const FONT = "-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif";

function layout({ preheader, heading, body }) {
  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>${APP_NAME}</title>
</head>
<body style="margin:0;padding:0;background:#fdf2f6;">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#fdf2f6;">
  <tr><td align="center" style="padding:32px 16px;">
    <table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:480px;background:#ffffff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(225,29,72,0.10);">
      <tr><td style="background:linear-gradient(135deg,#e11d48,#ec4899);background-color:#e11d48;padding:28px 32px;text-align:center;">
        <div style="font-family:${FONT};font-size:22px;font-weight:700;color:#ffffff;letter-spacing:0.3px;">💬 ${APP_NAME}</div>
      </td></tr>
      <tr><td style="padding:32px;font-family:${FONT};color:#1f2937;">
        <h1 style="margin:0 0 16px;font-size:20px;line-height:1.3;color:#111827;">${heading}</h1>
        ${body}
      </td></tr>
      <tr><td style="padding:20px 32px;background:#fff7ed;border-top:1px solid #fde68a;font-family:${FONT};font-size:12px;line-height:1.5;color:#6b7280;text-align:center;">
        This is an automated email from ${APP_NAME}. Please don't reply to it.
      </td></tr>
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

const p = (text) => `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#374151;">${text}</p>`;

// ---------- Emails ----------

export async function sendOtpEmail(to, otp) {
  const code = escapeHtml(otp);
  const html = layout({
    preheader: `Your ${APP_NAME} code is ${code}. It expires in ${OTP_MINUTES} minutes.`,
    heading: "Your verification code",
    body: [
      p(`Use the code below to sign in to ${APP_NAME}.`),
      `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;">
        <tr><td align="center" style="background:#fef3c7;border:2px dashed #f59e0b;border-radius:12px;padding:20px;">
          <div style="font-family:'Courier New',Courier,monospace;font-size:34px;font-weight:700;letter-spacing:10px;color:#be123c;">${code}</div>
        </td></tr>
      </table>`,
      p(`This code expires in <strong>${OTP_MINUTES} minutes</strong>.`),
      `<p style="margin:0;font-size:13px;line-height:1.6;color:#6b7280;">🔒 Never share this code with anyone. ${APP_NAME} will never ask you for it. If you didn't request it, you can safely ignore this email.</p>`,
    ].join("\n"),
  });

  await send({
    to,
    subject: `${otp} is your ${APP_NAME} code`,
    text: `Your ${APP_NAME} verification code is: ${otp}

It expires in ${OTP_MINUTES} minutes. Never share this code with anyone.
If you didn't request it, you can safely ignore this email.

- ${APP_NAME}`,
    html,
  });
}

export async function sendWelcomeEmail(to) {
  const html = layout({
    preheader: `Your ${APP_NAME} account is ready.`,
    heading: `Welcome to ${APP_NAME}! 🎉`,
    body: [
      p(`Your ${APP_NAME} account is ready. We're happy to have you here.`),
      p("Here's what you can do:"),
      `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:0 0 20px;">
        ${[
          ["🔍", "Find your friends with search"],
          ["⚡", "Chat in real time and see who's typing"],
          ["🟢", "See who's online right now"],
          ["🌗", "Switch between dark and light theme"],
        ]
          .map(
            ([icon, label]) =>
              `<tr><td style="padding:6px 12px 6px 0;font-size:18px;vertical-align:top;">${icon}</td><td style="padding:6px 0;font-size:15px;line-height:1.5;color:#374151;">${label}</td></tr>`
          )
          .join("")}
      </table>`,
      p("<strong>How to log in next time:</strong>"),
      `<ol style="margin:0 0 20px;padding-left:20px;font-size:15px;line-height:1.7;color:#374151;">
        <li>Open the app and enter this email address on the Login page.</li>
        <li>We'll email you a 6-digit code.</li>
        <li>Enter the code and you're in. No password needed.</li>
      </ol>`,
      `<p style="margin:0;font-size:15px;line-height:1.6;color:#374151;">Happy chatting! 💬<br><strong style="color:#be123c;">Team ${APP_NAME}</strong></p>`,
    ].join("\n"),
  });

  await send({
    to,
    subject: `Welcome to ${APP_NAME}! 🎉`,
    text: `Your ${APP_NAME} account is ready. We're happy to have you here.

What you can do:
- Find your friends with search
- Chat in real time and see who's typing
- See who's online right now
- Switch between dark and light theme

How to log in next time:
1. Open the app and enter this email address on the Login page.
2. We'll email you a 6-digit code.
3. Enter the code and you're in. No password needed.

Happy chatting!
Team ${APP_NAME}`,
    html,
  });
}
