import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { z } from "zod";

const loginEmailSchema = z.object({ email: z.string().email("Invalid email") });
const loginOtpSchema = z.object({
  email: z.string().email("Invalid email"),
  otp: z.string().length(6, "OTP must be 6 digits"),
});

export default function Login() {
  const [, setAuthUser] = useAuth();
  const [step, setStep] = useState("email");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  const onRequestOtp = async (e) => {
    e.preventDefault();
    setErrors({});
    const result = loginEmailSchema.safeParse({ email });
    if (!result.success) {
      setErrors({ email: result.error.errors[0].message });
      return;
    }
    setLoading(true);
    try {
      await axios.post("/api/user/request-otp", { email, type: "login" }, { withCredentials: true });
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
    const result = loginOtpSchema.safeParse({ email, otp });
    if (!result.success) {
      const field = result.error.errors[0];
      setErrors({ [field.path[0]]: field.message });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/api/user/verify-otp", {
        email,
        otp,
        type: "login",
      }, { withCredentials: true });
      const data = res.data;
      toast.success("Login successful");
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
        onSubmit={step === "email" ? onRequestOtp : onVerifyOtp}
      >
        <h1>Smart Chat App</h1>
        <h2>{step === "email" ? "Login with your Account" : "Enter OTP"}</h2>

        {step === "email" ? (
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
        ) : (
          <>
            <div className="auth-field">
              <label>
                <input
                  type="text"
                  placeholder="Email"
                  value={email}
                  readOnly
                  disabled
                />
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
          {loading ? "Please wait..." : step === "email" ? "Send OTP" : "Verify & Login"}
        </button>

        {step === "otp" && (
          <button
            type="button"
            className="auth-submit"
            style={{ marginTop: "0.5rem", background: "var(--bg-tertiary)", color: "var(--text-primary)" }}
            onClick={() => setStep("email")}
          >
            Change email
          </button>
        )}

        <p className="auth-footer">
          Don&apos;t have an account?{" "}
          <Link to="/signup" className="link">
            Sign up
          </Link>
        </p>
      </form>
    </div>
  );
}
