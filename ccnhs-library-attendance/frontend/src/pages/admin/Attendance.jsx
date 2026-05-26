import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { Download, Trash2, X } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../../components/admin/common/PageHeader';
import FilterPanel from '../../components/admin/common/FilterPanel';
import DataTable from '../../components/admin/common/DataTable';

const API_URL = import.meta.env.VITE_API_URL;

export default function Attendance() {
  const [attendance, setAttendance] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [filterStrand, setFilterStrand] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [tableItemsPerPage, setTableItemsPerPage] = useState(10);
  const [filterOptions, setFilterOptions] = useState({
    years: [],
    strands: []
  });
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [attendanceToDelete, setAttendanceToDelete] = useState(null);
  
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

  const handleDelete = (record) => {
    setAttendanceToDelete(record);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (attendanceToDelete) {
      try {
        await axios.delete(`${API_URL}/attendance/${attendanceToDelete.id}`);
        showToast(`Attendance record for ${attendanceToDelete.name} has been deleted successfully!`, 'success');
        setIsDeleteModalOpen(false);
        setAttendanceToDelete(null);
        fetchAttendance();
      } catch (error) {
        console.error('Error deleting attendance:', error);
        showToast('Failed to delete attendance record', 'error');
      }
    }
  };

  const formattedData = attendance.map(record => {
    return {
      id: record.id,
      studentId: record.id_number || record.student_id || '',
      name: `${record.first_name || ''} ${record.last_name || ''}`.trim(),
      year: record.year_level || record.year || '',
      strand: record.strand || '',
      date: formatDate(record.date || record.attendance_date),
      timeIn: formatTime(record.time_in || record.time_in_raw)
    };
  });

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
          record.strand || '',
          record.date || '',
          record.timeIn || '',
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `attendance_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    showToast('Attendance data exported successfully!', 'success');
  };

  useEffect(() => {
    if (isDeleteModalOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isDeleteModalOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isDeleteModalOpen) {
        setIsDeleteModalOpen(false);
        setAttendanceToDelete(null);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isDeleteModalOpen]);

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
        title="Attendance"
        description="View and manage student attendance records"
        actions={pageActions}
      />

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
      />

      <DataTable
        columns={columns}
        data={paginatedData}
        actions={(row) => (
          <button
            onClick={() => handleDelete(row)}
            className="p-2 hover:bg-red-100 rounded-md transition-colors text-gray-500 hover:text-red-600"
            title="Delete attendance record"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        )}
        currentPage={currentPage}
        itemsPerPage={tableItemsPerPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={(value) => {
          setTableItemsPerPage(value);
          setCurrentPage(1);
        }}
        totalResults={formattedData.length}
        emptyMessage="No attendance records found"
      />

      {isDeleteModalOpen && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.2)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsDeleteModalOpen(false);
              setAttendanceToDelete(null);
            }
          }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <form onSubmit={(e) => { e.preventDefault(); confirmDelete(); }}>
              <div className="p-6">
                <p className="text-center text-gray-700">
                  Are you sure you want to delete the attendance record for <span className="font-semibold">{attendanceToDelete?.name}</span>?
                </p>
                <p className="text-center text-sm text-gray-500 mt-2">
                  Date: {attendanceToDelete?.date}<br />
                  Time: {attendanceToDelete?.timeIn}
                </p>
              </div>
              <div className="flex justify-between gap-3 p-6 pt-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setAttendanceToDelete(null);
                  }}
                  className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 px-4 py-2 text-sm font-medium text-white bg-red-600 rounded hover:bg-red-700 transition-colors"
                >
                  Delete
                </button>
              </div>
            </form>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}