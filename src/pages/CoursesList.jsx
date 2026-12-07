import { useState } from "react";
import { Link } from "react-router-dom";
import SearchBar from "../SearchBar";
import CourseFormModal from "./CourseFormModal";

export default function CoursesList({
  courses,
  currentUser,
  onAddCourse,
  onUpdateCourse,
  onDeleteCourse,
  queue,
  onToggleQueue,
}) {
  const [query, setQuery] = useState("");
  const [department, setDepartment] = useState("All");
  const [modalOpen, setModalOpen] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);

  const isCoordinator = currentUser?.role === "Coordinator";
  const departments = [...new Set(courses.map((c) => c.department).filter(Boolean))];

  const filtered = courses.filter((course) => {
    const matchText =
      course.title.toLowerCase().includes(query.toLowerCase()) ||
      course.code.toLowerCase().includes(query.toLowerCase()) ||
      course.instructor.toLowerCase().includes(query.toLowerCase());
    const matchDept = department === "All" || course.department === department;
    return matchText && matchDept;
  });

  const handleDelete = (course) => {
    if (!isCoordinator) return;
    const cid = course._id || course.id;
    if (window.confirm(`Delete "${course.code} - ${course.title}"?`)) {
      onDeleteCourse(cid);
    }
  };

  return (
    <div style={{ maxWidth: "1040px", margin: "2.5rem auto", padding: "0 1rem" }}>
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: "1rem",
          flexWrap: "wrap",
          marginBottom: "1.25rem",
        }}
      >
        <div>
          <h2 style={{ fontSize: "1.75rem" }}>Courses</h2>
          <p className="subtitle" style={{ marginBottom: 0 }}>
            {isCoordinator
              ? "Manage courses or add courses to your evaluation queue"
              : "Browse courses or add courses to your evaluation queue"}
          </p>
        </div>

        {isCoordinator && (
          <button
            onClick={() => {
              setEditingCourse(null);
              setModalOpen(true);
            }}
            className="btn"
            style={{ width: "auto", padding: "0.7rem 1.35rem", marginTop: 0 }}
          >
            + Add Course
          </button>
        )}
      </div>

      <SearchBar
        query={query}
        setQuery={setQuery}
        department={department}
        setDepartment={setDepartment}
        departments={departments}
      />

      {filtered.length === 0 ? (
        <div className="auth-container" style={{ maxWidth: "100%", textAlign: "center" }}>
          <p className="subtitle" style={{ marginBottom: 0 }}>No courses found.</p>
        </div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(300px, 1fr))",
            gap: "1.25rem",
          }}
        >
          {filtered.map((course) => {
            const cid = course._id || course.id;
            const avg =
              course.reviews?.length > 0
                ? (
                    course.reviews.reduce((s, r) => s + r.rating, 0) /
                    course.reviews.length
                  ).toFixed(1)
                : "New";
            const inQueue = queue.some((item) => (item._id || item.id) === cid);

            return (
              <div
                key={cid}
                className="auth-container"
                style={{
                  maxWidth: "100%",
                  margin: 0,
                  padding: "1.4rem",
                  display: "flex",
                  flexDirection: "column",
                  justifyContent: "space-between",
                }}
              >
                <div>
                  <img
                    src={course.image}
                    alt={course.title}
                    style={{
                      width: "100%",
                      height: "155px",
                      objectFit: "cover",
                      borderRadius: "14px",
                      marginBottom: "0.9rem",
                    }}
                  />

                  <div
                    style={{
                      display: "flex",
                      justifyContent: "space-between",
                      alignItems: "center",
                      marginBottom: "0.4rem",
                    }}
                  >
                    <div>
                      <span className="badge" style={{ marginTop: 0 }}>
                        {course.code}
                      </span>
                    </div>
                    <span style={{ fontSize: "0.88rem", color: "#fbbf24" }}>
                      ★ {avg} ({course.reviews?.length || 0})
                    </span>
                  </div>

                  <h3 style={{ fontSize: "1.15rem", marginBottom: "0.25rem" }}>
                    {course.title}
                  </h3>
                  <p className="subtitle" style={{ marginBottom: "0.6rem", fontSize: "0.85rem" }}>
                    {course.instructor} • {course.department}
                  </p>
                  <p style={{ fontSize: "0.9rem", color: "var(--text-muted)", marginBottom: "1.1rem" }}>
                    {course.description}
                  </p>
                </div>

                <div>
                  <Link to={`/courses/${cid}`} className="btn" style={{ marginTop: 0 }}>
                    View &amp; Review
                  </Link>

                  <button
                    onClick={() => onToggleQueue(course)}
                    className="btn"
                    style={{
                      background: inQueue ? "rgba(99, 102, 241, 0.25)" : "var(--input-bg)",
                      border: "1px solid var(--glass-border)",
                      boxShadow: "none",
                    }}
                  >
                    {inQueue ? "Saved in Queue ✓" : "Add to Queue"}
                  </button>

                  {isCoordinator && (
                    <div
                      style={{
                        display: "grid",
                        gridTemplateColumns: "1fr 1fr",
                        gap: "0.6rem",
                        marginTop: "0.5rem",
                      }}
                    >
                      <button
                        onClick={() => {
                          setEditingCourse(course);
                          setModalOpen(true);
                        }}
                        className="btn"
                        style={{
                          marginTop: 0,
                          background: "var(--input-bg)",
                          border: "1px solid var(--glass-border)",
                          boxShadow: "none",
                        }}
                      >
                        Edit
                      </button>
                      <button
                        onClick={() => handleDelete(course)}
                        className="btn btn-danger"
                        style={{ marginTop: 0 }}
                      >
                        Delete
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {isCoordinator && (
        <CourseFormModal
          isOpen={modalOpen}
          onClose={() => setModalOpen(false)}
          onSave={editingCourse ? onUpdateCourse : onAddCourse}
          editingCourse={editingCourse}
          defaultDept={currentUser?.department}
        />
      )}
    </div>
  );
}
