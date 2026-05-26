import React from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';

import Signup from './pages/Signup';
import AdminLayout from './Layout/admin/AdminLayout';
import StudentLayout from './Layout/student/StudentLayout';
import ProtectedRoute from './components/ProtectedRoute';

import AdminDashboard from './pages/admin/Dashboard';
import LiveAttendance from './pages/admin/LiveAttendance';
import Attendance from './pages/admin/Attendance';
import DailyReport from './pages/admin/DailyReport';
import MonthlyReport from './pages/admin/MonthlyReport';
import Student from './pages/admin/Student';
import AddStudent from './pages/admin/AddStudent';
import EditStudent from './pages/admin/EditStudent';
import AdminNotFound from './pages/admin/NotFound';
import AdminLogin from './pages/admin/AdminLogin';

import StudentDashboard from './pages/student/Dashboard';
import StudentAttendanceHistory from './pages/student/AttendanceHistory';
import StudentNotFound from './pages/student/NotFound';
import StudentLogin from './pages/student/StudentLogin';

import NotFound from './pages/NotFound';

function App() {
  return (
    <Router>
      <Routes>
        
        <Route path="/" element={<Navigate to="/student-login" replace />} />

        <Route path="/student-login" element={<StudentLogin />} />
        <Route path="/admin-login" element={<AdminLogin />} />
        <Route path="/signup" element={<Signup />} />

        <Route path="/admin/live-attendance" element={<LiveAttendance />} />

        <Route 
          path="/admin/*" 
          element={
            <ProtectedRoute allowedRole="admin">
              <AdminLayout>
                <Routes>
                  <Route path="/" element={<AdminDashboard />} />
                  <Route path="/dashboard" element={<AdminDashboard />} />
                  <Route path="/attendance" element={<Attendance />} />
                  <Route path="/report/daily" element={<DailyReport />} />
                  <Route path="/report/monthly" element={<MonthlyReport />} />
                  <Route path="/student" element={<Student />} />
                  <Route path="/add-student" element={<AddStudent />} />
                  <Route path="/edit-student/:id" element={<EditStudent />} />
                  <Route path="*" element={<AdminNotFound />} />
                </Routes>
              </AdminLayout>
            </ProtectedRoute>
          } 
        />

        <Route 
          path="/student/*" 
          element={
            <ProtectedRoute allowedRole="student">
              <StudentLayout>
                <Routes>
                  <Route path="/" element={<StudentDashboard />} />
                  <Route path="/dashboard" element={<StudentDashboard />} />
                  <Route path="/attendance-history" element={<StudentAttendanceHistory />} />
                  <Route path="*" element={<StudentNotFound />} />
                </Routes>
              </StudentLayout>
            </ProtectedRoute>
          } 
        />

        <Route path="*" element={<NotFound />} />
      </Routes>
    </Router>
  );
}

export default App;