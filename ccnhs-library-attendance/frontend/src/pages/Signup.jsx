import { useState } from 'react';
import { UserPlus, User, Mail, Lock, Eye, EyeOff, AlertCircle, Loader2, CheckCircle, Phone } from 'lucide-react';
import logo from '../assets/images/logo.jpg';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

export default function AdminSignup() {
  const [formData, setFormData] = useState({
    contact_number: '',
    email: '',
    first_name: '',
    last_name: '',
    password: '',
    confirm_password: ''
  });
  
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errors, setErrors] = useState([]);
  const [success, setSuccess] = useState(false);
  const [fieldErrors, setFieldErrors] = useState({});

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
    if (fieldErrors[name]) {
      setFieldErrors(prev => ({ ...prev, [name]: '' }));
    }
    if (errors.length > 0) {
      setErrors([]);
    }
  };

  const validateForm = () => {
    const newFieldErrors = {};
    const validationErrors = [];

    if (!formData.contact_number || !formData.contact_number.trim()) {
      newFieldErrors.contact_number = 'Contact number is required';
      validationErrors.push('Contact number is required');
    }

    if (!formData.email || !formData.email.trim()) {
      newFieldErrors.email = 'Email is required';
      validationErrors.push('Email is required');
    } else {
      const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
      if (!emailRegex.test(formData.email)) {
        newFieldErrors.email = 'Invalid email format';
        validationErrors.push('Invalid email format');
      }
    }

    if (!formData.first_name || !formData.first_name.trim()) {
      newFieldErrors.first_name = 'First name is required';
      validationErrors.push('First name is required');
    }

    if (!formData.last_name || !formData.last_name.trim()) {
      newFieldErrors.last_name = 'Last name is required';
      validationErrors.push('Last name is required');
    }

    if (!formData.password || !formData.password.trim()) {
      newFieldErrors.password = 'Password is required';
      validationErrors.push('Password is required');
    } else {
      const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d)[A-Za-z\d]{8,}$/;
      if (!passwordRegex.test(formData.password)) {
        newFieldErrors.password = 'Password must be at least 8 characters with at least one letter and one number';
        validationErrors.push('Password must be at least 8 characters with at least one letter and one number');
      }
    }

    if (!formData.confirm_password) {
      newFieldErrors.confirm_password = 'Please confirm your password';
      validationErrors.push('Please confirm your password');
    } else if (formData.password !== formData.confirm_password) {
      newFieldErrors.confirm_password = 'Passwords do not match';
      validationErrors.push('Passwords do not match');
    }

    setFieldErrors(newFieldErrors);
    return validationErrors;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    const validationErrors = validateForm();
    
    if (validationErrors.length > 0) {
      setErrors(validationErrors);
      return;
    }

    setLoading(true);
    setErrors([]);
    setSuccess(false);

    try {
      const response = await fetch(`${API_URL}/admin/signup`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          contact_number: formData.contact_number.trim(),
          email: formData.email.trim().toLowerCase(),
          first_name: formData.first_name.trim(),
          last_name: formData.last_name.trim(),
          password: formData.password,
          confirm_password: formData.confirm_password
        }),
      });

      const data = await response.json();

      if (response.ok && data.success) {
        setSuccess(true);
        setFormData({
          contact_number: '',
          email: '',
          first_name: '',
          last_name: '',
          password: '',
          confirm_password: ''
        });
        setTimeout(() => {
          window.location.href = '/admin-login';
        }, 2000);
      } else {
        if (data.errors && Array.isArray(data.errors)) {
          setErrors(data.errors);
          const newFieldErrors = {};
          data.errors.forEach(err => {
            if (err.toLowerCase().includes('contact')) {
              newFieldErrors.contact_number = err;
            } else if (err.toLowerCase().includes('email')) {
              newFieldErrors.email = err;
            } else if (err.toLowerCase().includes('password')) {
              newFieldErrors.password = err;
            } else if (err.toLowerCase().includes('first name')) {
              newFieldErrors.first_name = err;
            } else if (err.toLowerCase().includes('last name')) {
              newFieldErrors.last_name = err;
            }
          });
          setFieldErrors(newFieldErrors);
        } else if (data.error) {
          setErrors([data.error]);
        } else {
          setErrors(['Failed to create admin account. Please try again.']);
        }
      }
    } catch (error) {
      console.error('Signup error:', error);
      setErrors(['Network error. Please check your connection and try again.']);
    } finally {
      setLoading(false);
    }
  };

  if (success) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-lg border border-gray-200 shadow-sm p-8 text-center">
            <div className="flex justify-center mb-6">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center">
                <CheckCircle className="w-8 h-8 text-green-600" />
              </div>
            </div>
            <h2 className="text-2xl font-semibold text-gray-900 mb-2">Registration Successful!</h2>
            <p className="text-gray-500 mb-6">
              Your admin account has been created. Redirecting to login...
            </p>
            <div className="animate-pulse">
              <div className="w-12 h-12 border-4 border-gray-200 border-t-gray-900 rounded-full mx-auto"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4 py-8">
      <div className="w-full max-w-md">
        <div className="bg-white rounded-lg border border-gray-200 shadow-sm">
          <div className="p-6 sm:p-8">
            <div className="text-center mb-8">
              <div className="flex justify-center mb-4">
                <div className="w-16 h-16 bg-white rounded-md flex items-center justify-center border border-gray-200">
                  <img src={logo} alt="Logo" className="h-12 w-12 object-contain" />
                </div>
              </div>
              <h1 className="text-2xl font-semibold text-gray-900 mb-2">
                Admin Registration
              </h1>
              <p className="text-gray-500 text-sm">
                Create a new administrator account
              </p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-5">
              {errors.length > 0 && (
                <div className="bg-red-50 border border-red-200 rounded-md p-4">
                  <div className="flex items-start gap-2">
                    <AlertCircle className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                    <div className="flex-1">
                      {errors.map((error, index) => (
                        <p key={index} className="text-red-700 text-sm">{error}</p>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1">
                <label htmlFor="contact_number" className="block text-sm font-medium text-gray-900">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Phone className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    id="contact_number"
                    name="contact_number"
                    value={formData.contact_number}
                    onChange={handleChange}
                    placeholder="Enter contact number"
                    className={`w-full pl-9 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm ${
                      fieldErrors.contact_number ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                </div>
                {fieldErrors.contact_number && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.contact_number}</p>
                )}
              </div>

              <div className="space-y-1">
                <label htmlFor="email" className="block text-sm font-medium text-gray-900">
                  Email Address <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type="email"
                    id="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    placeholder="admin@example.com"
                    className={`w-full pl-9 pr-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm ${
                      fieldErrors.email ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                </div>
                {fieldErrors.email && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.email}</p>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <label htmlFor="first_name" className="block text-sm font-medium text-gray-900">
                    First Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="first_name"
                    name="first_name"
                    value={formData.first_name}
                    onChange={handleChange}
                    placeholder="John"
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm ${
                      fieldErrors.first_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {fieldErrors.first_name && (
                    <p className="text-red-500 text-xs mt-1">{fieldErrors.first_name}</p>
                  )}
                </div>

                <div className="space-y-1">
                  <label htmlFor="last_name" className="block text-sm font-medium text-gray-900">
                    Last Name <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    id="last_name"
                    name="last_name"
                    value={formData.last_name}
                    onChange={handleChange}
                    placeholder="Doe"
                    className={`w-full px-3 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm ${
                      fieldErrors.last_name ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  {fieldErrors.last_name && (
                    <p className="text-red-500 text-xs mt-1">{fieldErrors.last_name}</p>
                  )}
                </div>
              </div>

              <div className="space-y-1">
                <label htmlFor="password" className="block text-sm font-medium text-gray-900">
                  Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type={showPassword ? "text" : "password"}
                    id="password"
                    name="password"
                    value={formData.password}
                    onChange={handleChange}
                    placeholder="Minimum 8 chars with letter and number"
                    className={`w-full pl-9 pr-9 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm ${
                      fieldErrors.password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
                {fieldErrors.password && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.password}</p>
                )}
                <p className="text-gray-400 text-xs mt-1">
                  Must be at least 8 characters with at least one letter and one number
                </p>
              </div>

              <div className="space-y-1">
                <label htmlFor="confirm_password" className="block text-sm font-medium text-gray-900">
                  Confirm Password <span className="text-red-500">*</span>
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-4 w-4 text-gray-400" />
                  </div>
                  <input
                    type={showConfirmPassword ? "text" : "password"}
                    id="confirm_password"
                    name="confirm_password"
                    value={formData.confirm_password}
                    onChange={handleChange}
                    placeholder="Confirm your password"
                    className={`w-full pl-9 pr-9 py-2 border rounded-md focus:outline-none focus:ring-2 focus:ring-gray-900 focus:border-transparent text-sm ${
                      fieldErrors.confirm_password ? 'border-red-500' : 'border-gray-300'
                    }`}
                    disabled={loading}
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                    className="absolute inset-y-0 right-0 pr-3 flex items-center"
                  >
                    {showConfirmPassword ? (
                      <EyeOff className="h-4 w-4 text-gray-400" />
                    ) : (
                      <Eye className="h-4 w-4 text-gray-400" />
                    )}
                  </button>
                </div>
                {fieldErrors.confirm_password && (
                  <p className="text-red-500 text-xs mt-1">{fieldErrors.confirm_password}</p>
                )}
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-gray-900 hover:bg-gray-800 text-white font-semibold py-2.5 rounded-md transition-colors disabled:opacity-60 disabled:cursor-not-allowed mt-6 flex items-center justify-center gap-2 text-sm"
              >
                {loading ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin" />
                    <span>Creating account...</span>
                  </>
                ) : (
                  <>
                    <UserPlus className="w-4 h-4" />
                    <span>Create Admin Account</span>
                  </>
                )}
              </button>
            </form>
          </div>

          <div className="bg-gray-50 border-t border-gray-200 px-6 py-4 rounded-b-lg">
            <p className="text-center text-gray-500 text-sm">
              Already have an account?{' '}
              <a href="/admin-login" className="text-gray-900 font-medium hover:underline">
                Sign in here
              </a>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}