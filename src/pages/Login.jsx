import { useState, useEffect } from "react";
import { useNavigate, useLocation, Link } from "react-router-dom";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function Login({ onLogin }) {
  const navigate = useNavigate();
  const location = useLocation();

  const [studentId, setStudentId] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (location.state?.authMessage) {
      setError(location.state.authMessage);
    }
  }, [location.state]);

  const handleStudentIdChange = (e) => {
    if (error) setError("");
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 7);
    setStudentId(digitsOnly);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (error) setError("");

    if (!email.trim() || !password) {
      setError("Please enter your email and password.");
      return;
    }

    setSubmitting(true);

    try {
      const res = await fetch(`${API_URL}/api/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          studentId: studentId.trim(),
          email: email.trim(),
          password,
        }),
      });
      const data = await res.json();

      if (!res.ok) {
        setError(data.message || "Invalid University ID, email, or password.");
        return;
      }

      const normalizedUser = { ...data.user, id: data.user._id || data.user.id };
      localStorage.setItem("cf_current_user", JSON.stringify(normalizedUser));
      if (onLogin) onLogin(normalizedUser);

      const redirectTo = location.state?.from || "/profile";
      navigate(redirectTo, { replace: true });
    } catch {
      setError("Unable to reach the server.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <h2>Sign In</h2>
      <p className="subtitle">Access your course evaluation account</p>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit}>
        <div className="form-group">
          <label>University ID</label>
          <input
            type="text"
            inputMode="numeric"
            maxLength={7}
            placeholder="Enter your University ID"
            value={studentId}
            onChange={handleStudentIdChange}
          />
        </div>
        <div className="form-group">
          <label>Email</label>
          <input
            type="email"
            placeholder="you@university.edu"
            value={email}
            onChange={(e) => {
              if (error) setError("");
              setEmail(e.target.value);
            }}
          />
        </div>

        <div className="form-group">
          <label>Password</label>
          <input
            type="password"
            placeholder="Enter your Password"
            value={password}
            onChange={(e) => {
              if (error) setError("");
              setPassword(e.target.value);
            }}
          />
        </div>

        <button type="submit" className="btn" disabled={submitting}>
          {submitting ? "Signing in..." : "Login"}
        </button>
      </form>

      <div className="switch-link">
        Need an account? <Link to="/register">Create one</Link>
      </div>
    </div>
  );
}
