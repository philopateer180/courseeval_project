import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Register({ onRegister, onLogin }) {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    fullName: "",
    studentId: "",
    email: "",
    department: "Computer Science",
    role: "Student",
    password: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    const { name, value } = e.target;
    if (error) setError("");

    if (name === "studentId") {
      const digitsOnly = value.replace(/\D/g, "").slice(0, 7);
      setForm((prev) => ({ ...prev, studentId: digitsOnly }));
      return;
    }

    setForm((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.fullName.trim() || !form.email.trim() || !form.password) {
      setError("Please fill in all required fields.");
      return;
    }
    if (form.studentId && form.studentId.length > 7) {
      setError("University ID must be at most 7 digits.");
      return;
    }

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        fullName: form.fullName.trim(),
        studentId: form.studentId.trim(),
        email: form.email.trim(),
        department: (form.department || "Computer Science").trim(),
      };

      const res = await fetch(`${API_URL}/api/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Registration failed.");
        return;
      }

      const normalizedUser = data.user
        ? {
            ...data.user,
            id: data.user._id || data.user.id,
            _id: data.user._id || data.user.id,
          }
        : null;

      if (normalizedUser) {
        localStorage.setItem("cf_current_user", JSON.stringify(normalizedUser));
        if (onRegister) onRegister(normalizedUser);
        if (onLogin) onLogin(normalizedUser);
      }

      navigate("/courses", { replace: true });
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Create Account</h2>
      <p className="subtitle">Course Feedback &amp; Evaluation System</p>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>Full Name *</label>
          <input
            name="fullName"
            placeholder="Enter your full name"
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
            pattern="\d{1,7}"
            placeholder="e.g., 242****"
            value={form.studentId}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Email *</label>
          <input
            name="email"
            type="email"
            placeholder="you@university.edu"
            value={form.email}
            onChange={handleChange}
          />
        </div>

        <div className="form-group">
          <label>Department</label>
          <input
            name="department"
            placeholder="e.g., Computer Science"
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

        <div className="form-group">
          <label>Password *</label>
          <input
            name="password"
            type="password"
            placeholder="Create a password"
            value={form.password}
            onChange={handleChange}
          />
        </div>

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Registering..." : "Register"}
        </button>
      </form>

      <div className="switch-link">
        Already registered? <Link to="/login">Sign in</Link>
      </div>
    </div>
  );
}
