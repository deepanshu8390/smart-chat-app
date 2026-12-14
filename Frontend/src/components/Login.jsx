import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { z } from "zod";
import PasswordInput from "./PasswordInput";
import { takeLogoutReason } from "../utils/session";

const loginSchema = z.object({
  email: z.string().trim().email("Invalid email"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const [, setAuthUser] = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});

  // Why we got here (password changed by admin, blocked, session expired...)
  const [notice] = useState(takeLogoutReason);

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    const result = loginSchema.safeParse({ email, password });
    if (!result.success) {
      const err = result.error.errors[0];
      setErrors({ [err.path[0]]: err.message });
      return;
    }
    setLoading(true);
    try {
      const res = await axios.post("/api/user/login", result.data, { withCredentials: true });
      toast.success("Login successful");
      localStorage.setItem("ChatApp", JSON.stringify(res.data));
      setAuthUser(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Can't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-screen">
      <form className="auth-box" onSubmit={onSubmit} noValidate>
        <h1>Smart Chat App</h1>
        <h2>Login with your Account</h2>
        {notice && <div className="auth-notice" role="alert">{notice}</div>}

        <div className="auth-field">
          <label>
            <input
              type="email"
              placeholder="Email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              autoComplete="email"
            />
          </label>
          {errors.email && <div className="auth-error">{errors.email}</div>}
        </div>

        <div className="auth-field">
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} />
          {errors.password && <div className="auth-error">{errors.password}</div>}
        </div>

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Please wait..." : "Login"}
        </button>

        <p className="auth-hint">Forgot your password? Ask the admin to reset it.</p>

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
