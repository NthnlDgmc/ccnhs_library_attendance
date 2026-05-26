import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { 
  LayoutDashboard, 
  Clock,
  FileText,
  Users,
  ChevronDown
} from 'lucide-react';
import logo from '../../assets/images/logo.jpg';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  const [expandedMenu, setExpandedMenu] = useState(null);
  const [popoverOpen, setPopoverOpen] = useState(null);

  const menuItems = [
    { path: '/admin/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
    { path: '/admin/attendance', icon: Clock, label: 'Attendance' },
    { 
      label: 'Report',
      icon: FileText,
      path: '/admin/report',
      submenu: [
        { path: '/admin/report/daily', label: 'Daily Report' },
        { path: '/admin/report/monthly', label: 'Monthly Report' }
      ]
    },
    { path: '/admin/student', icon: Users, label: 'Student' },
  ];

  const toggleMenu = (label) => {
    setExpandedMenu(expandedMenu === label ? null : label);
  };

  const isActive = (path) => {
    if (path === '/admin/report') {
      return location.pathname.startsWith('/admin/report');
    }
    return location.pathname === path;
  };

  React.useEffect(() => {
    if (location.pathname.startsWith('/admin/report')) {
      setExpandedMenu('Report');
    } else {
      setExpandedMenu(null);
    }
  }, [location.pathname]);

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (!e.target.closest('aside') && !e.target.closest('[role="dialog"]')) {
        setPopoverOpen(null);
      }
    };

    if (popoverOpen) {
      document.addEventListener('click', handleClickOutside);
      return () => document.removeEventListener('click', handleClickOutside);
    }
  }, [popoverOpen]);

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
            const hasSubmenu = item.submenu && item.submenu.length > 0;
            const isExpanded = expandedMenu === item.label;

            return (
              <li key={item.label}>
                <button
                  onClick={() => {
                    if (hasSubmenu) {
                      if (isOpen) {
                        toggleMenu(item.label);
                      } else {
                        setPopoverOpen(popoverOpen === item.label ? null : item.label);
                      }
                    } else {
                      window.location.href = item.path;
                    }
                  }}
                  className={`w-full flex items-center justify-between gap-3 px-4 py-3 rounded-lg transition-all duration-200 font-semibold text-sm group relative ${
                    active
                      ? 'bg-gray-900 text-white shadow-md'
                      : 'text-gray-700 hover:bg-gray-50 hover:text-gray-900'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <Icon className={`w-5 h-5 transition-transform group-hover:scale-110 flex-shrink-0 ${active ? 'text-white' : 'text-gray-600'}`} />
                    {isOpen && (
                      <span className="text-sm">{item.label}</span>
                    )}
                  </div>
                  {hasSubmenu && isOpen && (
                    <ChevronDown 
                      className={`w-4 h-4 transition-transform flex-shrink-0 ${isExpanded ? 'rotate-180' : ''} ${active ? 'text-white' : 'text-gray-400'}`} 
                    />
                  )}
                </button>

                {hasSubmenu && isExpanded && isOpen && (
                  <div className="mt-2 space-y-1 ml-8">
                    {item.submenu.map((subitem) => (
                      <NavLink
                        key={subitem.path}
                        to={subitem.path}
                        className={({ isActive: linkActive }) => `
                          flex items-center gap-2 w-full text-left px-3 py-2.5 rounded-lg text-xs font-medium transition-all duration-200 ${
                            linkActive
                              ? 'bg-blue-50 text-blue-600 font-semibold'
                              : 'text-gray-600 hover:bg-gray-100 hover:text-gray-900'
                          }
                        `}
                      >
                        <span className="w-1 h-1 rounded-full bg-current"></span>
                        {subitem.label}
                      </NavLink>
                    ))}
                  </div>
                )}

                {hasSubmenu && popoverOpen === item.label && !isOpen && (
                  <div className="fixed top-24 left-20 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 py-2 animate-in fade-in slide-in-from-left-2">
                    <div className="px-4 py-2 border-b border-gray-100">
                      <div className="text-sm font-medium text-gray-900">Report</div>
                      <div className="text-xs text-gray-500">Select a report type</div>
                    </div>
                    
                    <div className="py-1">
                      {item.submenu.map((subitem) => (
                        <NavLink
                          key={subitem.path}
                          to={subitem.path}
                          onClick={() => setPopoverOpen(null)}
                          className={({ isActive: linkActive }) => `
                            flex flex-col px-4 py-2 text-sm transition-colors ${
                              linkActive
                                ? 'bg-blue-50 text-blue-600'
                                : 'text-gray-700 hover:bg-gray-50'
                            }
                          `}
                        >
                          <span className="font-medium">{subitem.label}</span>
                          <span className="text-xs text-gray-500">
                            {subitem.label === 'Daily Report' ? 'View daily records' : 'View monthly overview'}
                          </span>
                        </NavLink>
                      ))}
                    </div>
                  </div>
                )}
              </li>
            );
          })}
        </ul>
      </nav>
    </aside>
  );
};

export default Sidebar;