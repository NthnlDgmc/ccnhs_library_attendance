// frontend/src/pages/LiveAttendance.jsx
import React, { useState, useEffect, useRef } from 'react';
import { CheckCircle, AlertCircle, Clock, TrendingUp, Users, BookOpen, X } from 'lucide-react';
import axios from 'axios';
import logo from '../../assets/images/logo.jpg';
import successSound from '../../assets/audio/success.mp3';
import errorSound from '../../assets/audio/error.mp3';

const API_URL = import.meta.env.VITE_API_URL;

export default function LiveAttendance() {
  const [currentTime, setCurrentTime] = useState(new Date());
  const [studentId, setStudentId] = useState('');
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [checkedInStudents, setCheckedInStudents] = useState([]);
  const [message, setMessage] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stats, setStats] = useState({
    mostVisitedStrand: { strand: '—', count: 0 },
    topStudentVisitor: { name: '—', visits: 0 },
    studentsToday: 0
  });
  const inputRef = useRef(null);

  const playSound = (soundFile) => {
    const audio = new Audio(soundFile);
    audio.play().catch((error) => {
      console.log('Audio play error:', error);
    });
  };

  // Fetch today's attendance records
  const fetchTodayAttendance = async () => {
    try {
      const response = await axios.get(`${API_URL}/attendance/today`);
      if (response.data.success) {
        setCheckedInStudents(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching today\'s attendance:', error);
    }
  };

  // Fetch attendance statistics
  const fetchAttendanceStats = async () => {
    try {
      const response = await axios.get(`${API_URL}/attendance/stats`);
      if (response.data.success) {
        setStats(response.data.data);
      }
    } catch (error) {
      console.error('Error fetching attendance stats:', error);
    }
  };

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    // Fetch initial data
    fetchTodayAttendance();
    fetchAttendanceStats();

    // Refresh data every 30 seconds
    const interval = setInterval(() => {
      fetchTodayAttendance();
      fetchAttendanceStats();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    const handleBlur = () => {
      if (inputRef.current) {
        inputRef.current.focus();
      }
    };

    const inputElement = inputRef.current;
    if (inputElement) {
      inputElement.addEventListener('blur', handleBlur);
      inputElement.focus();
    }

    return () => {
      if (inputElement) {
        inputElement.removeEventListener('blur', handleBlur);
      }
    };
  }, []);

  useEffect(() => {
    const handleDocumentClick = (e) => {
      const formContainer = document.querySelector('[data-attendance-form]');
      if (formContainer && !formContainer.contains(e.target)) {
        if (inputRef.current) {
          inputRef.current.focus();
        }
      }
    };

    document.addEventListener('click', handleDocumentClick);
    return () => document.removeEventListener('click', handleDocumentClick);
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!studentId.trim()) {
      setMessage({
        type: 'error',
        text: 'Please enter a student ID',
      });
      setTimeout(() => setMessage(null), 3000);
      return;
    }

    setLoading(true);

    try {
      // First, check if student exists
      const studentResponse = await axios.get(`${API_URL}/attendance/search/${studentId.trim()}`);
      
      if (studentResponse.data.success) {
        const student = studentResponse.data.data;
        setSelectedStudent(student);
        
        // Check if student already checked in today
        const alreadyCheckedIn = checkedInStudents.some(
          (s) => s.studentId === student.id_number
        );

        if (alreadyCheckedIn) {
          playSound(errorSound);
          setMessage({
            type: 'warning',
            text: `${student.first_name} ${student.last_name} is already checked in today!`,
          });
        } else {
          // Create attendance record
          const attendanceResponse = await axios.post(`${API_URL}/attendance`, {
            id_number: student.id_number,
            first_name: student.first_name,
            last_name: student.last_name,
            year_level: student.year_level,
            strand: student.strand
          });
          
          if (attendanceResponse.data.success) {
            playSound(successSound);
            
            // Add to today's attendance list with formatted date and time
            const newAttendance = {
              id: attendanceResponse.data.data.id,
              studentId: student.id_number,
              name: `${student.first_name} ${student.last_name}`,
              year: student.year_level,
              strand: student.strand,
              date: new Date().toLocaleDateString('en-US', {
                month: 'short',
                day: 'numeric',
                year: 'numeric'
              }),
              timeIn: new Date().toLocaleTimeString('en-US', {
                hour: 'numeric',
                minute: '2-digit',
                hour12: true
              }),
              status: 'IN'
            };
            
            setCheckedInStudents([newAttendance, ...checkedInStudents]);
            setMessage({
              type: 'success',
              text: `Welcome, ${student.first_name} ${student.last_name}!`,
            });
            setStudentId('');
            
            // Refresh stats
            fetchAttendanceStats();
          }
        }
      } else {
        setSelectedStudent(null);
        playSound(errorSound);
        setMessage({
          type: 'error',
          text: 'Student ID not found. Please try again.',
        });
        setStudentId('');
      }
    } catch (error) {
      console.error('Error during check-in:', error);
      playSound(errorSound);
      setMessage({
        type: 'error',
        text: error.response?.data?.error || 'Failed to process check-in. Please try again.',
      });
      setStudentId('');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 3000);
      if (inputRef.current) {
        inputRef.current.focus();
      }
    }
  };

  const formatTime = (date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    });
  };

  const formatDate = (date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      year: 'numeric',
      month: 'short',
      day: 'numeric',
    });
  };

  return (
    <div className="h-screen bg-gray-50 flex flex-col overflow-hidden">
      {/* Header */}
      <header className="bg-white border-b border-gray-200 shadow-sm">
        <div className="px-8 py-2">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-gray-50 flex items-center justify-center flex-shrink-0 rounded-md border border-gray-200">
                <img
                  src={logo}
                  alt="CCNHS Logo"
                  className="w-8 h-8 object-contain"
                />
              </div>
              <div>
                <h1 className="text-xl font-bold text-gray-900">
                  CCNHS <span className="text-gray-400 font-light text-lg">|</span> <span className="font-bold">LIBRARY ATTENDANCE</span>
                </h1>
                <p className="text-[11px] text-gray-500 mt-0.5">Gomez St, Calbayog City, Western Samar, 6710</p>
              </div>
            </div>

            <div className="flex items-center gap-3">
              <div className="text-right">
                <p className="text-[10px] text-gray-500 font-medium">{formatDate(currentTime)}</p>
                <p className="text-2xl font-bold text-gray-900 leading-none">{formatTime(currentTime)}</p>
              </div>
              <div className="p-1.5 bg-gray-50 rounded-md border border-gray-200">
                <Clock className="w-5 h-5 text-gray-600" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 overflow-hidden bg-gray-50">
        <div className="h-full px-8 py-6">
          <div className="grid grid-cols-3 gap-6 h-full">
            {/* Left Column - Check-in Form & Student Info */}
            <div className="col-span-1 flex flex-col gap-6">
              {/* Check-in Form */}
              <div className="bg-white rounded-md border border-gray-200 shadow-sm" data-attendance-form>
                <form onSubmit={handleSubmit} className="p-6 space-y-5">
                  <div className="space-y-2">
                    <label className="block text-xs font-semibold text-gray-700 text-center uppercase tracking-wide">
                      Enter Your ID Number
                    </label>
                    <div className="relative">
                      <input
                        ref={inputRef}
                        type="text"
                        value={studentId}
                        onChange={(e) => setStudentId(e.target.value)}
                        onBlur={() => {
                          if (inputRef.current) {
                            inputRef.current.focus();
                          }
                        }}
                        placeholder="Student ID"
                        disabled={loading}
                        className="w-full px-4 py-3 border-b-2 border-gray-300 text-lg text-center focus:outline-none focus:border-b-2 focus:border-gray-900 transition-all bg-transparent font-medium disabled:bg-gray-50 disabled:cursor-not-allowed"
                      />
                    </div>
                  </div>

                  <button
                    type="submit"
                    disabled={loading}
                    className="w-full px-4 py-2.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-sm rounded-md transition-colors shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? 'CHECKING IN...' : 'CHECK IN'}
                  </button>
                </form>
              </div>

              {/* Student Information Card */}
              <div className="bg-white rounded-md border border-gray-200 shadow-sm flex-1 overflow-y-auto">
                <div className="p-4 bg-gray-50 border-b border-gray-200 sticky top-0">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Student Information</h3>
                </div>
                <div className="p-5 space-y-5">
                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Personal</h4>
                    <div className="space-y-2 ml-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-medium uppercase">Name</span>
                        <span className="font-semibold text-gray-900 uppercase">{selectedStudent ? `${selectedStudent.first_name} ${selectedStudent.last_name}` : '—'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-medium uppercase">Student ID</span>
                        <span className="font-semibold text-gray-900 uppercase">{selectedStudent?.id_number || '—'}</span>
                      </div>
                    </div>
                  </div>

                  <div className="border-t border-gray-200"></div>

                  <div className="space-y-3">
                    <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">Academic</h4>
                    <div className="space-y-2 ml-2">
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-medium uppercase">Year</span>
                        <span className="font-semibold text-gray-900 uppercase">{selectedStudent?.year_level || '—'}</span>
                      </div>
                      <div className="flex justify-between text-sm">
                        <span className="text-gray-500 font-medium uppercase">Strand</span>
                        <span className="font-semibold text-gray-900 uppercase">{selectedStudent?.strand || '—'}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Column - Stats & Attendance Table */}
            <div className="col-span-2 flex flex-col gap-6 h-full">
              {/* Stats Cards - Daily Report Style */}
              <div className="grid grid-cols-3 gap-4">
                {/* Most Visited Strand Card */}
                <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg border border-sky-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs font-bold text-sky-600 uppercase tracking-wider">Most Visited Strand</div>
                    <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center">
                      <BookOpen className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="text-xl md:text-2xl font-bold text-sky-900 uppercase">{stats.mostVisitedStrand.strand}</div>
                  <div className="text-xs text-sky-700 mt-1">{stats.mostVisitedStrand.count} students</div>
                </div>

                {/* Top Student Visitor Card */}
                <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs font-bold text-purple-600 uppercase tracking-wider">Top Student Visitor</div>
                    <div className="w-9 h-9 rounded-lg bg-purple-600 flex items-center justify-center">
                      <Users className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="text-sm md:text-base font-bold text-purple-900 truncate uppercase">{stats.topStudentVisitor.name}</div>
                  <div className="text-xs text-purple-700 mt-1">{stats.topStudentVisitor.visits} visits</div>
                </div>

                {/* Students Today Card */}
                <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg border border-amber-200 shadow-sm p-4 hover:shadow-md transition-shadow">
                  <div className="flex items-center justify-between mb-2">
                    <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">Students Today</div>
                    <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center">
                      <TrendingUp className="w-5 h-5 text-white" />
                    </div>
                  </div>
                  <div className="text-xl md:text-2xl font-bold text-amber-900">{stats.studentsToday}</div>
                  <div className="text-xs text-amber-700 mt-1">Total checked in</div>
                </div>
              </div>

              {/* Attendance Table */}
              <div className="bg-white rounded-md border border-gray-200 shadow-sm overflow-hidden flex flex-col flex-1">
                <div className="p-4 bg-gray-50 border-b border-gray-200 sticky top-0">
                  <h3 className="text-xs font-bold text-gray-700 uppercase tracking-wide">Recent Attendance</h3>
                </div>
                <div className="overflow-x-auto overflow-y-auto flex-1">
                  <table className="w-full text-sm">
                    <thead className="sticky top-0">
                      <tr className="bg-gray-50 border-b border-gray-200">
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Student ID</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Student Name</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Year</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Strand</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Date</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Time</th>
                        <th className="px-4 py-3 text-left font-semibold text-gray-600 uppercase text-xs tracking-wider">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {checkedInStudents.length > 0 ? (
                        checkedInStudents.map((record) => (
                          <tr key={record.id} className="border-b border-gray-100 hover:bg-gray-50 transition-colors">
                            <td className="px-4 py-3 text-gray-700 uppercase text-xs">{record.studentId}</td>
                            <td className="px-4 py-3 text-gray-900 font-medium uppercase text-xs">{record.name}</td>
                            <td className="px-4 py-3 text-gray-700 uppercase text-xs">{record.year}</td>
                            <td className="px-4 py-3 text-gray-700 uppercase text-xs">{record.strand}</td>
                            <td className="px-4 py-3 text-gray-700 uppercase text-xs">{record.date}</td>
                            <td className="px-4 py-3 text-gray-700 uppercase text-xs">{record.timeIn}</td>
                            <td className="px-4 py-3">
                              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 text-emerald-700 font-semibold text-xs whitespace-nowrap">
                                <CheckCircle className="w-3 h-3" />
                                IN
                              </span>
                            </td>
                          </tr>
                        ))
                      ) : (
                        <tr className="border-b border-gray-100">
                          <td colSpan="7" className="px-4 py-8 text-center text-gray-400 text-sm">No attendance records for today</td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 shadow-sm">
        <div className="px-8 py-2 flex items-center justify-between">
          <div className="flex-1">
            <p className="text-[11px] text-gray-600 font-medium">Instructor: Alvarado, Charl V.</p>
          </div>
          <div className="flex-1 text-center">
            <p className="text-[11px] text-gray-600 font-medium">Developed by: Dagamac, Nathaniel C.</p>
          </div>
          <div className="flex-1 flex justify-end">
            <button
              onClick={() => window.history.back()}
              className="px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold text-[11px] rounded-md transition-colors shadow-sm flex items-center gap-1.5"
            >
              <X className="w-3.5 h-3.5" />
              EXIT
            </button>
          </div>
        </div>
      </footer>

      {/* Toast Message */}
      {message && (
        <div className="fixed top-20 right-6 z-50 animate-slide-in">
          <div
            className={`flex items-center gap-3 px-4 py-3 rounded-md shadow-lg border ${
              message.type === 'success'
                ? 'bg-emerald-50 border-emerald-200 text-emerald-800'
                : message.type === 'warning'
                ? 'bg-amber-50 border-amber-200 text-amber-800'
                : 'bg-red-50 border-red-200 text-red-800'
            }`}
          >
            {message.type === 'success' ? (
              <CheckCircle className="w-4 h-4 flex-shrink-0" />
            ) : (
              <AlertCircle className="w-4 h-4 flex-shrink-0" />
            )}
            <span className="text-sm font-medium">{message.text}</span>
          </div>
        </div>
      )}

      <style jsx>{`
        @keyframes slide-in {
          from {
            opacity: 0;
            transform: translateX(400px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
          }
        }

        .animate-slide-in {
          animation: slide-in 0.3s ease-out;
        }
      `}</style>
    </div>
  );
}