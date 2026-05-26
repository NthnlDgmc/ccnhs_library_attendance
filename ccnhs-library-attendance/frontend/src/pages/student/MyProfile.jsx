import React, { useState, useEffect } from 'react';
import { User, BookOpen, GraduationCap, Calendar, X, UserCheck, Award, Clock } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const MyProfile = ({ isOpen, onClose }) => {
  const [profile, setProfile] = useState({
    id_number: '',
    first_name: '',
    last_name: '',
    year_level: '',
    strand: '',
    is_active: true,
    created_at: '',
    total_visits: 0,
    attendance_days: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Get student ID from localStorage
  const studentId = localStorage.getItem('studentId');
  const token = localStorage.getItem('token');
  const studentUser = localStorage.getItem('studentUser');
  let studentIdNumber = studentId;
  
  if (!studentIdNumber && studentUser) {
    try {
      const user = JSON.parse(studentUser);
      studentIdNumber = user.id_number;
    } catch (e) {
      console.error('Error parsing studentUser:', e);
    }
  }

  // Fetch student profile
  const fetchProfile = async () => {
    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(`${API_URL}/student/profile/${studentIdNumber}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setProfile(response.data.data);
      } else {
        setError('Failed to load profile');
      }
    } catch (err) {
      console.error('Error fetching profile:', err);
      setError(err.response?.data?.message || 'Failed to load profile');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen && studentIdNumber) {
      fetchProfile();
    }
  }, [isOpen, studentIdNumber]);

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0, 0, 0, 0.5)' }}
      onClick={(e) => {
        if (e.target === e.currentTarget) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
              <User className="w-5 h-5 text-blue-600" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">My Profile</h2>
              <p className="text-xs text-gray-500">Your personal information and statistics</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1 hover:bg-gray-100 rounded-md transition-colors"
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-blue-600"></div>
          </div>
        ) : error ? (
          <div className="flex items-center justify-center py-12">
            <div className="text-center">
              <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
                <X className="w-8 h-8 text-red-600" />
              </div>
              <p className="text-gray-600">{error}</p>
              <button
                onClick={fetchProfile}
                className="mt-4 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-6">
            {/* Profile Header with Avatar */}
            <div className="flex items-center gap-4 pb-4 border-b border-gray-200">
              <div className="w-20 h-20 bg-gradient-to-br from-blue-500 to-blue-700 rounded-full flex items-center justify-center">
                <span className="text-2xl font-bold text-white">
                  {profile.first_name?.charAt(0)}{profile.last_name?.charAt(0)}
                </span>
              </div>
              <div>
                <h3 className="text-xl font-bold text-gray-900">
                  {profile.first_name} {profile.last_name}
                </h3>
                <p className="text-sm text-gray-500">Student ID: {profile.id_number}</p>
                <div className="flex items-center gap-2 mt-1">
                  <div className={`w-2 h-2 rounded-full ${profile.is_active ? 'bg-emerald-500' : 'bg-red-500'}`}></div>
                  <span className={`text-xs font-medium ${profile.is_active ? 'text-emerald-600' : 'text-red-600'}`}>
                    {profile.is_active ? 'Active' : 'Inactive'}
                  </span>
                </div>
              </div>
            </div>

            {/* Statistics Cards */}
            <div className="grid grid-cols-2 gap-4">
              <div className="bg-gradient-to-br from-sky-50 to-sky-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Award className="w-4 h-4 text-sky-600" />
                  <span className="text-xs font-medium text-sky-600 uppercase">Total Visits</span>
                </div>
                <p className="text-2xl font-bold text-sky-900">{profile.total_visits || 0}</p>
                <p className="text-xs text-sky-700 mt-1">Library visits</p>
              </div>
              <div className="bg-gradient-to-br from-purple-50 to-purple-100 rounded-lg p-4">
                <div className="flex items-center gap-2 mb-2">
                  <Clock className="w-4 h-4 text-purple-600" />
                  <span className="text-xs font-medium text-purple-600 uppercase">Attendance Days</span>
                </div>
                <p className="text-2xl font-bold text-purple-900">{profile.attendance_days || 0}</p>
                <p className="text-xs text-purple-700 mt-1">Days present</p>
              </div>
            </div>

            {/* Personal Information */}
            <div className="space-y-4">
              <h4 className="text-sm font-semibold text-gray-700 uppercase tracking-wider border-b border-gray-200 pb-2">
                Personal Information
              </h4>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">First Name</span>
                  </div>
                  <p className="text-gray-900 font-medium">{profile.first_name}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <User className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">Last Name</span>
                  </div>
                  <p className="text-gray-900 font-medium">{profile.last_name}</p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <GraduationCap className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">Year Level</span>
                  </div>
                  <p className="text-gray-900 font-medium">Grade {profile.year_level}</p>
                </div>
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <BookOpen className="w-4 h-4 text-gray-400" />
                    <span className="text-xs text-gray-500">Strand</span>
                  </div>
                  <p className="text-gray-900 font-medium">{profile.strand}</p>
                </div>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <UserCheck className="w-4 h-4 text-gray-400" />
                  <span className="text-xs text-gray-500">Student ID Number</span>
                </div>
                <p className="text-gray-900 font-medium">{profile.id_number}</p>
              </div>

              <div>
                <div className="flex items-center gap-2 mb-1">
                  <Calendar className="w-4 h-4 text-gray-400" />
                  <span className="text-xs text-gray-500">Member Since</span>
                </div>
                <p className="text-gray-900 font-medium">{formatDate(profile.created_at)}</p>
              </div>
            </div>

            {/* Close Button */}
            <div className="pt-4 border-t border-gray-200">
              <button
                onClick={onClose}
                className="w-full px-4 py-2 text-sm font-medium text-white bg-blue-600 rounded-md hover:bg-blue-700 transition-colors"
              >
                Close
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProfile;