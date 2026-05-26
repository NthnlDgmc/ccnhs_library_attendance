import React, { useState, useEffect } from 'react';
import { User, Mail, Calendar, X, Shield, Phone, Edit2, Save, AlertCircle, CheckCircle } from 'lucide-react';
import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const MyProfile = ({ isOpen, onClose }) => {
  const [profile, setProfile] = useState({
    id: '',
    contact_number: '',
    email: '',
    first_name: '',
    last_name: '',
    created_at: ''
  });
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [editForm, setEditForm] = useState({
    contact_number: '',
    email: '',
    first_name: '',
    last_name: ''
  });

  const userStr = localStorage.getItem('adminUser');
  let adminContactNumber = null;
  if (userStr) {
    try {
      const user = JSON.parse(userStr);
      adminContactNumber = user.contact_number;
    } catch (e) {
      console.error('Error parsing adminUser:', e);
    }
  }
  const token = localStorage.getItem('token');

  const fetchProfile = async () => {
    if (!adminContactNumber) {
      setError('Admin contact number not found');
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      setError('');
      
      const response = await axios.get(`${API_URL}/admin/profile/${adminContactNumber}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      if (response.data.success) {
        setProfile(response.data.data);
        setEditForm({
          contact_number: response.data.data.contact_number || '',
          email: response.data.data.email,
          first_name: response.data.data.first_name,
          last_name: response.data.data.last_name
        });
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
    if (isOpen && adminContactNumber) {
      fetchProfile();
    }
  }, [isOpen, adminContactNumber]);

  const handleEditChange = (e) => {
    const { name, value } = e.target;
    setEditForm(prev => ({ ...prev, [name]: value }));
    setError('');
    setSuccess('');
  };

  const validateForm = () => {
    if (!editForm.contact_number.trim()) {
      setError('Contact number is required');
      return false;
    }
    if (!editForm.email.trim()) {
      setError('Email is required');
      return false;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(editForm.email)) {
      setError('Invalid email format');
      return false;
    }
    if (!editForm.first_name.trim()) {
      setError('First name is required');
      return false;
    }
    if (!editForm.last_name.trim()) {
      setError('Last name is required');
      return false;
    }
    return true;
  };

  const handleSave = async () => {
    if (!validateForm()) return;

    setSaving(true);
    setError('');
    setSuccess('');

    try {
      const response = await axios.put(
        `${API_URL}/admin/profile/${adminContactNumber}`,
        {
          contact_number: editForm.contact_number.trim(),
          email: editForm.email.trim().toLowerCase(),
          first_name: editForm.first_name.trim(),
          last_name: editForm.last_name.trim()
        },
        {
          headers: { Authorization: `Bearer ${token}` }
        }
      );

      if (response.data.success) {
        setSuccess('Profile updated successfully!');
        setProfile({
          ...profile,
          contact_number: editForm.contact_number,
          email: editForm.email,
          first_name: editForm.first_name,
          last_name: editForm.last_name
        });
        
        const userStr = localStorage.getItem('adminUser');
        if (userStr) {
          const user = JSON.parse(userStr);
          user.contact_number = editForm.contact_number;
          user.email = editForm.email;
          user.first_name = editForm.first_name;
          user.last_name = editForm.last_name;
          localStorage.setItem('adminUser', JSON.stringify(user));
        }
        
        setIsEditing(false);
        
        setTimeout(() => setSuccess(''), 3000);
      } else {
        setError(response.data.message || 'Failed to update profile');
      }
    } catch (err) {
      console.error('Error updating profile:', err);
      setError(err.response?.data?.message || 'Failed to update profile');
    } finally {
      setSaving(false);
    }
  };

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
        if (e.target === e.currentTarget && !saving && !isEditing) {
          onClose();
        }
      }}
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white z-10 flex items-center justify-between px-6 py-4 border-b border-gray-200">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gray-900 rounded-full flex items-center justify-center">
              <Shield className="w-5 h-5 text-white" />
            </div>
            <div>
              <h2 className="text-xl font-semibold text-gray-900">Admin Profile</h2>
              <p className="text-xs text-gray-500">
                {isEditing ? 'Edit your account information' : 'View and manage your account'}
              </p>
            </div>
          </div>
          <button
            onClick={() => {
              if (!saving) {
                onClose();
                setIsEditing(false);
              }
            }}
            className="p-1 hover:bg-gray-100 rounded-md transition-colors"
            disabled={saving}
          >
            <X className="w-5 h-5 text-gray-500" />
          </button>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-t-2 border-b-2 border-gray-900"></div>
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
                className="mt-4 px-4 py-2 bg-gray-900 text-white rounded-md hover:bg-gray-800"
              >
                Retry
              </button>
            </div>
          </div>
        ) : (
          <div className="p-6 space-y-5">
            {success && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-md p-3">
                <div className="flex items-center gap-2">
                  <CheckCircle className="w-4 h-4 text-emerald-600" />
                  <p className="text-emerald-700 text-sm">{success}</p>
                </div>
              </div>
            )}

            {error && (
              <div className="bg-red-50 border border-red-200 rounded-md p-3">
                <div className="flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 text-red-600" />
                  <p className="text-red-700 text-sm">{error}</p>
                </div>
              </div>
            )}

            <div>
              <div className="flex items-center gap-2 mb-1">
                <Phone className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500">Contact Number</span>
              </div>
              {isEditing ? (
                <input
                  type="text"
                  name="contact_number"
                  value={editForm.contact_number}
                  onChange={handleEditChange}
                  disabled={saving}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter contact number"
                />
              ) : (
                <p className="text-gray-900 font-medium ml-6">{profile.contact_number || 'Not set'}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <Mail className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500">Email Address</span>
              </div>
              {isEditing ? (
                <input
                  type="email"
                  name="email"
                  value={editForm.email}
                  onChange={handleEditChange}
                  disabled={saving}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter email address"
                />
              ) : (
                <p className="text-gray-900 font-medium ml-6">{profile.email}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500">First Name</span>
              </div>
              {isEditing ? (
                <input
                  type="text"
                  name="first_name"
                  value={editForm.first_name}
                  onChange={handleEditChange}
                  disabled={saving}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter first name"
                />
              ) : (
                <p className="text-gray-900 font-medium ml-6">{profile.first_name}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <User className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500">Last Name</span>
              </div>
              {isEditing ? (
                <input
                  type="text"
                  name="last_name"
                  value={editForm.last_name}
                  onChange={handleEditChange}
                  disabled={saving}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm"
                  placeholder="Enter last name"
                />
              ) : (
                <p className="text-gray-900 font-medium ml-6">{profile.last_name}</p>
              )}
            </div>

            <div>
              <div className="flex items-center gap-2 mb-1">
                <Calendar className="w-4 h-4 text-gray-400" />
                <span className="text-xs text-gray-500">Member Since</span>
              </div>
              <p className="text-gray-500 text-sm ml-6">{formatDate(profile.created_at)}</p>
            </div>

            <div className="pt-2">
              <div className="flex items-center gap-2">
                <div className="w-2 h-2 bg-emerald-500 rounded-full"></div>
                <span className="text-xs text-gray-500">Status</span>
              </div>
              <p className="text-emerald-600 font-medium ml-6">Active</p>
            </div>

            <div className="flex gap-3 pt-4 border-t border-gray-200">
              {isEditing ? (
                <>
                  <button
                    onClick={() => {
                      setIsEditing(false);
                      setEditForm({
                        contact_number: profile.contact_number || '',
                        email: profile.email,
                        first_name: profile.first_name,
                        last_name: profile.last_name
                      });
                      setError('');
                      setSuccess('');
                    }}
                    disabled={saving}
                    className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded-md hover:bg-gray-200 transition-colors disabled:opacity-50"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSave}
                    disabled={saving}
                    className="flex-1 px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-md hover:bg-gray-800 transition-colors disabled:opacity-50 flex items-center justify-center gap-2"
                  >
                    {saving ? (
                      <>
                        <div className="animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-white"></div>
                        Saving...
                      </>
                    ) : (
                      <>
                        <Save className="w-4 h-4" />
                        Save Changes
                      </>
                    )}
                  </button>
                </>
              ) : (
                <button
                  onClick={() => setIsEditing(true)}
                  className="w-full px-4 py-2 text-sm font-medium text-white bg-gray-900 rounded-md hover:bg-gray-800 transition-colors flex items-center justify-center gap-2"
                >
                  <Edit2 className="w-4 h-4" />
                  Edit Profile
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default MyProfile;