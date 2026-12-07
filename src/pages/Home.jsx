import { Link } from "react-router-dom";

export default function Home({ courses = [], user }) {
  const safeCourses = Array.isArray(courses) ? courses : [];
  const totalReviews = safeCourses.reduce(
    (sum, c) => sum + (Array.isArray(c?.reviews) ? c.reviews.length : 0),
    0
  );

  return (
    <div style={{ maxWidth: "960px", margin: "2.5rem auto", padding: "0 1rem" }}>
      <div
        className="auth-container"
        style={{ maxWidth: "100%", textAlign: "center", marginBottom: "1.75rem" }}
      >
        <span className="badge">Anonymous MERN Evaluation Platform</span>
        <h2 style={{ marginTop: "0.75rem" }}>Course Feedback &amp; Evaluation System</h2>
        <p className="subtitle" style={{ maxWidth: "580px", margin: "0.5rem auto 1.5rem" }}>
          Submit anonymous course and instructor evaluations across mid-term and final workflows.
        </p>

        <div style={{ display: "flex", gap: "0.85rem", justifyContent: "center", flexWrap: "wrap" }}>
          <Link
            to="/courses"
            className="btn"
            style={{ width: "auto", padding: "0.75rem 1.5rem", marginTop: 0 }}
          >
            Explore Courses
          </Link>
          {!user && (
            <Link
              to="/register"
              className="btn btn-danger"
              style={{ width: "auto", padding: "0.75rem 1.5rem", marginTop: 0 }}
            >
              Create Account
            </Link>
          )}
        </div>
      </div>

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "1rem",
        }}
      >
        <div className="auth-container" style={{ maxWidth: "100%", margin: 0, textAlign: "center" }}>
          <h2>{safeCourses.length}</h2>
          <p className="subtitle" style={{ marginBottom: 0 }}>Courses Available</p>
        </div>
        <div className="auth-container" style={{ maxWidth: "100%", margin: 0, textAlign: "center" }}>
          <h2>{totalReviews}</h2>
          <p className="subtitle" style={{ marginBottom: 0 }}>Total Evaluations</p>
        </div>
        <div className="auth-container" style={{ maxWidth: "100%", margin: 0, textAlign: "center" }}>
          <h2>100%</h2>
          <p className="subtitle" style={{ marginBottom: 0 }}>Anonymous Feedback</p>
        </div>
      </div>
    </div>
  );
}
