import { Link } from "react-router-dom";

export default function QueuePage({ queue, onRemove, onClear }) {
  return (
    <div style={{ maxWidth: "740px", margin: "2.5rem auto", padding: "0 1rem" }}>
      <div className="auth-container" style={{ maxWidth: "100%", margin: 0 }}>
        <h2 style={{ textAlign: "center" }}>Selected Courses Queue</h2>
        <p className="subtitle" style={{ textAlign: "center" }}>
          Review or remove selected courses ({queue.length})
        </p>

        {queue.length === 0 ? (
          <div style={{ textAlign: "center", padding: "1.5rem 0" }}>
            <p className="subtitle">No courses in your queue yet.</p>
            <Link to="/courses" className="btn" style={{ width: "auto", padding: "0.65rem 1.4rem" }}>
              Browse Courses
            </Link>
          </div>
        ) : (
          <>
            <div style={{ display: "flex", flexDirection: "column", gap: "0.85rem" }}>
              {queue.map((item) => {
                const cid = item._id || item.id;
                return (
                  <div
                    key={cid}
                    className="profile-row"
                    style={{ justifyContent: "space-between", flexWrap: "wrap", gap: "0.75rem" }}
                  >
                    <div>
                      <div className="profile-value">
                        {item.code} — {item.title}
                      </div>
                      <div className="profile-label">{item.instructor}</div>
                    </div>

                    <div style={{ display: "flex", gap: "0.5rem", alignItems: "center" }}>
                      <Link
                        to={`/courses/${cid}`}
                        className="btn"
                        style={{
                          width: "auto",
                          marginTop: 0,
                          padding: "0.5rem 1rem",
                          fontSize: "0.88rem",
                        }}
                      >
                        Review
                      </Link>
                      <button
                        type="button"
                        onClick={() => onRemove(cid)}
                        className="btn btn-danger"
                        style={{
                          width: "auto",
                          marginTop: 0,
                          padding: "0.5rem 1rem",
                          fontSize: "0.88rem",
                        }}
                      >
                        Remove
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>

            {onClear && (
              <button
                type="button"
                onClick={onClear}
                className="btn btn-danger"
                style={{ marginTop: "1.25rem" }}
              >
                Clear Queue
              </button>
            )}
          </>
        )}
      </div>
    </div>
  );
}
