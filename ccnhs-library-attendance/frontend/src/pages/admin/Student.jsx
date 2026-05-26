import { useState, useEffect, useCallback, useRef } from 'react';
import { createPortal } from 'react-dom';
import { useNavigate } from 'react-router-dom';
import { Plus, Download, Edit, Trash2, Upload, X } from 'lucide-react';
import axios from 'axios';
import PageHeader from '../../components/admin/common/PageHeader';
import FilterPanel from '../../components/admin/common/FilterPanel';
import DataTable from '../../components/admin/common/DataTable';

const API_URL = import.meta.env.VITE_API_URL;

export default function Students() {
  const navigate = useNavigate();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [debouncedSearchTerm, setDebouncedSearchTerm] = useState('');
  const [filterStrand, setFilterStrand] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterGrade, setFilterGrade] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [tableItemsPerPage, setTableItemsPerPage] = useState(10);
  const [filterOptions, setFilterOptions] = useState({
    years: [],
    strands: [],
    statuses: []
  });
  const [isInitialLoad, setIsInitialLoad] = useState(true);
  
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  
  const [isBulkUploadOpen, setIsBulkUploadOpen] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);
  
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

  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearchTerm(searchTerm);
    }, 500);

    return () => clearTimeout(timer);
  }, [searchTerm]);

  const fetchStudents = useCallback(async () => {
    try {
      if (isInitialLoad) {
        setLoading(true);
      }
      
      const params = new URLSearchParams();
      if (debouncedSearchTerm) params.append('search', debouncedSearchTerm);
      if (filterGrade) params.append('year', filterGrade);
      if (filterStrand) params.append('strand', filterStrand);
      if (filterStatus) params.append('status', filterStatus);
      
      const response = await axios.get(`${API_URL}/student`, { params });
      
      if (response.data.success) {
        setStudents(response.data.data);
        setFilterOptions({
          years: response.data.filters.years || [],
          strands: response.data.filters.strands || [],
          statuses: response.data.filters.statuses || []
        });
      }
    } catch (error) {
      console.error('Error fetching students:', error);
      showToast('Failed to fetch students', 'error');
    } finally {
      setLoading(false);
      setIsInitialLoad(false);
      
      if (shouldRestoreFocusRef.current && searchInputRef.current) {
        searchInputRef.current.focus();
        shouldRestoreFocusRef.current = false;
      }
    }
  }, [debouncedSearchTerm, filterGrade, filterStrand, filterStatus, isInitialLoad]);

  useEffect(() => {
    fetchStudents();
  }, [fetchStudents]);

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

  const formattedStudents = students.map(student => ({
    id: student.id,
    studentId: student.studentId,
    name: student.name,
    year: student.year,
    strand: student.strand,
    status: student.status,
    regDate: formatDate(student.regDate)
  }));

  const getStatusColor = (status) => {
    return status === 'Active'
      ? 'bg-emerald-100 text-emerald-800'
      : 'bg-red-100 text-red-800';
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
      key: 'status', 
      label: 'STATUS',
      cellClassName: 'text-gray-600',
      render: (value) => (
        <span className={`px-3 py-1.5 rounded-md text-xs font-semibold inline-block ${getStatusColor(value)}`}>
          {value}
        </span>
      )
    },
    { 
      key: 'regDate', 
      label: 'REG. DATE',
      cellClassName: 'text-gray-700'
    },
  ];

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const handleAddStudent = () => {
    navigate('/admin/add-student');
  };

  const handleEdit = (record) => {
    navigate(`/admin/edit-student/${record.id}`);
  };

  const handleDelete = (record) => {
    setStudentToDelete(record);
    setIsDeleteModalOpen(true);
  };

  const confirmDelete = async () => {
    if (studentToDelete) {
      try {
        await axios.delete(`${API_URL}/student/${studentToDelete.id}`);
        showToast(`${studentToDelete.name} has been deleted successfully!`, 'success');
        setIsDeleteModalOpen(false);
        setStudentToDelete(null);
        fetchStudents();
      } catch (error) {
        console.error('Error deleting student:', error);
        showToast('Failed to delete student', 'error');
      }
    }
  };

  const handleExport = () => {
    const csv = [
      ['Student ID', 'Name', 'Year', 'Strand', 'Status', 'Reg. Date'].join(','),
      ...formattedStudents.map((record) =>
        [
          record.studentId,
          `"${record.name}"`,
          record.year || '',
          record.strand,
          record.status,
          record.regDate || '',
        ].join(',')
      ),
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'students.csv';
    a.click();
    
    showToast('Students data exported successfully!', 'success');
  };

  const handleFileSelect = (e) => {
    const file = e.target.files[0];
    if (file && file.type === 'text/csv') {
      setSelectedFile(file);
    } else {
      showToast('Please select a valid CSV file', 'error');
      setSelectedFile(null);
    }
  };

  const handleBulkUpload = async () => {
    if (!selectedFile) {
      showToast('Please select a CSV file first', 'error');
      return;
    }

    setUploading(true);
    setUploadProgress(0);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      const response = await axios.post(`${API_URL}/student/bulk`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        onUploadProgress: (progressEvent) => {
          const percentCompleted = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          setUploadProgress(percentCompleted);
        },
      });

      if (response.data.success) {
        showToast(response.data.message || 'Students uploaded successfully!', 'success');
        setIsBulkUploadOpen(false);
        setSelectedFile(null);
        setUploadProgress(0);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
        fetchStudents();
      } else {
        showToast(response.data.error || 'Failed to upload students', 'error');
      }
    } catch (error) {
      console.error('Error uploading students:', error);
      const errorMessage = error.response?.data?.error || 'Failed to upload students';
      showToast(errorMessage, 'error');
    } finally {
      setUploading(false);
    }
  };

  const downloadTemplate = () => {
    const template = [
      ['id_number', 'first_name', 'last_name', 'year_level', 'strand', 'password'],
      ['2024-0001', 'Juan', 'Dela Cruz', '11', 'STEM', 'password123'],
      ['2024-0002', 'Maria', 'Santos', '12', 'ABM', 'password123'],
    ].join('\n');

    const blob = new Blob([template], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'student_template.csv';
    a.click();
    showToast('Template downloaded successfully!', 'success');
  };

  const start = (currentPage - 1) * tableItemsPerPage;
  const paginatedData = formattedStudents.slice(start, start + tableItemsPerPage);

  useEffect(() => {
    if (isDeleteModalOpen || isBulkUploadOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isDeleteModalOpen, isBulkUploadOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isDeleteModalOpen) {
        setIsDeleteModalOpen(false);
        setStudentToDelete(null);
      }
      if (e.key === 'Escape' && isBulkUploadOpen) {
        setIsBulkUploadOpen(false);
        setSelectedFile(null);
        setUploadProgress(0);
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isDeleteModalOpen, isBulkUploadOpen]);

  if (loading && isInitialLoad) {
    return null;
  }

  const pageActions = (
    <>
      <button 
        onClick={handleAddStudent}
        className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-md transition-colors font-semibold text-sm shadow-sm"
      >
        <Plus className="w-4 h-4" />
        Add Student
      </button>
      <button
        onClick={() => setIsBulkUploadOpen(true)}
        className="flex items-center gap-2 px-5 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-md transition-colors font-semibold text-sm shadow-sm"
      >
        <Upload className="w-4 h-4" />
        Bulk Upload
      </button>
      <button
        onClick={handleExport}
        className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 rounded-md transition-colors font-semibold text-sm border border-gray-300 hover:bg-gray-50 hover:border-gray-400"
      >
        <Download className="w-4 h-4" />
        Export
      </button>
    </>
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
        title="Students"
        description="Manage and view all student records"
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
        filterStatus={filterStatus}
        onFilterStatusChange={(value) => {
          setFilterStatus(value);
          setCurrentPage(1);
        }}
        yearOptions={filterOptions.years}
        strandOptions={filterOptions.strands}
        statusOptions={filterOptions.statuses}
        showStatusFilter={true}
      />

      <DataTable
        columns={columns}
        data={paginatedData}
        actions={(row) => (
          <>
            <button
              onClick={() => handleEdit(row)}
              className="p-2 hover:bg-amber-100 rounded-md transition-colors text-gray-500 hover:text-amber-600"
              title="Edit student"
            >
              <Edit className="w-4 h-4" />
            </button>
            <button
              onClick={() => handleDelete(row)}
              className="p-2 hover:bg-red-100 rounded-md transition-colors text-gray-500 hover:text-red-600"
              title="Delete student"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </>
        )}
        currentPage={currentPage}
        itemsPerPage={tableItemsPerPage}
        onPageChange={setCurrentPage}
        onItemsPerPageChange={(value) => {
          setTableItemsPerPage(value);
          setCurrentPage(1);
        }}
        totalResults={formattedStudents.length}
        emptyMessage="No records found"
      />

      {/* Delete Confirmation Modal */}
      {isDeleteModalOpen && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.2)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget) {
              setIsDeleteModalOpen(false);
              setStudentToDelete(null);
            }
          }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
            <form onSubmit={(e) => { e.preventDefault(); confirmDelete(); }}>
              <div className="p-6">
                <p className="text-center text-gray-700">
                  Are you sure you want to delete <span className="font-semibold">{studentToDelete?.name}</span>?
                </p>
              </div>
              <div className="flex justify-between gap-3 p-6 pt-0">
                <button
                  type="button"
                  onClick={() => {
                    setIsDeleteModalOpen(false);
                    setStudentToDelete(null);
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

      {/* Bulk Upload Modal */}
      {isBulkUploadOpen && createPortal(
        <div 
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: 'rgba(0, 0, 0, 0.5)' }}
          onClick={(e) => {
            if (e.target === e.currentTarget && !uploading) {
              setIsBulkUploadOpen(false);
              setSelectedFile(null);
              setUploadProgress(0);
            }
          }}
        >
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full">
            <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200">
              <h2 className="text-xl font-semibold text-gray-900">Bulk Upload Students</h2>
              <button
                onClick={() => {
                  if (!uploading) {
                    setIsBulkUploadOpen(false);
                    setSelectedFile(null);
                    setUploadProgress(0);
                  }
                }}
                className="p-1 hover:bg-gray-100 rounded-md transition-colors"
                disabled={uploading}
              >
                <X className="w-5 h-5 text-gray-500" />
              </button>
            </div>
            
            <div className="p-6 space-y-4">
              <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                <p className="text-sm text-blue-800 font-medium mb-2">CSV Format Requirements:</p>
                <ul className="text-xs text-blue-700 space-y-1 list-disc list-inside">
                  <li>Columns: id_number, first_name, last_name, year_level, strand, password</li>
                  <li>id_number must be unique</li>
                  <li>password must be at least 8 characters</li>
                  <li>year_level must be numbers only</li>
                  <li>First name, last name, strand: letters and spaces only</li>
                </ul>
                <button
                  onClick={downloadTemplate}
                  className="mt-3 text-xs text-blue-600 hover:text-blue-800 font-medium underline"
                >
                  Download Template CSV
                </button>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-900 mb-2">
                  Select CSV File
                </label>
                <input
                  type="file"
                  accept=".csv"
                  onChange={handleFileSelect}
                  ref={fileInputRef}
                  disabled={uploading}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-gray-900 disabled:bg-gray-100 disabled:cursor-not-allowed"
                />
                <p className="text-xs text-gray-500 mt-1">Maximum file size: 5MB</p>
              </div>
              
              {selectedFile && !uploading && (
                <div className="bg-gray-50 rounded-md p-3">
                  <p className="text-sm text-gray-700">
                    <span className="font-semibold">Selected file:</span> {selectedFile.name}
                  </p>
                  <p className="text-xs text-gray-500 mt-1">
                    Size: {(selectedFile.size / 1024).toFixed(2)} KB
                  </p>
                </div>
              )}
              
              {uploadProgress > 0 && uploading && (
                <div className="space-y-2">
                  <div className="flex justify-between text-xs text-gray-600">
                    <span>Uploading...</span>
                    <span>{uploadProgress}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2 overflow-hidden">
                    <div 
                      className="bg-blue-600 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${uploadProgress}%` }}
                    />
                  </div>
                </div>
              )}
            </div>
            
            <div className="flex justify-end gap-3 px-6 py-4 border-t border-gray-200 bg-gray-50">
              <button
                type="button"
                onClick={() => {
                  setIsBulkUploadOpen(false);
                  setSelectedFile(null);
                  setUploadProgress(0);
                }}
                disabled={uploading}
                className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleBulkUpload}
                disabled={!selectedFile || uploading}
                className="px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {uploading ? 'Uploading...' : 'Upload CSV'}
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
}