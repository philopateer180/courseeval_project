require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");

const User = require("./models/user");
const Course = require("./models/Course");
const Review = require("./models/Review");

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json({ limit: "10mb" }));

function isCoordinatorRequest(req) {
  const role = req.body?.role || req.headers["x-user-role"];
  return role === "Coordinator";
}

async function attachReviewsToCourses(courses) {
  const courseList = Array.isArray(courses) ? courses : [courses];
  const courseIds = courseList.map((c) => c._id);

  const allReviews = await Review.find({ courseId: { $in: courseIds } }).sort({
    createdAt: -1,
  });

  const reviewsByCourse = new Map();
  for (const rev of allReviews) {
    const key = String(rev.courseId);
    if (!reviewsByCourse.has(key)) {
      reviewsByCourse.set(key, []);
    }
    reviewsByCourse.get(key).push(rev);
  }

  return courseList.map((course) => {
    const obj = course.toObject ? course.toObject() : course;
    return {
      ...obj,
      reviews: reviewsByCourse.get(String(obj._id)) || [],
    };
  });
}
app.post("/api/auth/register", async (req, res) => {
  try {
    const { fullName, studentId, email, department, role, password } = req.body;

    if (!fullName?.trim() || !email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: "Full name, email, and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res
        .status(409)
        .json({ message: "An account with this email already exists." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const createdUser = await User.create({
      fullName: fullName.trim(),
      studentId: studentId ? String(studentId).trim() : "",
      email: normalizedEmail,
      department: (department || "Computer Science").trim(),
      role: role || "Student",
      password: hashedPassword,
    });

    const userObj = createdUser.toObject();
    delete userObj.password;

    return res.status(201).json({ user: userObj });
  } catch (err) {
    console.error("POST /api/auth/register error:", err);
    if (err.name === "ValidationError") {
      return res.status(400).json({ message: err.message });
    }
    if (err.code === 11000) {
      return res
        .status(409)
        .json({ message: "Duplicate email or student ID." });
    }
    return res
      .status(500)
      .json({ message: "Server error during registration." });
  }
});

app.post("/api/auth/login", async (req, res) => {
  try {
    const { email, studentId, password } = req.body;
    if (!email?.trim() || !password) {
      return res
        .status(400)
        .json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (
      studentId?.trim() &&
      user.studentId &&
      user.studentId !== studentId.trim()
    ) {
      return res
        .status(401)
        .json({ message: "University ID does not match this account." });
    }

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    const userObj = user.toObject();
    delete userObj.password;

    return res.json({ user: userObj });
  } catch (err) {
    console.error("POST /api/auth/login error:", err);
    return res.status(500).json({ message: "Server error during login." });
  }
});

app.patch("/api/auth/profile", async (req, res) => {
  try {
    const { userId, id, email, fullName, studentId, department, role } = req.body;
    const resolvedId = userId || id;

    const filter = resolvedId
      ? { _id: resolvedId }
      : email
      ? { email: email.toLowerCase().trim() }
      : null;

    if (!filter) {
      return res
        .status(400)
        .json({ message: "User identifier is required to update profile." });
    }

    const updates = {};
    if (fullName !== undefined) updates.fullName = String(fullName).trim();
    if (studentId !== undefined) updates.studentId = String(studentId).trim();
    if (department !== undefined) updates.department = String(department).trim();
    if (role !== undefined) updates.role = role;

    const updated = await User.findOneAndUpdate(
      filter,
      { $set: updates },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "User not found." });
    }

    const userObj = updated.toObject();
    delete userObj.password;

    return res.json({ user: userObj });
  } catch (err) {
    console.error("PATCH /api/auth/profile error:", err);
    return res.status(500).json({ message: "Failed to update profile." });
  }
});
app.get("/api/courses", async (req, res) => {
  try {
    const courses = await Course.find().sort({ createdAt: -1 });
    const hydratedCourses = await attachReviewsToCourses(courses);
    return res.json({ courses: hydratedCourses });
  } catch (err) {
    console.error("GET /api/courses error:", err);
    return res.status(500).json({ message: "Failed to fetch courses." });
  }
});

app.post("/api/courses", async (req, res) => {
  try {
    if (!isCoordinatorRequest(req)) {
      return res
        .status(403)
        .json({ message: "Only Course Coordinators can add courses." });
    }

    const { code, title, instructor, department, description, image } = req.body;
    if (!code?.trim() || !title?.trim() || !instructor?.trim()) {
      return res
        .status(400)
        .json({ message: "Course Code, Title, and Instructor are required." });
    }

    const created = await Course.create({
      code: code.trim(),
      title: title.trim(),
      instructor: instructor.trim(),
      department: (department || "Computer Science").trim(),
      description: (description || "").trim(),
      image:
        image ||
        "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80",
    });

    return res
      .status(201)
      .json({ course: { ...created.toObject(), reviews: [] } });
  } catch (err) {
    console.error("POST /api/courses error:", err);
    return res.status(500).json({ message: "Failed to create course." });
  }
});

app.put("/api/courses/:id", async (req, res) => {
  try {
    if (!isCoordinatorRequest(req)) {
      return res
        .status(403)
        .json({ message: "Only Course Coordinators can update courses." });
    }

    const { code, title, instructor, department, description, image } = req.body;
    if (!code?.trim() || !title?.trim() || !instructor?.trim()) {
      return res
        .status(400)
        .json({ message: "Course Code, Title, and Instructor are required." });
    }

    const updated = await Course.findByIdAndUpdate(
      req.params.id,
      {
        $set: {
          code: code.trim(),
          title: title.trim(),
          instructor: instructor.trim(),
          department: (department || "Computer Science").trim(),
          description: (description || "").trim(),
          ...(image ? { image } : {}),
        },
      },
      { new: true, runValidators: true }
    );

    if (!updated) {
      return res.status(404).json({ message: "Course not found." });
    }

    const [hydrated] = await attachReviewsToCourses(updated);
    return res.json({ course: hydrated });
  } catch (err) {
    console.error("PUT /api/courses/:id error:", err);
    return res.status(500).json({ message: "Failed to update course." });
  }
});

app.delete("/api/courses/:id", async (req, res) => {
  try {
    if (!isCoordinatorRequest(req)) {
      return res
        .status(403)
        .json({ message: "Only Course Coordinators can delete courses." });
    }

    const deleted = await Course.findByIdAndDelete(req.params.id);
    if (!deleted) {
      return res.status(404).json({ message: "Course not found." });
    }
    await Review.deleteMany({ courseId: deleted._id });
    return res.json({ message: "Course and its reviews deleted." });
  } catch (err) {
    console.error("DELETE /api/courses/:id error:", err);
    return res.status(500).json({ message: "Failed to delete course." });
  }
});

app.post("/api/courses/:id/reviews", async (req, res) => {
  try {
    const { rating, comment, role, date } = req.body;
    if (!comment || !comment.trim()) {
      return res
        .status(400)
        .json({ message: "Please enter your evaluation comment." });
    }

    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found." });
    }

    const today =
      date || new Date().toLocaleDateString("en-GB").replace(/\//g, "-");

    await Review.create({
      courseId: course._id,
      rating: Number(rating) || 5,
      comment: comment.trim(),
      role: role || "Student",
      date: today,
    });

    const [hydrated] = await attachReviewsToCourses(course);
    return res.status(201).json({ course: hydrated });
  } catch (err) {
    console.error("POST /api/courses/:id/reviews error:", err);
    return res.status(500).json({ message: "Failed to submit review." });
  }
});

// ---------------- DB & SERVER STARTUP ----------------

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("Connected to MongoDB -> database:", mongoose.connection.name);
    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error("MongoDB connection error:", err);
  });
