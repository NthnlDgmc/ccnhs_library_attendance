import React, { useState, useRef, useEffect } from 'react';
import { 
  Menu, User, LogOut, Settings, ChevronDown, Shield, 
  Calendar
} from 'lucide-react';
import LogoutModal from '../common/LogoutModal';
import AdminChangePassword from '../../pages/admin/ChangePassword';
import AdminMyProfile from '../../pages/admin/MyProfile';

const Header = ({ toggleSidebar, sidebarOpen }) => {
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const [isLogoutModalOpen, setIsLogoutModalOpen] = useState(false);
  const [isChangePasswordOpen, setIsChangePasswordOpen] = useState(false);
  const [isMyProfileOpen, setIsMyProfileOpen] = useState(false);
  const [adminName, setAdminName] = useState(() => {
    const userStr = localStorage.getItem('adminUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        const fullName = `${user.first_name || ''} ${user.last_name || ''}`.trim();
        return fullName || 'Administrator';
      } catch {
        return 'Administrator';
      }
    }
    return 'Administrator';
  });
  
  const [adminEmail, setAdminEmail] = useState(() => {
    const userStr = localStorage.getItem('adminUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        return user.email || '';
      } catch {
        return '';
      }
    }
    return '';
  });
  
  const [adminId, setAdminId] = useState(() => {
    const userStr = localStorage.getItem('adminUser');
    if (userStr) {
      try {
        const user = JSON.parse(userStr);
        return user.id_number || '';
      } catch {
        return '';
      }
    }
    return '';
  });
  
  const dropdownRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsDropdownOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const handleLogout = () => {
    localStorage.removeItem('adminUser');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
    localStorage.removeItem('sidebarOpen');
    window.location.href = '/admin-login';
  };

  const handleLogoutClick = () => {
    setIsDropdownOpen(false);
    setIsLogoutModalOpen(true);
  };

  const handleChangePasswordClick = () => {
    setIsDropdownOpen(false);
    setIsChangePasswordOpen(true);
  };

  const handleMyProfileClick = () => {
    setIsDropdownOpen(false);
    setIsMyProfileOpen(true);
  };

  const currentDate = new Date().toLocaleDateString('en-US', { 
    weekday: 'short', 
    month: 'short', 
    day: 'numeric' 
  });

  const firstName = adminName.split(' ')[0];

  return (
    <>
      <header 
        className="fixed top-0 right-0 h-16 bg-white border-b border-gray-200 flex items-center justify-between px-6 z-10 transition-all duration-300" 
        style={{ 
          left: sidebarOpen ? '16rem' : '5rem'
        }}
      >
        <div className="flex items-center gap-4">
          <button 
            onClick={toggleSidebar}
            className="p-2 hover:bg-gray-100 rounded-md transition-colors"
            aria-label="Toggle sidebar"
          >
            <Menu className="w-5 h-5 text-gray-600" />
          </button>

          <div className="hidden lg:flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-md border border-gray-200">
            <Calendar className="w-4 h-4 text-gray-500" />
            <span className="text-sm text-gray-600">{currentDate}</span>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="px-4 py-2 bg-gray-50 border border-gray-300 rounded-md flex items-center gap-2 hover:bg-gray-100 transition-colors">
              <div className="relative">
                <Shield className="w-4 h-4 text-gray-700" />
                <div className="absolute inset-0 animate-ping opacity-75">
                  <Shield className="w-4 h-4 text-gray-500" />
                </div>
              </div>
              <span className="text-sm font-semibold text-gray-800">LIBRARIAN</span>
            </div>
          </div>

          <div className="relative" ref={dropdownRef}>
            <button 
              onClick={() => setIsDropdownOpen(!isDropdownOpen)}
              className="flex items-center gap-2 p-1.5 hover:bg-gray-100 rounded-md transition-colors"
            >
              <div className="w-8 h-8 bg-gray-800 rounded-md flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
              <div className="hidden md:block text-left">
                <p className="text-sm font-medium text-gray-900">Hello, {firstName}!</p>
                <p className="text-xs text-gray-500">Administrator</p>
              </div>
              <ChevronDown 
                className={`w-4 h-4 text-gray-500 hidden md:block transition-transform duration-200 ${isDropdownOpen ? 'rotate-180' : ''}`}
              />
            </button>

            {isDropdownOpen && (
              <div className="absolute right-0 mt-2 w-72 bg-white rounded-md border border-gray-200 shadow-lg py-1 z-20">
                <div className="px-4 py-3 border-b border-gray-100">
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-gray-800 rounded-md flex items-center justify-center">
                      <User className="w-5 h-5 text-white" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-gray-900">{adminName}</p>
                      <p className="text-xs text-gray-500">{adminEmail}</p>
                      <div className="flex items-center gap-1 mt-1">
                        <div className="w-1.5 h-1.5 bg-emerald-500 rounded-full"></div>
                        <p className="text-xs text-emerald-600">Active</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* My Profile Button */}
                <button 
                  onClick={handleMyProfileClick}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <User className="w-4 h-4 text-gray-400" />
                  <span>My Profile</span>
                </button>

                {/* Change Password Button */}
                <button 
                  onClick={handleChangePasswordClick}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  <Settings className="w-4 h-4 text-gray-400" />
                  <span>Change Password</span>
                </button>

                <div className="border-t border-gray-100 my-1"></div>

                {/* Logout Button */}
                <button 
                  onClick={handleLogoutClick}
                  className="w-full flex items-center gap-3 px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                >
                  <LogOut className="w-4 h-4" />
                  <span>Sign Out</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </header>

      {/* My Profile Modal */}
      <AdminMyProfile 
        isOpen={isMyProfileOpen}
        onClose={() => setIsMyProfileOpen(false)}
      />

      {/* Change Password Modal */}
      <AdminChangePassword 
        isOpen={isChangePasswordOpen}
        onClose={() => setIsChangePasswordOpen(false)}
      />

      {/* Logout Modal */}
      <LogoutModal 
        isOpen={isLogoutModalOpen}
        onClose={() => setIsLogoutModalOpen(false)}
        onConfirm={handleLogout}
      />
    </>
  );
};

export default Header;