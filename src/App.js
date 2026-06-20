import React from 'react';
import { BrowserRouter as Router, Routes, Route, useLocation } from 'react-router-dom';
import './App.css'; 
import Navbar from './components/Navbar'; 
import LandingPage from './pages/LandingPage'; 
import Login from './pages/Login';
import Register from './pages/Register'; 
import StudentDashboard from './pages/StudentDashboard';       
import InstructorDashboard from './pages/InstructorDashboard'; 
import CoursePlayer from './pages/CoursePlayer';

// --- NEW: Smart Navbar Controller ---
// This component "listens" to the URL and hides the Navbar on specific pages
const SmartNavbar = () => {
  const location = useLocation();
  
  // Define the base paths where the Top Navbar should NOT appear
  const hideOnRoutes = ['/instructor-dashboard', '/student-dashboard', '/course'];
  
  // Check if the current URL starts with any of the hidden routes
  const shouldHide = hideOnRoutes.some(route => location.pathname.startsWith(route));

  // If we are on a dashboard or course player, render nothing (null). Otherwise, render the Navbar.
  return shouldHide ? null : <Navbar />;
};

function App() {
  return (
    <Router>
      {/* Replaced <Navbar /> with our new SmartNavbar */}
      <SmartNavbar /> 
      
      <Routes>
        <Route path="/" element={<LandingPage />} /> 
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} /> 
        <Route path="/student-dashboard" element={<StudentDashboard />} />       
        <Route path="/instructor-dashboard" element={<InstructorDashboard />} /> 
        <Route path="/course/:courseId" element={<CoursePlayer />} /> 
      </Routes>
    </Router>
  );
}

export default App;