import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  History
} from 'lucide-react';
import logo from '../../assets/images/logo.jpg';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();

  const menuItems = [
    { path: '/student/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/student/attendance-history', icon: History, label: 'Attendance History' },
  ];

  const isActive = (path) => {
    return location.pathname === path;
  };

  return (
    <aside 
      className={`fixed left-0 top-0 h-full bg-white border-r border-gray-200 transition-all duration-300 z-20`}
      style={{ width: isOpen ? '16rem' : '5rem' }}
    >
      <div className="h-16 flex items-center px-4 border-b border-gray-200">
        {isOpen ? (
          <div className="flex items-center gap-3 overflow-hidden">
            <img 
              src={logo} 
              alt="Library Logo" 
              className="w-10 h-10 rounded-lg object-cover flex-shrink-0"
            />
            <span className="text-sm font-bold text-blue-600 whitespace-nowrap">
              LIBRARY ATTENDANCE
            </span>
          </div>
        ) : (
          <div className="flex justify-center w-full">
            <img 
              src={logo} 
              alt="L" 
              className="w-10 h-10 rounded-lg object-cover"
            />
          </div>
        )}
      </div>

      <nav className="px-3 py-6">
        <ul className="space-y-3">
          {menuItems.map((item) => {
            const Icon = item.icon;
            const active = isActive(item.path);

            return (
              <li key={item.label}>
                <NavLink
                  to={item.path}
                  className={({ isActive: linkActive }) => `w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-semibold text-sm group relative ${
                    linkActive
                      ? 'bg-gray-900 text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 flex-shrink-0 ${active ? 'text-white' : 'text-gray-600'}`} />
                  {isOpen && (
                    <span className="text-sm">{item.label}</span>
                  )}
                </NavLink>
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;