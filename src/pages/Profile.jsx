import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Profile({ user, onUpdateUser, onLogout }) {
  const navigate = useNavigate();
  const [editing, setEditing] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [form, setForm] = useState({
    fullName: "",
    studentId: "",
    department: "",
    role: "Student",
  });

  useEffect(() => {
    if (user) {
      setForm({
        fullName: user.fullName || "",
        studentId: user.studentId || "",
        department: user.department || "",
        role: user.role || "Student",
      });
    }
  }, [user]);

  if (!user) {
    return (
      <div className="auth-container">
        <h2>No Active Session</h2>
        <p className="subtitle">Please sign in to view your profile details.</p>
        <Link to="/login" className="btn">
          Go to Login
        </Link>
      </div>
    );
  }

  const initials = (user.fullName || "?")
    .trim()
    .split(/\s+/)
    .map((part) => part[0])
    .join("")
    .toUpperCase()
    .slice(0, 2);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (error) setError("");
    if (message) setMessage("");

    if (name === "studentId") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 7);
      setForm((prev) => ({ ...prev, studentId: digitsOnly }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleCancel = () => {
    setForm({
      fullName: user.fullName || "",
      studentId: user.studentId || "",
      department: user.department || "",
      role: user.role || "Student",
    });
    setError("");
    setMessage("");
    setEditing(false);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim()) {
      setError("Full name is required.");
      return;
    }

    setSaving(true);
    setError("");
    setMessage("");

    try {
      const res = await fetch(`${API_URL}/api/auth/profile`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          id: user._id || user.id,
          email: user.email,
          ...form,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Failed to update profile.");
        return;
      }

      const normalized = {
        ...data.user,
        id: data.user._id || data.user.id,
        _id: data.user._id || data.user.id,
      };
      localStorage.setItem("cf_current_user", JSON.stringify(normalized));
      if (onUpdateUser) onUpdateUser(normalized);
      setMessage("Profile updated.");
      setEditing(false);
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = () => {
    onLogout();
    navigate("/login");
  };

  return (
    <div className="auth-container">
      <div className="profile-header">
        <div className="avatar">{initials}</div>
        <div>
          <h2>{user.fullName}</h2>
          <span className="badge">{user.role}</span>
        </div>
      </div>

      {error && <div className="error-banner">{error}</div>}
      {message && <div className="success-banner">{message}</div>}

      {!editing ? (
        <>
          <div className="profile-details">
            <div className="profile-row">
              <span className="profile-label">University ID</span>
              <span className="profile-value">{user.studentId || "—"}</span>
            </div>
            <div className="profile-row">
              <span className="profile-label">Email</span>
              <span className="profile-value">{user.email}</span>
            </div>
            <div className="profile-row">
              <span className="profile-label">Department</span>
              <span className="profile-value">{user.department || "General"}</span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setMessage("");
              setEditing(true);
            }}
            className="btn"
          >
            Edit Profile
          </button>
        </>
      ) : (
        <form onSubmit={handleSave}>
          <div className="form-group">
            <label>Full Name *</label>
            <input
              name="fullName"
              value={form.fullName}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>University ID (Max 7 digits)</label>
            <input
              name="studentId"
              type="text"
              inputMode="numeric"
              maxLength={7}
              value={form.studentId}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Department</label>
            <input
              name="department"
              value={form.department}
              onChange={handleChange}
            />
          </div>

          <div className="form-group">
            <label>Role</label>
            <select name="role" value={form.role} onChange={handleChange}>
              <option value="Student">Student</option>
              <option value="Instructor">Instructor</option>
              <option value="Coordinator">Course Coordinator</option>
            </select>
          </div>

          <button type="submit" className="btn" disabled={saving}>
            {saving ? "Saving..." : "Save Changes"}
          </button>
          <button
            type="button"
            onClick={handleCancel}
            className="btn btn-secondary"
            disabled={saving}
          >
            Cancel
          </button>
        </form>
      )}

      <button onClick={handleSignOut} className="btn btn-danger">
        Sign Out
      </button>
    </div>
  );
}
