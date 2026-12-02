import { useState } from "react";

export default function ReviewsSection({ reviews, onAddReview }) {
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!comment.trim()) {
      setError("Please enter your evaluation comment.");
      return;
    }

    onAddReview({ rating: Number(rating), comment: comment.trim() });
    setComment("");
    setRating(5);
    setError("");
  };

  return (
    <div style={{ marginTop: "1.5rem" }}>
      <h3 style={{ fontSize: "1.2rem", marginBottom: "0.25rem" }}>
        Reviews &amp; Ratings ({reviews.length})
      </h3>
      <p className="subtitle" style={{ marginBottom: "1rem" }}>
        Feedback is displayed anonymously
      </p>

      {error && <div className="error-banner">{error}</div>}

      <form onSubmit={handleSubmit} style={{ marginBottom: "1.5rem" }}>
        <div className="form-group">
          <label>Rating</label>
          <select value={rating} onChange={(e) => setRating(e.target.value)}>
            <option value={5}>5 - Excellent</option>
            <option value={4}>4 - Very Good</option>
            <option value={3}>3 - Good</option>
            <option value={2}>2 - Fair</option>
            <option value={1}>1 - Poor</option>
          </select>
        </div>
        

        <div className="form-group">
          <label>Comment</label>
          <textarea
            rows="3"
            placeholder="Write your feedback about this course..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
          />
        </div>

        <button type="submit" className="btn">
          Submit Review
        </button>
      </form>

      <div style={{ display: "flex", flexDirection: "column", gap: "0.75rem" }}>
        {reviews.map((rev) => (
          <div key={rev.id} className="profile-row" style={{ flexDirection: "column", alignItems: "flex-start", gap: "0.35rem" }}>
            <div style={{ width: "100%", display: "flex", justifyContent: "space-between", fontSize: "0.82rem", color: "var(--text-muted)" }}>
              <span style={{ color: "#fbbf24" }}>{"★".repeat(rev.rating)} ({rev.rating}/5)</span>
              <span>{rev.date}</span>
            </div>
            <p className="profile-value" style={{ fontWeight: 400 }}>{rev.comment}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
