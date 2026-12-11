
"use client";

import { useState } from "react";
import Link from "next/link";
import { Mail, Lock, Eye, EyeOff, ArrowRight } from "lucide-react";
import API from "@/lib/api";
import { useRouter, useSearchParams } from "next/navigation";


export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [form, setForm] = useState({
    email: "",
    password: "",
    remember: false,
  });

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm((prev) => ({
      ...prev,
      [name]: type === "checkbox" ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const response = await API.post("/api/users/login", {
        email: form.email,
        password: form.password,
      });

      const { token, user } = response.data;
      console.log("Logged in user:", user);

      localStorage.setItem("token", token);
      localStorage.setItem("user", JSON.stringify(user));

      const returnTo = searchParams.get("returnTo");

      const safeReturnTo =
        returnTo &&
          returnTo.startsWith("/") &&
          !returnTo.startsWith("//") &&
          !returnTo.includes("\\")
          ? returnTo
          : "/";

      router.replace(safeReturnTo);
    } catch (error) {
      setError(
        error.response?.data?.message || "Login failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-form-wrap">
      <div className="auth-form-header">
        <p className="auth-form-tag">WELCOME BACK</p>
        <h2 className="auth-form-title">Login to QUBO</h2>
        <p className="auth-form-subtitle">
          Enter your credentials to access your account.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="auth-form">
        <div className="form-group">
          <label htmlFor="login-email" className="form-label">
            Email Address
          </label>

          <div className="auth-input-group">
            <Mail size={18} className="auth-input-icon" />
            <input
              id="login-email"
              required
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="you@example.com"
              className="auth-input"
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="login-password" className="form-label">
            Password
          </label>

          <div className="auth-input-group">
            <Lock size={18} className="auth-input-icon" />
            <input
              id="login-password"
              required
              type={showPassword ? "text" : "password"}
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Enter your password"
              className="auth-input"
            />

            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="auth-eye-btn"
              aria-label={showPassword ? "Hide password" : "Show password"}
            >
              {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
            </button>
          </div>
        </div>

        <div className="auth-options">
          <label className="auth-remember">
            <input
              type="checkbox"
              name="remember"
              checked={form.remember}
              onChange={handleChange}
            />
            <span>Remember me</span>
          </label>

          <Link href="/" className="auth-forgot-link">
            Forgot password?
          </Link>
        </div>

        {error && (
          <p style={{ color: "#ef4444", fontSize: "14px" }}>
            {error}
          </p>
        )}

        <button
          type="submit"
          className="btn-primary auth-submit-btn"
          disabled={loading}
        >
          <span>{loading ? "Signing in..." : "Login to Account"}</span>
          <ArrowRight size={18} />
        </button>
      </form>

      <div className="auth-divider">NEW TO QUBO?</div>

      <Link href="/register" className="auth-switch-link">
        Create New Account
      </Link>

      <p className="auth-terms">
        By signing in, you agree to QUBO&apos;s Terms of Service and Privacy Policy.
      </p>
    </div>
  );
}
