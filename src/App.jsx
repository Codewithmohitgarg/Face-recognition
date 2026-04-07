import React from 'react';
import { BrowserRouter as Router, Routes, Route, Link } from 'react-router-dom';

import StudentRegistration from './StudentRegistration'; 
import MarkAttendance from './MarkAttendance'; 
import Dashboard from './Dashboard'; 
import Login from './Login'; 
import TeacherRegistration from './TeacherRegistration'; 

// Teacher Dashboard ka placeholder 
const TeacherDashboardPlaceholder = () => (
  <div style={{ textAlign: 'center', marginTop: '50px' }}>
    <h1>Teacher Dashboard</h1>
    <p>Bhai, successful login ke baad tum yahan aa gaye. Navigation ab yahan se hoga!</p>
    <div style={{ marginTop: "30px", display: "flex", justifyContent: "center", gap: "20px" }}>
        <Link to="/scan" style={{ padding: "10px 20px", backgroundColor: "#ff9800", color: "white", textDecoration: "none", borderRadius: "5px" }}>Take Attendance</Link>
        <Link to="/logs" style={{ padding: "10px 20px", backgroundColor: "#2196F3", color: "white", textDecoration: "none", borderRadius: "5px" }}>View Attendance Logs</Link>
        <Link to="/register-student" style={{ padding: "10px 20px", backgroundColor: "#4caf50", color: "white", textDecoration: "none", borderRadius: "5px" }}>Add New Student</Link>
    </div>
  </div>
);

const App = () => {
  return (
    <Router>
      <div>
        {/* Simple Top Bar (Insta jaisa upar bas logo rakhte hain) */}
        <div style={{ padding: '15px', backgroundColor: '#333', color: 'white', textAlign: 'center' }}>
          <h2 style={{ margin: 0 }}>Smart Attendance System</h2>
        </div>

        {/* Routes Mapping */}
        <Routes>
          {/* DEFAULT ROUTE '/' AB REGISTRATION HAI */}
          <Route path="/" element={<TeacherRegistration />} /> 
          
          <Route path="/login" element={<Login />} />
          <Route path="/teacher-dashboard" element={<TeacherDashboardPlaceholder />} />
          
          {/* Baaki features ab dashboard ke baad aayenge */}
          <Route path="/scan" element={<MarkAttendance />} /> 
          <Route path="/register-student" element={<StudentRegistration />} />
          <Route path="/logs" element={<Dashboard />} />
        </Routes>
      </div>
    </Router>
  );
};

export default App;