/**import { useState } from "react";
import { BrowserRouter, Routes, Route, NavLink, Navigate } from "react-router-dom";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import "./App.css";

export default function App() {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("cf_users");
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("cf_current_user");
    return saved ? JSON.parse(saved) : null;
  });

  const handleRegister = (newUser) => {
    const updated = [...users, newUser];
    setUsers(updated);
    localStorage.setItem("cf_users", JSON.stringify(updated));
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("cf_current_user");
  };

  return (
    <BrowserRouter>
      <nav className="navbar">
        <div className="nav-brand">CourseEval</div>
        <div className="nav-links">
          <NavLink to="/register" className="nav-link">
            Register
          </NavLink>
          <NavLink to="/login" className="nav-link">
            Login
          </NavLink>
          <NavLink to="/profile" className="nav-link">
            Profile
          </NavLink>
          {currentUser && (
            <button onClick={handleLogout} className="nav-logout">
              Logout
            </button>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Navigate to="/register" replace />} />
        <Route path="/register" element={<Register users={users} onRegister={handleRegister} />} />
        <Route path="/login" element={<Login users={users} onLogin={setCurrentUser} />} />
        <Route path="/profile" element={<Profile user={currentUser} onLogout={handleLogout} />} />
      </Routes>
    </BrowserRouter>
  );
}*/
import { useState, useEffect } from "react";
import { BrowserRouter, Routes, Route, NavLink } from "react-router-dom";
import { initialCourses } from "./pages/mockCourses";
import Register from "./pages/Register";
import Login from "./pages/Login";
import Profile from "./pages/Profile";
import Home from "./pages/Home";
import CoursesList from "./pages/CoursesList";
import CourseDetails from "./pages/CourseDetails";
import QueuePage from "./pages/QueuePage";
import "./App.css";

export default function App() {
  const [users, setUsers] = useState(() => {
    const saved = localStorage.getItem("cf_users");
    return saved ? JSON.parse(saved) : [];
  });

  const [currentUser, setCurrentUser] = useState(() => {
    const saved = localStorage.getItem("cf_current_user");
    return saved ? JSON.parse(saved) : null;
  });

  const [courses, setCourses] = useState(() => {
    const saved = localStorage.getItem("cf_courses");
    return saved ? JSON.parse(saved) : initialCourses;
  });

  const [queue, setQueue] = useState(() => {
    const saved = localStorage.getItem("cf_queue");
    return saved ? JSON.parse(saved) : [];
  });

  useEffect(() => {
    localStorage.setItem("cf_users", JSON.stringify(users));
  }, [users]);

  useEffect(() => {
    localStorage.setItem("cf_courses", JSON.stringify(courses));
  }, [courses]);

  useEffect(() => {
    localStorage.setItem("cf_queue", JSON.stringify(queue));
  }, [queue]);

  const handleRegister = (newUser) => {
    setUsers((prev) => [...prev, newUser]);
  };

  const handleLogout = () => {
    setCurrentUser(null);
    localStorage.removeItem("cf_current_user");
  };

  const handleAddCourse = (newCourse) => {
    setCourses((prev) => [newCourse, ...prev]);
  };

  const handleUpdateCourse = (updatedCourse) => {
    setCourses((prev) =>
      prev.map((c) => (c.id === updatedCourse.id ? updatedCourse : c))
    );
    setQueue((prev) =>
      prev.map((item) => (item.id === updatedCourse.id ? updatedCourse : item))
    );
  };

  const handleDeleteCourse = (courseId) => {
    setCourses((prev) => prev.filter((c) => c.id !== courseId));
    setQueue((prev) => prev.filter((item) => item.id !== courseId));
  };

  const handleAddReview = (courseId, review) => {
    const today = new Date().toLocaleDateString("en-GB").replace(/\//g, "-");
    const newReview = {
      id: Date.now(),
      rating: Number(review.rating),
      comment: review.comment,
      role: currentUser?.role || "Student",
      date: today,
    };

    setCourses((prev) =>
      prev.map((c) =>
        c.id === courseId ? { ...c, reviews: [newReview, ...c.reviews] } : c
      )
    );
  };

  const handleToggleQueue = (course) => {
    const exists = queue.some((item) => item.id === course.id);
    if (exists) {
      setQueue((prev) => prev.filter((item) => item.id !== course.id));
    } else {
      setQueue((prev) => [...prev, course]);
    }
  };

  return (
    <BrowserRouter>
      <nav className="navbar">
        <div className="nav-brand">CourseEval</div>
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
          <NavLink to="/register" className="nav-link">
            Register
          </NavLink>
          <NavLink to="/login" className="nav-link">
            Login
          </NavLink>
          <NavLink to="/profile" className="nav-link">
            Profile
          </NavLink>
          {currentUser && (
            <button onClick={handleLogout} className="nav-logout">
              Logout
            </button>
          )}
        </div>
      </nav>

      <Routes>
        <Route path="/" element={<Home courses={courses} user={currentUser} />} />
        <Route
          path="/courses"
          element={
            <CoursesList
              courses={courses}
              currentUser={currentUser}
              onAddCourse={handleAddCourse}
              onUpdateCourse={handleUpdateCourse}
              onDeleteCourse={handleDeleteCourse}
              queue={queue}
              onToggleQueue={handleToggleQueue}
            />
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
        <Route path="/register" element={<Register users={users} onRegister={handleRegister} />} />
        <Route path="/login" element={<Login users={users} onLogin={setCurrentUser} />} />
        <Route path="/profile" element={<Profile user={currentUser} onLogout={handleLogout} />} />
      </Routes>
    </BrowserRouter>
  );
}