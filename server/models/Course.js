const mongoose = require("mongoose");

const reviewSchema = new mongoose.Schema(
  {
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: true, trim: true },
    role: { type: String, default: "Student" },
    date: { type: String, required: true },
  },
  { _id: true }
);

const courseSchema = new mongoose.Schema(
  {
    code: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    instructor: { type: String, required: true, trim: true },
    department: { type: String, trim: true, default: "Computer Science" },
    description: { type: String, trim: true, default: "" },
    image: { type: String, default: "" },
    reviews: { type: [reviewSchema], default: [] },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Course", courseSchema);
