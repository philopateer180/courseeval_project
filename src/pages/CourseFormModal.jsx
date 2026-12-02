import { useState, useEffect } from "react";

export default function CourseFormModal({
  isOpen,
  onClose,
  onSave,
  editingCourse,
  defaultDept,
}) {
  const [form, setForm] = useState({
    code: "",
    title: "",
    instructor: "",
    department: defaultDept || "Computer Science",
    description: "",
    image: "",
  });
  const [preview, setPreview] = useState("");
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (editingCourse) {
      setForm(editingCourse);
      setPreview(editingCourse.image || "");
    } else {
      setForm({
        code: "",
        title: "",
        instructor: "",
        department: defaultDept || "Computer Science",
        description: "",
        image: "",
      });
      setPreview("");
    }
    setError("");
    setSaving(false);
  }, [editingCourse, isOpen, defaultDept]);

  if (!isOpen) return null;

  const handleImageChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please choose a valid image file.");
      return;
    }

    const reader = new FileReader();
    reader.onloadend = () => {
      setPreview(reader.result);
      setForm((prev) => ({ ...prev, image: reader.result }));
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.code.trim() || !form.title.trim() || !form.instructor.trim()) {
      setError("Course Code, Title, and Instructor are required.");
      return;
    }

    setError("");
    setSaving(true);

    const payload = {
      ...form,
      code: form.code.trim().toUpperCase(),
      title: form.title.trim(),
      instructor: form.instructor.trim(),
      department: form.department.trim() || defaultDept || "Computer Science",
      description: form.description.trim(),
      image:
        preview ||
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80",
      reviews: editingCourse ? editingCourse.reviews : [],
    };

    if (editingCourse?._id || editingCourse?.id) {
      payload._id = editingCourse._id;
      payload.id = editingCourse._id || editingCourse.id;
    }

    try {
      await onSave(payload);
      onClose();
    } catch (err) {
      setError(err.message || "Failed to save course.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div
      style={{
        position: "fixed",
        inset: 0,
        background: "rgba(0, 0, 0, 0.72)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: "1rem",
        zIndex: 1000,
      }}
    >
      <div
        className="auth-container"
        style={{
          maxWidth: "480px",
          width: "100%",
          margin: 0,
          maxHeight: "90vh",
          overflowY: "auto",
        }}
      >
        <h2>{editingCourse ? "Update Course" : "Create Course"}</h2>
        <p className="subtitle">
          {editingCourse ? "Edit existing course record" : "Add a new course record"}
        </p>

        {error && <div className="error-banner">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label>Course Code *</label>
            <input
              placeholder="Code Of The Course"
              value={form.code}
              onChange={(e) => setForm({ ...form, code: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Course Title *</label>
            <input
              placeholder="Title Of The Course"
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Instructor *</label>
            <input
              placeholder="Instructor Name"
              value={form.instructor}
              onChange={(e) => setForm({ ...form, instructor: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Department</label>
            <input
              placeholder="Department Name"
              value={form.department}
              onChange={(e) => setForm({ ...form, department: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Description</label>
            <textarea
              rows="3"
              placeholder="Course Overview..."
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Upload Image &amp; Preview</label>
            <input type="file" accept="image/*" onChange={handleImageChange} />
            {preview && (
              <img
                src={preview}
                alt="Preview"
                style={{
                  width: "100%",
                  height: "145px",
                  objectFit: "cover",
                  borderRadius: "12px",
                  marginTop: "0.75rem",
                  border: "1px solid var(--glass-border)",
                }}
              />
            )}
          </div>

          <button type="submit" className="btn" disabled={saving}>
            {saving
              ? "Saving..."
              : editingCourse
              ? "Save Changes"
              : "Create Course"}
          </button>
          <button
            type="button"
            onClick={onClose}
            className="btn btn-danger"
            disabled={saving}
          >
            Cancel
          </button>
        </form>
      </div>
    </div>
  );
}
