import { useState, useEffect } from 'react';
import { X } from 'lucide-react';
import { Link } from 'react-router-dom';
import axios from 'axios';
import PageHeader from '../../components/admin/common/PageHeader';
import DataTable from '../../components/admin/common/DataTable';

const API_URL = import.meta.env.VITE_API_URL;

export default function Dashboard() {
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalAttendance: 0,
    todayAttendance: 0,
    mostVisitedStrand: null
  });
  const [recentAttendance, setRecentAttendance] = useState([]);
  
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success'
  });

  const formatDate = (dateString) => {
    if (!dateString) return '';
    
    try {
      const date = new Date(dateString);
      if (isNaN(date.getTime())) {
        return dateString;
      }
      return date.toLocaleDateString('en-US', {
        month: 'short',
        day: 'numeric',
        year: 'numeric'
      });
    } catch (error) {
      console.error('Error formatting date:', error);
      return dateString;
    }
  };

  const formatTime = (timeString) => {
    if (!timeString) return '';
    
    try {
      if (timeString.includes('T') || timeString.includes(' ')) {
        const date = new Date(timeString);
        if (isNaN(date.getTime())) {
          return timeString;
        }
        return date.toLocaleTimeString('en-US', {
          hour: 'numeric',
          minute: '2-digit',
          hour12: true
        });
      }
      
      const timeRegex = /^([0-1][0-9]|2[0-3]):([0-5][0-9])(:([0-5][0-9]))?$/;
      if (timeRegex.test(timeString)) {
        const [hours, minutes] = timeString.split(':');
        const hour = parseInt(hours);
        const ampm = hour >= 12 ? 'PM' : 'AM';
        const hour12 = hour % 12 || 12;
        return `${hour12}:${minutes} ${ampm}`;
      }
      
      return timeString;
    } catch (error) {
      console.error('Error formatting time:', error);
      return timeString;
    }
  };

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const studentsResponse = await axios.get(`${API_URL}/student`);
        const totalStudents = studentsResponse.data.data ? studentsResponse.data.data.length : 0;
        
        const attendanceResponse = await axios.get(`${API_URL}/attendance`);
        
        if (attendanceResponse.data.success) {
          const allAttendance = attendanceResponse.data.data;
          
          const today = new Date();
          const todayObj = new Date(today.toISOString().split('T')[0]);
          const todayDay = todayObj.getDate();
          const todayMonth = todayObj.getMonth();
          const todayYear = todayObj.getFullYear();

          const totalAttendance = allAttendance.length;

          const todayAttendance = allAttendance.filter(record => {
            const recordDate = new Date(record.date || record.attendance_date);
            return (
              recordDate.getDate() === todayDay &&
              recordDate.getMonth() === todayMonth &&
              recordDate.getFullYear() === todayYear
            );
          });

          const strandCounts = {};
          allAttendance.forEach(record => {
            const strand = record.strand || 'Unknown';
            strandCounts[strand] = (strandCounts[strand] || 0) + 1;
          });
          const mostVisitedStrand = Object.keys(strandCounts).length > 0
            ? Object.entries(strandCounts).sort((a, b) => b[1] - a[1])[0]
            : null;

          const formattedAttendance = allAttendance.map(record => ({
            id: record.id,
            studentId: record.id_number || record.student_id || '',
            name: `${record.first_name || ''} ${record.last_name || ''}`.trim(),
            year: record.year_level || record.year || '',
            strand: record.strand || '',
            date: formatDate(record.date || record.attendance_date),
            dateObj: new Date(record.date || record.attendance_date),
            timeIn: formatTime(record.time_in || record.time_in_raw)
          }));

          const sortedAttendance = formattedAttendance.sort((a, b) => b.dateObj - a.dateObj);
          const recentRecords = sortedAttendance.slice(0, 5);

          setStats({
            totalStudents,
            totalAttendance,
            todayAttendance: todayAttendance.length,
            mostVisitedStrand
          });
          setRecentAttendance(recentRecords);
        }
      } catch (error) {
        console.error('Error fetching dashboard data:', error);
        showToast('Failed to fetch dashboard data', 'error');
      }
    };

    fetchDashboardData();
  }, []);

  const columns = [
    { 
      key: 'studentId', 
      label: 'STUDENT ID',
      cellClassName: 'text-gray-700'
    },
    { 
      key: 'name', 
      label: 'NAME',
      cellClassName: 'text-gray-900 font-semibold'
    },
    { 
      key: 'year', 
      label: 'YEAR',
      cellClassName: 'text-gray-700'
    },
    { 
      key: 'strand', 
      label: 'STRAND',
      cellClassName: 'text-gray-700'
    },
    { 
      key: 'date', 
      label: 'DATE',
      cellClassName: 'text-gray-700'
    },
    { 
      key: 'timeIn', 
      label: 'TIME IN',
      cellClassName: 'text-gray-700'
    },
  ];

  const pageActions = (
    <Link
      to="/admin/live-attendance"
      className="flex items-center gap-2 px-5 py-2.5 bg-red-600 text-white rounded-md transition-colors font-semibold text-sm hover:bg-red-700 active:bg-red-800 shadow-sm"
    >
      <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
      LIVE ATTENDANCE
    </Link>
  );

  return (
    <div className="space-y-6">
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

      <PageHeader
        title="Dashboard"
        description="Overview of attendance statistics and activity"
        actions={pageActions}
      />

      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg border border-sky-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-sky-600 uppercase tracking-wider">Total Students</div>
            <div className="w-9 h-9 rounded-lg bg-sky-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" />
              </svg>
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-sky-900">{stats.totalStudents}</div>
          <div className="text-xs text-sky-700 mt-1">Registered students</div>
        </div>

        <div className="bg-gradient-to-br from-rose-50 to-rose-100 rounded-lg border border-rose-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-rose-600 uppercase tracking-wider">Total Attendance</div>
            <div className="w-9 h-9 rounded-lg bg-rose-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
              </svg>
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-rose-900">{stats.totalAttendance}</div>
          <div className="text-xs text-rose-700 mt-1">All-time records</div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg border border-purple-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-purple-600 uppercase tracking-wider">Today's Attendance</div>
            <div className="w-9 h-9 rounded-lg bg-purple-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" />
              </svg>
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-purple-900">{stats.todayAttendance}</div>
          <div className="text-xs text-purple-700 mt-1">Present today</div>
        </div>

        <div className="bg-gradient-to-br from-amber-50 to-amber-100 rounded-lg border border-amber-200 shadow-sm p-4 hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between mb-2">
            <div className="text-xs font-bold text-amber-600 uppercase tracking-wider">Most Visited Strand</div>
            <div className="w-9 h-9 rounded-lg bg-amber-600 flex items-center justify-center">
              <svg className="w-5 h-5 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
              </svg>
            </div>
          </div>
          <div className="text-xl md:text-2xl font-bold text-amber-900">
            {stats.mostVisitedStrand ? `${stats.mostVisitedStrand[0]}` : 'N/A'}
          </div>
          <div className="text-xs text-amber-700 mt-1">
            {stats.mostVisitedStrand ? `${stats.mostVisitedStrand[1]} records` : 'No data'}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden">
        <div className="px-6 py-5 border-b border-gray-200 bg-gray-50">
          <h2 className="text-lg font-semibold text-gray-900">Recent Attendance</h2>
          <p className="text-sm text-gray-500 mt-1">Latest attendance records</p>
        </div>

        <DataTable
          columns={columns}
          data={recentAttendance}
          currentPage={1}
          itemsPerPage={5}
          onPageChange={() => {}}
          onItemsPerPageChange={() => {}}
          totalResults={recentAttendance.length}
          emptyMessage="No records found"
          hidePagination={true}
        />
      </div>
    </div>
  );
}