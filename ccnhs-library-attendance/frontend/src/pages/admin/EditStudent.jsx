import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, Save, X, User, Hash, Lock, BookOpen, GraduationCap } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL;

export default function EditStudent() {
  const navigate = useNavigate();
  const { id } = useParams();
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(true);
  const [toast, setToast] = useState({
    show: false,
    message: '',
    type: 'success'
  });
  const [formData, setFormData] = useState({
    id_number: '',
    first_name: '',
    last_name: '',
    year_level: '',
    strand: '',
    is_active: true,
    password: '',
  });

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => {
      setToast({ show: false, message: '', type: 'success' });
    }, 3000);
  };

  const validateTextOnly = (value) => {
    return /^[A-Za-z\s]*$/.test(value);
  };

  const validateNumberOnly = (value) => {
    return /^\d*$/.test(value);
  };

  useEffect(() => {
    const fetchStudent = async () => {
      try {
        setFetching(true);
        
        const response = await axios.get(`${API_URL}/student/${id}`);
        
        if (response.data.success) {
          const student = response.data.data;
          
          setFormData({
            id_number: student.id_number || '',
            first_name: student.first_name || '',
            last_name: student.last_name || '',
            year_level: student.year_level ? student.year_level.toString() : '',
            strand: student.strand || '',
            is_active: student.is_active === 1 || student.is_active === true,
            password: '',
          });
        } else {
          showToast('Failed to fetch student data', 'error');
          setTimeout(() => {
            navigate('/admin/student');
          }, 1500);
        }
      } catch (error) {
        console.error('Error fetching student:', error);
        showToast(error.response?.data?.error || 'Failed to fetch student data', 'error');
        setTimeout(() => {
          navigate('/admin/student');
        }, 1500);
      } finally {
        setFetching(false);
      }
    };

    if (id) {
      fetchStudent();
    }
  }, [id, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFormData(prev => ({
        ...prev,
        [name]: checked
      }));
      return;
    }

    if (name === 'first_name' || name === 'last_name' || name === 'strand') {
      if ((validateTextOnly(value) || value === '') && value.length <= 50) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else if (name === 'year_level') {
      if ((validateNumberOnly(value) || value === '') && value.length <= 20) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else if (name === 'id_number') {
      if (value.length <= 20) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else if (name === 'password') {
      if (value.length <= 72) {
        setFormData(prev => ({
          ...prev,
          [name]: value
        }));
      }
    } else {
      setFormData(prev => ({
        ...prev,
        [name]: value
      }));
    }
  };

  const validateForm = () => {
    if (!formData.id_number.trim()) {
      showToast('ID Number is required', 'error');
      return false;
    }
    if (formData.id_number.length > 20) {
      showToast('ID Number must not exceed 20 characters', 'error');
      return false;
    }
    
    if (!formData.first_name.trim()) {
      showToast('First name is required', 'error');
      return false;
    }
    if (formData.first_name.length > 50) {
      showToast('First name must not exceed 50 characters', 'error');
      return false;
    }
    
    if (!formData.last_name.trim()) {
      showToast('Last name is required', 'error');
      return false;
    }
    if (formData.last_name.length > 50) {
      showToast('Last name must not exceed 50 characters', 'error');
      return false;
    }
    
    if (!formData.year_level.trim()) {
      showToast('Year level is required', 'error');
      return false;
    }
    if (formData.year_level.length > 20) {
      showToast('Year level must not exceed 20 characters', 'error');
      return false;
    }
    
    if (!formData.strand.trim()) {
      showToast('Strand is required', 'error');
      return false;
    }
    if (formData.strand.length > 50) {
      showToast('Strand must not exceed 50 characters', 'error');
      return false;
    }
    
    if (formData.password && formData.password.length > 0) {
      if (formData.password.length < 8) {
        showToast('Password must be at least 8 characters', 'error');
        return false;
      }
      if (formData.password.length > 72) {
        showToast('Password must not exceed 72 characters', 'error');
        return false;
      }
    }

    if (!validateTextOnly(formData.first_name)) {
      showToast('First name should only contain letters and spaces', 'error');
      return false;
    }
    if (!validateTextOnly(formData.last_name)) {
      showToast('Last name should only contain letters and spaces', 'error');
      return false;
    }
    if (!validateTextOnly(formData.strand)) {
      showToast('Strand should only contain letters and spaces', 'error');
      return false;
    }

    if (!validateNumberOnly(formData.year_level)) {
      showToast('Year level should only contain numbers', 'error');
      return false;
    }

    return true;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
    
    setLoading(true);

    try {
      const updateData = {
        id_number: formData.id_number.trim(),
        first_name: formData.first_name.trim(),
        last_name: formData.last_name.trim(),
        year_level: formData.year_level ? formData.year_level.trim() : null,
        strand: formData.strand ? formData.strand.trim() : null,
        is_active: formData.is_active ? 1 : 0,
      };
      
      if (formData.password && formData.password.trim()) {
        updateData.password = formData.password.trim();
      }
      
      const response = await axios.put(`${API_URL}/student/${id}`, updateData);

      if (response.data.success) {
        showToast('Student updated successfully!', 'success');
        setTimeout(() => {
          navigate('/admin/student');
        }, 1500);
      } else {
        showToast(response.data.error || 'Failed to update student', 'error');
      }
    } catch (err) {
      console.error('Error updating student:', err);
      
      let errorMessage = 'Failed to update student';
      if (err.response) {
        errorMessage = err.response.data?.error || err.response.statusText || errorMessage;
      } else if (err.request) {
        errorMessage = 'No response from server. Please check if the server is running.';
      } else {
        errorMessage = err.message;
      }
      
      showToast(errorMessage, 'error');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    navigate('/admin/student');
  };

  const handleBack = () => {
    navigate('/admin/student');
  };

  if (fetching) {
    return null;
  }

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

      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-4xl font-semibold text-gray-900">Edit Student</h1>
          <p className="text-gray-500 text-sm mt-2">Update student record</p>
        </div>
        <button
          onClick={handleBack}
          className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 rounded-md transition-colors font-semibold text-sm border border-gray-300 hover:bg-gray-50 hover:border-gray-400"
        >
          <ArrowLeft className="w-4 h-4" />
          Back
        </button>
      </div>

      <div className="bg-white rounded-md border border-gray-200 shadow-sm p-6">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2.5">
                ID Number *
              </label>
              <div className="relative">
                <Hash className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="id_number"
                  value={formData.id_number}
                  onChange={handleInputChange}
                  required
                  maxLength="20"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter ID number"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Maximum 20 characters</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2.5">
                First Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="first_name"
                  value={formData.first_name}
                  onChange={handleInputChange}
                  required
                  maxLength="50"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter first name (letters only)"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Letters and spaces only, maximum 50 characters</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2.5">
                Last Name *
              </label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="last_name"
                  value={formData.last_name}
                  onChange={handleInputChange}
                  required
                  maxLength="50"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter last name (letters only)"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Letters and spaces only, maximum 50 characters</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2.5">
                Year Level *
              </label>
              <div className="relative">
                <GraduationCap className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="year_level"
                  value={formData.year_level}
                  onChange={handleInputChange}
                  required
                  maxLength="20"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter year level (e.g., 11, 12)"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Numbers only, maximum 20 characters</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2.5">
                Strand *
              </label>
              <div className="relative">
                <BookOpen className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="text"
                  name="strand"
                  value={formData.strand}
                  onChange={handleInputChange}
                  required
                  maxLength="50"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter strand (e.g., STEM, ABM, HUMSS)"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Letters and spaces only, maximum 50 characters</p>
            </div>

            <div>
              <label className="block text-sm font-semibold text-gray-900 mb-2.5">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <input
                  type="password"
                  name="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  minLength="8"
                  maxLength="72"
                  className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Leave blank to keep current password"
                />
              </div>
              <p className="text-xs text-gray-500 mt-1">Leave blank to keep current password. Password must be 8-72 characters if changed.</p>
            </div>
          </div>

          <div className="border-t border-gray-200 pt-6">
            <label className="block text-sm font-semibold text-gray-900 mb-3">
              Status
            </label>
            <div className="flex gap-4">
              <label
                className={`flex items-center gap-3 px-5 py-2.5 rounded-md cursor-pointer transition-all ${
                  formData.is_active === true
                    ? 'bg-emerald-50 border border-emerald-300 text-emerald-700'
                    : 'bg-gray-50 border border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <input
                  type="radio"
                  name="is_active"
                  value="true"
                  checked={formData.is_active === true}
                  onChange={() => setFormData(prev => ({ ...prev, is_active: true }))}
                  className="w-4 h-4 text-emerald-600 focus:ring-emerald-500"
                />
                <span className="text-sm font-medium">Active</span>
              </label>
              <label
                className={`flex items-center gap-3 px-5 py-2.5 rounded-md cursor-pointer transition-all ${
                  formData.is_active === false
                    ? 'bg-red-50 border border-red-300 text-red-700'
                    : 'bg-gray-50 border border-gray-300 text-gray-700 hover:bg-gray-100'
                }`}
              >
                <input
                  type="radio"
                  name="is_active"
                  value="false"
                  checked={formData.is_active === false}
                  onChange={() => setFormData(prev => ({ ...prev, is_active: false }))}
                  className="w-4 h-4 text-red-600 focus:ring-red-500"
                />
                <span className="text-sm font-medium">Inactive</span>
              </label>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 pt-6 border-t border-gray-200">
            <button
              type="button"
              onClick={handleCancel}
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-white text-gray-900 rounded-md transition-colors font-semibold text-sm border border-gray-300 hover:bg-gray-50 hover:border-gray-400 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <X className="w-4 h-4" />
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex items-center gap-2 px-5 py-2.5 bg-gray-900 hover:bg-gray-800 text-white rounded-md transition-colors font-semibold text-sm shadow-sm disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {loading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                  Updating...
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  Update Student
                </>
              )}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}