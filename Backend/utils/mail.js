import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  service: process.env.EMAIL_SERVICE || "gmail",
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

export async function sendOtpEmail(to, otp) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Your Smart Chat App OTP",
    text: `Your OTP is: ${otp}. It is valid for 10 minutes. Do not share with anyone.`,
    html: `<p>Your OTP is: <strong>${otp}</strong></p><p>Valid for 10 minutes. Do not share.</p>`,
  });
}

export async function sendWelcomeEmail(to, fullname) {
  await transporter.sendMail({
    from: process.env.EMAIL_USER,
    to,
    subject: "Welcome to Smart Chat App",
    text: `Welcome to Smart Chat App, find your friend and happy using.`,
    html: `<p>Welcome to Smart Chat App, find your friend and happy using.</p><p>— Smart Chat App</p>`,
  });
}
