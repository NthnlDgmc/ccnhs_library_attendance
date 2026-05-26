import React, { useState, useEffect, useCallback, useRef } from 'react';
import { Download, ChevronDown, Search, X } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AttendanceHistory() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterMonth, setFilterMonth] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [tableItemsPerPage, setTableItemsPerPage] = useState(10);
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success'
  });

  // Get current student from localStorage - USE studentUser
  const currentStudentId = localStorage.getItem('studentId');
  const token = localStorage.getItem('token');
  const userStr = localStorage.getItem('studentUser'); // CHANGED: from 'user' to 'studentUser'
  const user = userStr ? JSON.parse(userStr) : null;

  const searchInputRef = useRef(null);
  const hasFetched = useRef(false);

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

  // Debounce search term
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);
    return () => clearTimeout(timer);
  }, [searchTerm]);

  // Fetch attendance data
  const fetchAttendance = useCallback(async () => {
    if (hasFetched.current) return;
    hasFetched.current = true;

    const studentId = user?.id_number || currentStudentId;
    
    if (!studentId) {
      setLoading(false);
      return;
    }

    try {
      setError(null);
      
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
        setAttendance(studentAttendance);
      } else {
        setError('Failed to load attendance data');
      }
    } catch (err) {
      console.error('Error fetching attendance:', err);
      setError(err.message || 'Network error');
      showToast('Failed to fetch attendance records', 'error');
    } finally {
      setLoading(false);
    }
  }, [user, currentStudentId, token]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  // Process attendance data
  const processedAttendance = attendance.map(record => ({
    id: record.id,
    date: record.date,
    timeIn: record.time_in,
    formattedDate: formatDate(record.date),
    formattedTime: formatTime(record.time_in),
    rawDate: new Date(record.date)
  }));

  // Extract unique months
  const uniqueMonths = [...new Set(
    processedAttendance.map(a => {
      const date = a.rawDate;
      return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
    })
  )].sort().reverse();

  // Filter data
  let filteredData = processedAttendance.filter((record) => {
    // Search filter
    const matchSearch = record.formattedDate.toLowerCase().includes(debouncedSearchTerm.toLowerCase());
    
    // Month filter
    let matchMonth = true;
    if (filterMonth) {
      const recordMonth = `${record.rawDate.getFullYear()}-${String(record.rawDate.getMonth() + 1).padStart(2, '0')}`;
      matchMonth = recordMonth === filterMonth;
    }

    return matchSearch && matchMonth;
  });

  // Sort by date descending
  filteredData = filteredData.sort((a, b) => b.rawDate - a.rawDate);

  const columns = [
    { key: 'formattedDate', label: 'DATE' },
    { key: 'formattedTime', label: 'TIME IN' },
  ];

  const totalPages = Math.ceil(filteredData.length / tableItemsPerPage);
  const start = (currentPage - 1) * tableItemsPerPage;
  const end = start + tableItemsPerPage;
  const paginatedData = filteredData.slice(start, end);

  const handleExport = () => {
    const csv = [
      ['Date', 'Time In'].join(','),
      ...filteredData.map((record) =>
        [
          record.formattedDate,
          record.formattedTime,
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance-history-${currentStudentId || 'student'}.csv`;
    a.click();
    showToast('Attendance history exported successfully!', 'success');
  };

  const formatMonthLabel = (monthString) => {
    const [year, month] = monthString.split('-');
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
      'July', 'August', 'September', 'October', 'November', 'December'];
    return `${monthNames[parseInt(month) - 1]} ${year}`;
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setCurrentPage(1);
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
      }
    }, 0);
  };

  // Loading state
  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-600 mx-auto mb-4"></div>
          <p className="text-gray-600">Loading your attendance history...</p>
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

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-gray-900">Attendance History</h1>
          <p className="text-gray-500 text-sm mt-2">Complete record of your library visits</p>
        </div>
        <button
          onClick={handleExport}
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 rounded-md transition-colors font-semibold text-sm border border-gray-300 hover:bg-gray-50 hover:border-gray-400"
        >
          <Download className="w-4 h-4" />
          Export
        </button>
      </div>

      {/* Student Info Card */}
      <div className="bg-gradient-to-r from-blue-50 to-blue-100 rounded-lg border border-blue-200 shadow-sm p-5">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Name</p>
            <p className="text-lg font-bold text-blue-900">
              {user?.first_name} {user?.last_name}
            </p>
          </div>
          <div>
            <p className="text-xs text-blue-600 font-semibold uppercase tracking-wider mb-1">Student ID</p>
            <p className="text-lg font-bold text-blue-900">{currentStudentId || user?.id_number || 'N/A'}</p>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-md border border-gray-200 shadow-sm p-5">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
          <div className="md:col-span-2">
            <label className="block text-sm font-semibold text-gray-900 mb-2.5">Search Date</label>
            <div className="relative">
              <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-600" />
              <input
                ref={searchInputRef}
                type="text"
                placeholder="Search by date (e.g., Mar 13, 2026)..."
                value={searchTerm}
                onChange={(e) => {
                  setSearchTerm(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full pl-11 pr-11 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
              />
              {searchTerm && (
                <button
                  onClick={handleClearSearch}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-600 hover:text-gray-700 transition-colors"
                  title="Clear search"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
              )}
            </div>
          </div>

          <div>
            <label className="block text-sm font-semibold text-gray-900 mb-2.5">Month</label>
            <div className="relative">
              <select
                value={filterMonth}
                onChange={(e) => {
                  setFilterMonth(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full px-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent appearance-none bg-white text-sm font-medium cursor-pointer pr-10"
              >
                <option value="">All Months</option>
                {uniqueMonths.map((month) => (
                  <option key={month} value={month}>
                    {formatMonthLabel(month)}
                  </option>
                ))}
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
            </div>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg border border-sky-200 shadow-sm p-4">
          <div className="text-xs font-bold text-sky-600 uppercase tracking-wider mb-1">Total Records</div>
          <div className="text-2xl font-bold text-sky-900">{attendance.length}</div>
          <div className="text-xs text-sky-700 mt-1">All-time visits</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 shadow-sm p-4">
          <div className="text-xs font-bold text-purple-600 uppercase tracking-wider mb-1">Filtered Records</div>
          <div className="text-2xl font-bold text-purple-900">{filteredData.length}</div>
          <div className="text-xs text-purple-700 mt-1">Matching filters</div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 rounded-lg border border-green-200 shadow-sm p-4">
          <div className="text-xs font-bold text-green-600 uppercase tracking-wider mb-1">Avg. Per Month</div>
          <div className="text-2xl font-bold text-green-900">
            {uniqueMonths.length > 0 ? Math.round(attendance.length / uniqueMonths.length) : 0}
          </div>
          <div className="text-xs text-green-700 mt-1">Visits per month</div>
        </div>
      </div>

      {/* Attendance Table */}
      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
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
              {paginatedData.length > 0 ? (
                paginatedData.map((record, index) => (
                  <tr key={record.id || index} className="border-b border-gray-200 hover:bg-gray-100 transition-colors duration-200">
                    <td className="px-6 py-3.5 text-sm whitespace-nowrap text-gray-900 font-semibold">
                      {record.formattedDate || '-'}
                    </td>
                    <td className="px-6 py-3.5 text-sm whitespace-nowrap text-gray-700">
                      {record.formattedTime || '-'}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan={columns.length} className="px-6 py-10 text-center text-gray-400">
                    {attendance.length === 0 ? 'No attendance records found' : 'No records match your filters'}
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        <div className="flex items-center justify-between px-6 py-5 border-t border-gray-200 bg-gray-50">
          <div className="text-sm text-gray-600 font-semibold">
            Showing <span className="text-gray-900">{filteredData.length === 0 ? 0 : start + 1}</span> to <span className="text-gray-900">{Math.min(end, filteredData.length)}</span> of <span className="text-gray-900">{filteredData.length}</span> results
          </div>
          <div className="flex items-center gap-5">
            <div className="relative">
              <select
                value={tableItemsPerPage}
                onChange={(e) => {
                  setTableItemsPerPage(parseInt(e.target.value));
                  setCurrentPage(1);
                }}
                className="px-3.5 py-2 pr-10 border border-gray-300 rounded-md text-sm font-medium text-gray-700 hover:border-gray-400 focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent cursor-pointer bg-white appearance-none"
              >
                <option value={10}>Show 10</option>
                <option value={25}>Show 25</option>
                <option value={50}>Show 50</option>
              </select>
              <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-600 pointer-events-none" />
            </div>
            <div className="flex items-center gap-3">
              <button
                onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                disabled={currentPage === 1}
                className="px-3.5 py-2 border border-gray-300 rounded-md text-sm font-semibold text-gray-700 hover:bg-gray-100 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Previous
              </button>
              <div className="flex gap-1.5">
                {Array.from({ length: Math.min(totalPages, 10) }, (_, i) => i + 1).map((page) => (
                  <button
                    key={page}
                    onClick={() => setCurrentPage(page)}
                    className={`w-9 h-9 rounded-md text-sm font-semibold transition-colors ${
                      currentPage === page
                        ? 'bg-gray-900 text-white shadow-sm'
                        : 'border border-gray-300 text-gray-700 hover:bg-gray-100 hover:border-gray-400'
                    }`}
                  >
                    {page}
                  </button>
                ))}
              </div>
              <button
                onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                disabled={currentPage === totalPages}
                className="px-3.5 py-2 border border-gray-300 rounded-md text-sm font-semibold text-gray-700 hover:bg-gray-100 hover:border-gray-400 disabled:opacity-40 disabled:cursor-not-allowed"
              >
                Next
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}