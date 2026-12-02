const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    studentId: { type: String, trim: true, maxlength: 7, default: "" },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    department: { type: String, trim: true, default: "" },
    role: {
      type: String,
      enum: ["Student", "Instructor", "Coordinator"],
      default: "Student",
    },
    password: { type: String, required: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model("User", userSchema);
