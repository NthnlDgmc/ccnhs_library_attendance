import React, { useState, useEffect, useRef } from 'react';
import { Calendar, Clock, Award, X } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function Dashboard() {
  const [student, setStudent] = useState(null);
  const [attendanceRecords, setAttendanceRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success'
  });

  // Use ref para iwas re-render
  const hasFetched = useRef(false);
  const fetchTimeout = useRef(null);

  // Get data from localStorage using STUDENT keys
  const currentStudentId = localStorage.getItem('studentId');
  const token = localStorage.getItem('token');
  // Use 'studentUser' instead of 'user'
  const userStr = localStorage.getItem('studentUser');
  const user = userStr ? JSON.parse(userStr) : null;

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const formatDate = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) return dateString;
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch {
      return dateString;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    try {
      if (timeString.includes('T')) {
        const date = new Date(timeString);
        return date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      }
      const [hours, minutes] = timeString.split(':');
      const hour = parseInt(hours);
      const ampm = hour >= 12 ? 'PM' : 'AM';
      const hour12 = hour % 12 || 12;
      return `${hour12}:${minutes} ${ampm}`;
    } catch {
      return timeString;
    }
  };

  // Fetch data - ONCE LANG
  useEffect(() => {
    // Prevent multiple calls
    if (hasFetched.current) return;
    hasFetched.current = true;

    const fetchStudentData = async () => {
      const studentId = user?.id_number || currentStudentId;
      
      if (!studentId) {
        setLoading(false);
        return;
      }

      try {
        setError(null);
        
        // Set student from localStorage
        if (user) {
          setStudent(user);
        }

        // Fetch attendance records
        const response = await axios.get(`${API_URL}/attendance`, {
          headers: { 
            Authorization: `Bearer ${token}`
          },
          timeout: 10000
        });
        
        if (response.data.success) {
          const studentAttendance = response.data.data.filter(
            record => record.id_number === studentId
          );
          setAttendanceRecords(studentAttendance);
        } else {
          setError('Failed to load attendance data');
        }
      } catch (err) {
        console.error('Error fetching student data:', err);
        setError(err.message || 'Network error');
        showToast('Failed to fetch attendance records', 'error');
      } finally {
        // Delay para smooth transition
        fetchTimeout.current = setTimeout(() => {
          setLoading(false);
        }, 300);
      }
    };

    fetchStudentData();

    // Cleanup
    return () => {
      if (fetchTimeout.current) {
        clearTimeout(fetchTimeout.current);
      }
    };
  }, []); // <-- EMPTY DEPENDENCY ARRAY - RUN ONCE ONLY!

  // Calculate statistics
  const totalVisits = attendanceRecords.length;
  const uniqueDates = [...new Set(attendanceRecords.map(a => a.date))];
  const attendanceDays = uniqueDates.length;

  // Get most recent visit
  const sortedAttendance = [...attendanceRecords].sort((a, b) => new Date(b.date) - new Date(a.date));
  const mostRecentVisit = sortedAttendance[0];

  // Get today's attendance
  const today = new Date();
  const todayObj = new Date(today.toISOString().split('T')[0]);
  const todayDay = todayObj.getDate();
  const todayMonth = todayObj.getMonth();
  const todayYear = todayObj.getFullYear();

  const todayAttendance = attendanceRecords.find(record => {
    const recordDate = new Date(record.date);
    return (
      recordDate.getDate() === todayDay &&
      recordDate.getMonth() === todayMonth &&
      recordDate.getFullYear() === todayYear
    );
  });

  // Recent visits (last 3)
  const recentVisits = sortedAttendance.slice(0, 3).map(record => ({
    date: formatDate(record.date),
    timeIn: formatTime(record.time_in)
  }));

  const columns = [
    { key: 'date', label: 'DATE' },
    { key: 'timeIn', label: 'TIME IN' },
  ];

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your dashboard...</p>
        </div>
      </div>
    );
  }

  // Error state
  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <X className="w-8 h-8 text-red-600" />
          </div>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={() => window.location.reload()}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            Retry
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Toast Notification */}
      {toast.show && (
        <div className="fixed top-20 right-6 z-50 animate-in slide-in-from-top-2 fade-in duration-300">
          <div className={`flex items-center gap-3 px-4 py-3 rounded-lg shadow-lg border ${
            toast.type === 'success' 
              ? 'bg-emerald-50 border-emerald-200 text-emerald-800' 
              : 'bg-red-50 border-red-200 text-red-800'
          }`}>
            <div className="flex-1">
              <p className="text-sm font-medium">{toast.message}</p>
            </div>
            <button
              onClick={() => setToast({ show: false, message: '', type: 'success' })}
              className="text-gray-400 hover:text-gray-600 transition-colors"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Header with Student Info */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-gray-900">
            Welcome, {student?.first_name?.split(' ')[0] || 'Student'}!
          </h1>
          <p className="text-gray-500 text-sm mt-2">Track your library attendance and visit history</p>
        </div>
      </div>

      {/* Student Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 shadow-sm p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Student ID</p>
            <p className="text-lg font-bold text-blue-900">{student?.id_number || currentStudentId || 'N/A'}</p>
          </div>
          <div>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Name</p>
            <p className="text-lg font-bold text-blue-900">
              {student?.first_name} {student?.last_name}
            </p>
          </div>
          <div>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Year & Strand</p>
            <p className="text-lg font-bold text-blue-900">
              Grade {student?.year_level || 'N/A'} - {student?.strand || 'N/A'}
            </p>
          </div>
        </div>
      </div>

      {/* Stats Cards - 3 columns */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Total Visits Card */}
        <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg border border-sky-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-sky-600 uppercase tracking-wider">Total Visits</div>
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-sky-900">{totalVisits}</div>
          <div className="text-xs text-sky-700 mt-1">Library visits recorded</div>
        </div>

        {/* Attendance Days Card */}
        <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-lg border border-rose-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-rose-600 uppercase tracking-wider">Attendance Days</div>
            <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center">
              <Clock className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-rose-900">{attendanceDays}</div>
          <div className="text-xs text-rose-700 mt-1">Days present</div>
        </div>

        {/* Today's Status Card */}
        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg border border-amber-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">Today's Status</div>
            <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center">
              <Award className="w-5 h-5 text-white" />
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-amber-900">
            {todayAttendance ? '✓ Present' : 'Not Yet'}
          </div>
          <div className="text-xs text-amber-700 mt-1">
            {todayAttendance ? `Checked in at ${formatTime(todayAttendance.time_in)}` : 'No check-in today'}
          </div>
        </div>
      </div>

      {/* Most Recent Visit */}
      {mostRecentVisit && (
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-5">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Most Recent Visit</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <p className="text-sm text-gray-600 font-medium mb-1">Date</p>
              <p className="text-lg font-semibold text-gray-900">{formatDate(mostRecentVisit.date)}</p>
            </div>
            <div>
              <p className="text-sm text-gray-600 font-medium mb-1">Time In</p>
              <p className="text-lg font-semibold text-gray-900">{formatTime(mostRecentVisit.time_in)}</p>
            </div>
          </div>
        </div>
      )}

      {/* Recent Visits Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">Recent Visits</h2>
          <p className="text-sm text-gray-500 mt-1">Your last 3 library visits</p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr className="bg-gray-50 border-b border-gray-300">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className="px-6 py-4 text-left text-xs font-bold text-gray-800 whitespace-nowrap tracking-wider"
                  >
                    {column.label}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {recentVisits.length > 0 ? (
                recentVisits.map((record, index) => (
                  <tr key={index} className="border-b border-gray-200 hover:bg-gray-100 transition-colors duration-200">
                    <td className="px-6 py-3.5 text-sm whitespace-nowrap text-gray-700 font-semibold">
                      {record.date || '-'}
                    </td>
                    <td className="px-6 py-3.5 text-sm whitespace-nowrap text-gray-700">
                      {record.timeIn || '-'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td
                    colSpan={columns.length}
                    className="px-6 py-10 text-center text-gray-400"
                  >
                    No visits recorded yet
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}