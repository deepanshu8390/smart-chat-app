import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { z } from "zod";

const signupRequestSchema = z.object({
  fullname: z.string().min(2, "Name must be at least 2 characters"),
  email: z.string().email("Invalid email"),
});
const signupOtpSchema = z.object({
  fullname: z.string().min(2),
  email: z.string().email(),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export default function Signup() {
  const [, setAuthUser] = useAuth();
  const [step, setStep] = useState("form");
  const [fullname, setFullname] = useState("");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const onRequestOtp = async (e) => {
    e.preventDefault();
    setErrors({});
    const result = signupRequestSchema.safeParse({ fullname, email });
    if (!result.success) {
      const err = result.error.errors[0];
      setErrors({ [err.path[0]]: err.message });
      return;
    }
    setLoading(true);
    try {
      await axios.post("/api/user/request-otp", {
        email,
        type: "signup",
        fullname,
      }, { withCredentials: true });
      toast.success("OTP sent to your email");
      setStep("otp");
    } catch (err) {
      toast.error(err.response?.data?.error || "Can't reach the server. Is the backend running?");
    } finally {
      setLoading(false);
    }
  };

  const onVerifyOtp = async (e) => {
    e.preventDefault();
    setErrors({});
    const result = signupOtpSchema.safeParse({ fullname, email, otp });
    if (!result.success) {
      const err = result.error.errors[0];
      setErrors({ [err.path[0]]: err.message });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/api/user/verify-otp", {
        email,
        otp,
        type: "signup",
        fullname,
      }, { withCredentials: true });
      const data = res.data;
      toast.success("Account created! Welcome email sent.");
      localStorage.setItem("ChatApp", JSON.stringify(data));
      setAuthUser(data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Invalid OTP or expired");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <form
        className="auth-box"
        onSubmit={step === "form" ? onRequestOtp : onVerifyOtp}
      >
        <h1>Smart Chat App</h1>
        <h2>{step === "form" ? "Create a new Account" : "Verify OTP"}</h2>

        {step === "form" ? (
          <>
            <div className="auth-field">
              <label>
                <input
                  type="text"
                  placeholder="Full name"
                  value={fullname}
                  onChange={(e) => setFullname(e.target.value)}
                />
              </label>
              {errors.fullname && (
                <div className="auth-error">{errors.fullname}</div>
              )}
            </div>
            <div className="auth-field">
              <label>
                <input
                  type="email"
                  placeholder="Email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </label>
              {errors.email && (
                <div className="auth-error">{errors.email}</div>
              )}
            </div>
          </>
        ) : (
          <>
            <div className="auth-field">
              <label>
                <input type="text" value={fullname} readOnly disabled />
              </label>
            </div>
            <div className="auth-field">
              <label>
                <input type="email" value={email} readOnly disabled />
              </label>
            </div>
            <div className="auth-field">
              <label>
                <input
                  type="text"
                  placeholder="Enter 6-digit OTP"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, "").slice(0, 6))}
                  maxLength={6}
                />
              </label>
              {errors.otp && (
                <div className="auth-error">{errors.otp}</div>
              )}
            </div>
          </>
        )}

        <button
          type="submit"
          className="auth-submit"
          disabled={loading}
        >
          {loading
            ? "Please wait..."
            : step === "form"
            ? "Send OTP"
            : "Verify & Sign up"}
        </button>

        {step === "otp" && (
          <button
            type="button"
            className="auth-submit"
            style={{ marginTop: "0.5rem", background: "var(--bg-tertiary)", color: "var(--text-primary)" }}
            onClick={() => setStep("form")}
          >
            Change email
          </button>
        )}

        <p className="auth-footer">
          Already have an account?{" "}
          <Link to="/login" className="link">
            Login
          </Link>
        </p>
      </form>
    </div>
  );
}
