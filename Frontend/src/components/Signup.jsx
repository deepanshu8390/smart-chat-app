import React, { useState } from "react";
import axios from "axios";
import { useAuth } from "../context/AuthProvider";
import { Link } from "react-router-dom";
import toast from "react-hot-toast";
import { z } from "zod";
import PasswordInput from "./PasswordInput";

const signupSchema = z
  .object({
    fullname: z.string().trim().min(2, "Name must be at least 2 characters").max(50, "Name is too long"),
    email: z.string().trim().email("Invalid email"),
    password: z.string().min(6, "Password must be at least 6 characters").max(100, "Password is too long"),
    confirm: z.string(),
  })
  .refine((d) => d.password === d.confirm, { message: "Passwords don't match", path: ["confirm"] });

export default function Signup() {
  const [, setAuthUser] = useAuth();
  const [form, setForm] = useState({ fullname: "", email: "", password: "", confirm: "" });
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState({});
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setErrors({});
    const result = signupSchema.safeParse(form);
    if (!result.success) {
      const err = result.error.errors[0];
      setErrors({ [err.path[0]]: err.message });
      return;
    }
    const { fullname, email, password } = result.data;
    setLoading(true);
    try {
      const res = await axios.post("/api/user/signup", { fullname, email, password }, { withCredentials: true });
      toast.success("Account created!");
      localStorage.setItem("ChatApp", JSON.stringify(res.data));
      setAuthUser(res.data);
    } catch (err) {
      toast.error(err.response?.data?.error || "Can't reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const field = (key, input) => (
    <div className="auth-field">
      {input}
      {errors[key] && <div className="auth-error">{errors[key]}</div>}
    </div>
  );

  return (
    <div className="auth-screen">
      <form className="auth-box" onSubmit={onSubmit} noValidate>
        <h1>Smart Chat App</h1>
        <h2>Create a new Account</h2>

        {field(
          "fullname",
          <label>
            <input type="text" placeholder="Full name" value={form.fullname} onChange={set("fullname")} autoComplete="name" />
          </label>
        )}
        {field(
          "email",
          <label>
            <input type="email" placeholder="Email" value={form.email} onChange={set("email")} autoComplete="email" />
          </label>
        )}
        {field(
          "password",
          <PasswordInput value={form.password} onChange={set("password")} placeholder="Password (min 6 characters)" autoComplete="new-password" />
        )}
        {field(
          "confirm",
          <PasswordInput value={form.confirm} onChange={set("confirm")} placeholder="Confirm password" autoComplete="new-password" />
        )}

        <button type="submit" className="auth-submit" disabled={loading}>
          {loading ? "Please wait..." : "Sign up"}
        </button>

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
