export default function SearchBar({
  query,
  setQuery,
  department,
  setDepartment,
  departments = [],
}) {
  return (
    <div
      className="auth-container"
      style={{
        maxWidth: "100%",
        margin: "0 0 1.5rem 0",
        padding: "1rem 1.25rem",
      }}
    >
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
          gap: "0.9rem",
          alignItems: "end",
        }}
      >
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Search Courses</label>
          <input
            type="text"
            placeholder="Search by code, title, or instructor..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </div>

        <div className="form-group" style={{ marginBottom: 0 }}>
          <label>Department</label>
          <select
            value={department}
            onChange={(e) => setDepartment(e.target.value)}
          >
            <option value="All">All Departments</option>
            {departments.map((dept) => (
              <option key={dept} value={dept}>
                {dept}
              </option>
            ))}
          </select>
        </div>

        {(query || department !== "All") && (
          <div>
            <button
              type="button"
              onClick={() => {
                setQuery("");
                setDepartment("All");
              }}
              className="btn btn-danger"
              style={{ marginTop: 0, padding: "0.65rem 1rem" }}
            >
              Clear Filters
            </button>
          </div>
        )}
      </div>
    </div>
  );
}