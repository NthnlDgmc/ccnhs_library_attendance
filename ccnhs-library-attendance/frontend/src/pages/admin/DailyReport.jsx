import { useState, useEffect, useCallback, useRef } from 'react';
import { Download, X, Calendar } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../../components/admin/common/PageHeader';
import FilterPanel from '../../components/admin/common/FilterPanel';
import DataTable from '../../components/admin/common/DataTable';
import StatCards from '../../components/admin/common/StatCards';

const API_URL = import.meta.env.VITE_API_URL;

export default function DailyReport() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterStrand, setFilterStrand] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [currentPage, setCurrentPage] = useState(1);
  const [tableItemsPerPage, setTableItemsPerPage] = useState(10);
  const [filterOptions, setFilterOptions] = useState({
    years: [],
    strands: []
  });
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success'
  });

  const searchInputRef = useRef(null);
  const shouldRestoreFocusRef = useRef(false);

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
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchAttendance = useCallback(async () => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      }
      
      const params = new URLSearchParams();
      if (debouncedSearchTerm) params.append('search', debouncedSearchTerm);
      if (filterGrade) params.append('year', filterGrade);
      if (filterStrand) params.append('strand', filterStrand);
      
      const response = await axios.get(`${API_URL}/attendance`, { params });
      
      if (response.data.success) {
        setAttendance(response.data.data);
        setFilterOptions({
          years: response.data.filters?.years || [],
          strands: response.data.filters?.strands || []
        });
      }
    } catch (error) {
      console.error('Error fetching attendance:', error);
      showToast('Failed to fetch attendance records', 'error');
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
      
      if (shouldRestoreFocusRef.current && searchInputRef.current) {
        searchInputRef.current.focus();
        shouldRestoreFocusRef.current = false;
      }
    }
  }, [debouncedSearchTerm, filterGrade, filterStrand, isInitialLoad]);

  useEffect(() => {
    fetchAttendance();
  }, [fetchAttendance]);

  const handleSearchChange = (e) => {
    setSearchTerm(e.target.value);
    setCurrentPage(1);
    shouldRestoreFocusRef.current = true;
  };

  const handleClearSearch = () => {
    setSearchTerm('');
    setDebouncedSearchTerm('');
    setCurrentPage(1);
    setTimeout(() => {
      if (searchInputRef.current) {
        searchInputRef.current.focus();
        shouldRestoreFocusRef.current = true;
      }
    }, 0);
  };

  const selectedDateObj = new Date(selectedDate);
  const filterDay = selectedDateObj.getDate();
  const filterMonth = selectedDateObj.getMonth();
  const filterYear = selectedDateObj.getFullYear();

  const formattedData = attendance
    .map(record => {
      return {
        id: record.id,
        studentId: record.id_number || record.student_id || '',
        name: `${record.first_name || ''} ${record.last_name || ''}`.trim(),
        year: record.year_level || record.year || '',
        strand: record.strand || '',
        date: formatDate(record.date || record.attendance_date),
        dateObj: new Date(record.date || record.attendance_date),
        timeIn: formatTime(record.time_in || record.time_in_raw)
      };
    })
    .filter(record => {
      const recordDate = record.dateObj;
      return (
        recordDate.getDate() === filterDay &&
        recordDate.getMonth() === filterMonth &&
        recordDate.getFullYear() === filterYear
      );
    });

  const dayName = selectedDateObj.toLocaleString('en-US', {
    weekday: 'short',
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });

  const strandCounts = {};
  const studentVisitCounts = {};
  
  formattedData.forEach(record => {
    strandCounts[record.strand] = (strandCounts[record.strand] || 0) + 1;
    studentVisitCounts[record.studentId] = (studentVisitCounts[record.studentId] || 0) + 1;
  });

  const mostVisitedStrand = Object.keys(strandCounts).length > 0
    ? `${Object.entries(strandCounts).sort((a, b) => b[1] - a[1])[0][0]} (${Object.entries(strandCounts).sort((a, b) => b[1] - a[1])[0][1]})`
    : 'N/A';

  const topStudent = Object.keys(studentVisitCounts).length > 0
    ? Object.entries(studentVisitCounts).sort((a, b) => b[1] - a[1])[0]
    : null;

  const topStudentRecord = topStudent
    ? formattedData.find(r => r.studentId === topStudent[0])
    : null;

  const stats = {
    date: dayName,
    totalRecords: formattedData.length,
    totalRecordsSub: 'Attendance records',
    mostVisitedStrand: mostVisitedStrand,
    topStudent: topStudentRecord ? topStudentRecord.name : 'N/A',
    topStudentSub: topStudent ? `${topStudent[1]} visits` : 'Most visits'
  };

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

  const handleExport = () => {
    const csv = [
      ['Student ID', 'Name', 'Year', 'Strand', 'Date', 'Time In'].join(','),
      ...formattedData.map((record) =>
        [
          record.studentId,
          `"${record.name}"`,
          record.year || '',
          record.strand,
          record.date || '',
          record.timeIn || '',
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `daily-report-${selectedDate}.csv`;
    a.click();
    showToast('Daily report exported successfully!', 'success');
  };

  const start = (currentPage - 1) * tableItemsPerPage;
  const paginatedData = formattedData.slice(start, start + tableItemsPerPage);

  const pageActions = (
    <button
      onClick={handleExport}
      className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 rounded-md transition-colors font-semibold text-sm border border-gray-300 hover:bg-gray-50 hover:border-gray-400"
    >
      <Download className="w-4 h-4" />
      Export
    </button>
  );

  const customFilters = [
    {
      key: 'date',
      label: 'Date',
      type: 'date',
      value: selectedDate,
      onChange: (e) => {
        setSelectedDate(e.target.value);
        setCurrentPage(1);
      },
      icon: <Calendar className="w-5 h-5 text-gray-600" />,
      max: new Date().toISOString().split('T')[0]
    }
  ];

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
        title="Daily Report"
        description="View daily attendance report and statistics"
        actions={pageActions}
      />

      <StatCards stats={stats} variant="daily" />

      <FilterPanel
        searchTerm={searchTerm}
        onSearchChange={handleSearchChange}
        onClearSearch={handleClearSearch}
        searchLoading={loading && !isInitialLoad}
        searchInputRef={searchInputRef}
        filterGrade={filterGrade}
        onFilterGradeChange={(value) => {
          setFilterGrade(value);
          setCurrentPage(1);
        }}
        filterStrand={filterStrand}
        onFilterStrandChange={(value) => {
          setFilterStrand(value);
          setCurrentPage(1);
        }}
        yearOptions={filterOptions.years}
        strandOptions={filterOptions.strands}
        showStatusFilter={false}
        customFilters={customFilters}
      />

      <DataTable
        columns={columns}
        data={paginatedData}
        currentPage={currentPage}
        itemsPerPage={tableItemsPerPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={(value) => {
          setTableItemsPerPage(value);
          setCurrentPage(1);
        }}
        totalResults={formattedData.length}
        emptyMessage="No records found"
      />
    </div>
  );
}