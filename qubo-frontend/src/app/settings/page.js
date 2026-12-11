
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  UserRound,
  Mail,
  Phone,
  Lock,
  ArrowLeft,
  Pencil,
  Save,
  X,
} from "lucide-react";

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import API from "@/lib/api";

export default function SettingsPage() {
  const router = useRouter();

  const [user, setUser] = useState({
    name: "",
    email: "",
    phone: "",
  });

  const [form, setForm] = useState({
    name: "",
    phone: "",
  });

  const [editing, setEditing] = useState(false);
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    const token = localStorage.getItem("token");
    const savedUser = localStorage.getItem("user");

    if (!token) {
      router.replace(
        `/login?returnTo=${encodeURIComponent("/settings")}`
      );
      return;
    }

    if (savedUser) {
      try {
        const parsedUser = JSON.parse(savedUser);

        const userData = {
          name: parsedUser.name || parsedUser.fullName || "",
          email: parsedUser.email || "",
          phone: parsedUser.phone || "",
        };

        setUser(userData);
        setForm({
          name: userData.name,
          phone: userData.phone,
        });
      } catch (err) {
        console.error("User data error:", err);
      }
    }
  }, [router]);

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleCancel = () => {
    setForm({
      name: user.name,
      phone: user.phone,
    });

    setEditing(false);
    setError("");
    setMessage("");
  };

  const handleSave = async (e) => {
    e.preventDefault();

    setError("");
    setMessage("");

    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    try {
      setLoading(true);

      const token = localStorage.getItem("token");

      const response = await API.put(
        "/api/users/profile",
        {
          name: form.name.trim(),
          phone: form.phone.trim(),
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const updatedUser = response.data.user;

      setUser({
        name: updatedUser.name,
        email: updatedUser.email,
        phone: updatedUser.phone || "",
      });

      setForm({
        name: updatedUser.name,
        phone: updatedUser.phone || "",
      });

      const savedUser = JSON.parse(
        localStorage.getItem("user") || "{}"
      );

      localStorage.setItem(
        "user",
        JSON.stringify({
          ...savedUser,
          ...updatedUser,
        })
      );

      setEditing(false);
      setMessage("Profile updated successfully!");
    } catch (err) {
      console.error("Profile update error:", err);

      setError(
        err.response?.data?.message ||
        "Unable to update profile."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <main className="settings-container">
        <Link href="/" className="settings-back">
          <ArrowLeft size={17} />
          Back to Home
        </Link>

        <div className="settings-heading">
          <h1>Account Settings</h1>
          <p>Manage your QUBO account information.</p>
        </div>

        <section className="settings-card">
          <div style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            gap: "12px",
            marginBottom: "25px",
          }}>
            <h2 style={{ margin: 0 }}>Personal Information</h2>

            {!editing && (
              <button
                type="button"
                className="settings-edit-btn"
                onClick={() => {
                  setEditing(true);
                  setMessage("");
                  setError("");
                }}
              >
                <Pencil size={16} />
                Edit Profile
              </button>
            )}
          </div>

          <form onSubmit={handleSave}>
            <div className="settings-field">
              <label>
                <UserRound size={17} />
                Full Name
              </label>

              <input
                type="text"
                name="name"
                value={editing ? form.name : user.name}
                onChange={handleChange}
                readOnly={!editing}
                required
              />
            </div>

            <div className="settings-field">
              <label>
                <Mail size={17} />
                Email Address
              </label>

              <input
                type="email"
                value={user.email}
                readOnly
              />
            </div>

            <div className="settings-field">
              <label>
                <Phone size={17} />
                Phone Number
              </label>

              <input
                type="tel"
                name="phone"
                value={editing ? form.phone : user.phone}
                onChange={handleChange}
                readOnly={!editing}
                placeholder="Enter phone number"
              />
            </div>

            {error && (
              <p style={{ color: "#ef4444", fontSize: "14px" }}>
                {error}
              </p>
            )}

            {message && (
              <p style={{ color: "#22c55e", fontSize: "14px" }}>
                {message}
              </p>
            )}

            {editing && (
              <div className="settings-actions">
                <button
                  type="button"
                  onClick={handleCancel}
                  className="settings-cancel-btn"
                  disabled={loading}
                >
                  <X size={16} />
                  Cancel
                </button>

                <button
                  type="submit"
                  className="settings-save-btn"
                  disabled={loading}
                >
                  <Save size={16} />
                  {loading ? "Saving..." : "Save Changes"}
                </button>
              </div>
            )}
          </form>
        </section>

        <section className="settings-card">
          <h2>Security</h2>

          <div className="settings-security">
            <div>
              <Lock size={20} />
              <div>
                <h3>Password</h3>
                <p>Keep your account secure.</p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push("/settings/change-password")}
            >
              Change Password
            </button>
          </div>
        </section>
      </main>

      <Footer />
    </>
  );
}
