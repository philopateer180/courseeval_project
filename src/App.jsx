import { useState, useEffect, useCallback } from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import CoursesList from "./pages/CoursesList";
import CourseDetails from "./pages/CourseDetails";
import QueuePage from "./pages/QueuePage";
import { initialCourses } from "./pages/mockCourses";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";
const USER_STORAGE_KEY = "cf_current_user";
const QUEUE_STORAGE_KEY = "cf_course_queue";

const normalizeUser = (user) =>
  user && typeof user === "object"
    ? { ...user, id: user._id || user.id, _id: user._id || user.id }
    : null;

const normalizeCourse = (course) => ({
  ...course,
  id: course._id || course.id,
  _id: course._id || course.id,
});

function readStoredUser() {
  try {
    const raw = localStorage.getItem(USER_STORAGE_KEY);
    return raw ? normalizeUser(JSON.parse(raw)) : null;
  } catch {
    return null;
  }
}

function readStoredQueue() {
  try {
    const raw = localStorage.getItem(QUEUE_STORAGE_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed.map(normalizeCourse) : [];
  } catch {
    return [];
  }
}

export default function App() {
  const [currentUser, setCurrentUser] = useState(readStoredUser);
  const [courses, setCourses] = useState([]);
  const [loadingCourses, setLoadingCourses] = useState(true);
  const [queue, setQueue] = useState(readStoredQueue);

  const loadCourses = useCallback(async () => {
    setLoadingCourses(true);
    try {
      const res = await fetch(`${API_URL}/api/courses`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.courses)) {
        setCourses(data.courses.map(normalizeCourse));
      } else {
        setCourses(initialCourses.map(normalizeCourse));
      }
    } catch (err) {
      console.error("Failed to load courses:", err);
      setCourses(initialCourses.map(normalizeCourse));
    } finally {
      setLoadingCourses(false);
    }
  }, []);

  useEffect(() => {
    loadCourses();
  }, [loadCourses]);

  useEffect(() => {
    try {
      localStorage.setItem(QUEUE_STORAGE_KEY, JSON.stringify(queue));
    } catch {
      // Ignore storage errors
    }
  }, [queue]);

  const handleSetUser = useCallback((userData) => {
    if (!userData) {
      localStorage.removeItem(USER_STORAGE_KEY);
      setCurrentUser(null);
      return;
    }
    const normalized = normalizeUser(userData);
    localStorage.setItem(USER_STORAGE_KEY, JSON.stringify(normalized));
    setCurrentUser(normalized);
  }, []);

  const handleLogout = useCallback(() => {
    handleSetUser(null);
  }, [handleSetUser]);

  const handleAddCourse = async (newCourse) => {
    const res = await fetch(`${API_URL}/api/courses`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": currentUser?.role || "",
      },
      body: JSON.stringify({
        ...newCourse,
        role: currentUser?.role || "",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to create course.");
    }
    if (data.course) {
      setCourses((prev) => [normalizeCourse(data.course), ...prev]);
    }
  };

  const handleUpdateCourse = async (updatedCourse) => {
    const courseId = updatedCourse._id || updatedCourse.id;
    const res = await fetch(`${API_URL}/api/courses/${courseId}`, {
      method: "PUT",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": currentUser?.role || "",
      },
      body: JSON.stringify({
        ...updatedCourse,
        role: currentUser?.role || "",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      throw new Error(data.message || "Failed to update course.");
    }
    if (data.course) {
      const normalized = normalizeCourse(data.course);
      setCourses((prev) => prev.map((c) => (c.id === normalized.id ? normalized : c)));
      setQueue((prev) => prev.map((item) => (item.id === normalized.id ? normalized : item)));
    }
  };

  const handleDeleteCourse = async (courseId) => {
    const res = await fetch(`${API_URL}/api/courses/${courseId}`, {
      method: "DELETE",
      headers: {
        "Content-Type": "application/json",
        "x-user-role": currentUser?.role || "",
      },
      body: JSON.stringify({ role: currentUser?.role || "" }),
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      alert(data.message || "Failed to delete course.");
      return;
    }
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    setQueue((prev) => prev.filter((item) => item.id !== courseId));
  };

  const handleAddReview = async (courseId, review) => {
    if (!currentUser) {
      alert("Please sign in to submit a review.");
      return;
    }

    const userId = currentUser._id || currentUser.id;
    const res = await fetch(`${API_URL}/api/courses/${courseId}/reviews`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-user-id": userId || "",
      },
      body: JSON.stringify({
        ...review,
        userId,
        email: currentUser.email,
        role: currentUser.role || "Student",
      }),
    });
    const data = await res.json();
    if (!res.ok) {
      alert(data.message || "Failed to submit review.");
      return;
    }
    if (data.course) {
      const normalized = normalizeCourse(data.course);
      setCourses((prev) => prev.map((c) => (c.id === normalized.id ? normalized : c)));
    }
  };

  const handleToggleQueue = (course) => {
    const courseId = course._id || course.id;
    const exists = queue.some((item) => item.id === courseId);
    if (exists) {
      setQueue((prev) => prev.filter((item) => item.id !== courseId));
    } else {
      setQueue((prev) => [...prev, normalizeCourse(course)]);
    }
  };

  return (
    <BrowserRouter>
      <div className="app-shell">
        <nav className="navbar">
          <NavLink to="/" className="nav-brand" style={{ textDecoration: "none" }}>
            CourseEval
          </NavLink>
          <div className="nav-links">
            <NavLink to="/" end className="nav-link">
              Home
            </NavLink>
            <NavLink to="/courses" className="nav-link">
              Courses
            </NavLink>
            <NavLink to="/queue" className="nav-link">
              Queue ({queue.length})
            </NavLink>

            {currentUser ? (
              <>
                <NavLink to="/profile" className="nav-link">
                  {currentUser.fullName || "Profile"}
                </NavLink>
                <button type="button" onClick={handleLogout} className="nav-logout">
                  Logout
                </button>
              </>
            ) : (
              <>
                <NavLink to="/register" className="nav-link">
                  Register
                </NavLink>
                <NavLink to="/login" className="nav-link">
                  Login
                </NavLink>
              </>
            )}
          </div>
        </nav>

        <Routes>
          <Route path="/" element={<Home courses={courses} user={currentUser} />} />
          <Route
            path="/courses"
            element={
              loadingCourses ? (
                <div className="auth-container" style={{ textAlign: "center" }}>
                  <p className="subtitle" style={{ marginBottom: 0 }}>
                    Loading courses...
                  </p>
                </div>
              ) : (
                <CoursesList
                  courses={courses}
                  currentUser={currentUser}
                  user={currentUser}
                  onAddCourse={handleAddCourse}
                  onUpdateCourse={handleUpdateCourse}
                  onDeleteCourse={handleDeleteCourse}
                  queue={queue}
                  onToggleQueue={handleToggleQueue}
                />
              )
            }
          />
          <Route
            path="/courses/:id"
            element={
              <CourseDetails
                courses={courses}
                onAddReview={handleAddReview}
                queue={queue}
                onToggleQueue={handleToggleQueue}
                user={currentUser}
                currentUser={currentUser}
              />
            }
          />
          <Route
            path="/queue"
            element={
              <QueuePage
                queue={queue}
                onRemove={(id) => setQueue((prev) => prev.filter((i) => i.id !== id))}
                onClear={() => setQueue([])}
              />
            }
          />
          <Route
            path="/register"
            element={<Register onRegister={handleSetUser} onLogin={handleSetUser} />}
          />
          <Route
            path="/login"
            element={<Login onLogin={handleSetUser} onUpdateUser={handleSetUser} />}
          />
          <Route
            path="/profile"
            element={
              <Profile
                user={currentUser}
                onUpdateUser={handleSetUser}
                onLogout={handleLogout}
              />
            }
          />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
    </BrowserRouter>
  );
}
