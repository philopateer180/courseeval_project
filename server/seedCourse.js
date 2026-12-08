require("dotenv").config();
const mongoose = require("mongoose");
const Course = require("./models/Course");
const Review = require("./models/Review");

const seedData = [
  {
    code: "CS 309",
    title: "System Analysis and Design",
    instructor: "Dr. Hassan",
    department: "Computer Science",
    description:
      "Covers SDLC, UML modeling, requirements engineering, and full-stack system architecture.",
    image:
      "https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=600&q=80",
    reviews: [
      {
        rating: 5,
        comment: "Very practical course with clear project milestones.",
        role: "Student",
        date: "20-11-2026",
      },
      {
        rating: 4,
        comment: "Great labs, would love more time for Week 3 APIs.",
        role: "Student",
        date: "30-11-2026",
      },
    ],
  },
  {
    code: "CS 307",
    title: "Database Management Systems",
    instructor: "Dr. Hatem",
    department: "Information Systems",
    description:
      "Relational modeling, SQL optimization, transactions, and NoSQL document stores.",
    image:
      "https://images.unsplash.com/photo-1544383835-bda2bc66a55d?w=600&q=80",
    reviews: [
      {
        rating: 5,
        comment: "MongoDB aggregation pipelines explanation was super helpful.",
        role: "Student",
        date: "01-12-2026",
      },
    ],
  },
  {
    code: "CS 305",
    title: "Algorithms",
    instructor: "Dr. Rasha",
    department: "Computer Science",
    description:
      "Covers algorithm design paradigms, sorting, graph algorithms, dynamic programming, and time/space complexity analysis.",
    image:
      "https://images.unsplash.com/photo-1509228468518-180dd4864904?w=600&q=80",
    reviews: [
      {
        rating: 4,
        comment:
          "Strong coverage of sorting and recursion. Adding a few more step-by-step walkthroughs for dynamic programming would make it even better.",
        role: "Student",
        date: "01-12-2026",
      },
    ],
  },
  {
    code: "CS 302",
    title: "Digital Logic Design",
    instructor: "Dr. Sameh",
    department: "Computer Science",
    description: "Focuses on Boolean algebra, logic gates, and logic circuits.",
    image:
      "https://images.unsplash.com/photo-1518770660439-4636190af475?w=600&q=80",
    reviews: [],
  },
  {
    code: "CS 304",
    title: "Computer Graphics",
    instructor: "Dr. Gayar",
    department: "Computer Science",
    description:
      "Explores 2D/3D transformations, rendering pipelines, shading, lighting models, and interactive graphics programming.",
    image:
      "https://images.unsplash.com/photo-1550745165-9bc0b252726f?w=600&q=80",
    reviews: [],
  },
];

async function runSeed() {
  try {
    if (!process.env.MONGODB_URI) {
      throw new Error("MONGODB_URI is missing in .env");
    }

    await mongoose.connect(process.env.MONGODB_URI);
    console.log("Connected to MongoDB -> database:", mongoose.connection.name);

    await Review.deleteMany({});
    await Course.deleteMany({});

    let totalReviewsInserted = 0;

    for (const item of seedData) {
      const { reviews, ...courseFields } = item;
      const createdCourse = await Course.create(courseFields);

      if (Array.isArray(reviews) && reviews.length > 0) {
        const reviewDocs = reviews.map((rev) => ({
          ...rev,
          courseId: createdCourse._id,
        }));
        await Review.insertMany(reviewDocs);
        totalReviewsInserted += reviewDocs.length;
      }
    }

    console.log(
      `Seed complete: ${seedData.length} courses and ${totalReviewsInserted} reviews inserted.`
    );
  } catch (err) {
    console.error("Seed error:", err);
  } finally {
    await mongoose.disconnect();
    process.exit(0);
  }
}

runSeed();
