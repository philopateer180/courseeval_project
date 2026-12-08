import { useParams, Link } from "react-router-dom";
import ReviewsSection from "./ReviewsSection";

export default function CourseDetails({
  courses,
  onAddReview,
  queue,
  onToggleQueue,
  user,
  currentUser,
}) {
  const { id } = useParams();
  const activeUser = user || currentUser;
  const course = courses.find((c) => (c._id || c.id) === id);

  if (!course) {
    return (
      <div className="auth-container" style={{ textAlign: "center" }}>
        <h2>Course Not Found</h2>
        <Link to="/courses" className="btn">
          Back to Courses
        </Link>
      </div>
    );
  }

  const cid = course._id || course.id;
  const inQueue = queue.some((item) => (item._id || item.id) === cid);

  return (
    <div style={{ maxWidth: "740px", margin: "2.5rem auto", padding: "0 1rem" }}>
      <div className="auth-container" style={{ maxWidth: "100%", margin: 0 }}>
        <img
          src={course.image}
          alt={course.title}
          style={{
            width: "100%",
            height: "220px",
            objectFit: "cover",
            borderRadius: "16px",
            marginBottom: "1rem",
          }}
        />

        <span className="badge">
          {course.code} • {course.department}
        </span>
        <h2 style={{ marginTop: "0.6rem" }}>{course.title}</h2>
        <p className="subtitle" style={{ marginBottom: "0.75rem" }}>
          Instructor: {course.instructor}
        </p>
        <p style={{ color: "var(--text-main)", marginBottom: "1.25rem" }}>
          {course.description}
        </p>

        <div style={{ display: "flex", gap: "0.75rem", flexWrap: "wrap" }}>
          <button
            onClick={() => onToggleQueue(course)}
            className="btn"
            style={{ width: "auto", padding: "0.65rem 1.25rem", marginTop: 0 }}
          >
            {inQueue ? "Remove from Queue" : "Add to Queue"}
          </button>
          <Link
            to="/courses"
            className="btn btn-danger"
            style={{ width: "auto", padding: "0.65rem 1.25rem", marginTop: 0 }}
          >
            Back to List
          </Link>
        </div>

        <hr
          style={{
            border: "none",
            borderTop: "1px solid var(--glass-border)",
            margin: "1.5rem 0",
          }}
        />

        <ReviewsSection
          reviews={course.reviews || []}
          onAddReview={(review) => onAddReview(cid, review)}
          user={activeUser}
          currentUser={activeUser}
        />
      </div>
    </div>
  );
}
