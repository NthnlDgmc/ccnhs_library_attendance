import React, { useState, useEffect } from 'react';
import Sidebar from '../../components/admin/Sidebar';
import Header from '../../components/admin/Header';
import MainContainer from '../../components/admin/MainContainer';

const AdminLayout = ({ children }) => {
  // Initialize from localStorage, default to true
  const [sidebarOpen, setSidebarOpen] = useState(() => {
    const saved = localStorage.getItem('sidebarOpen');
    return saved !== null ? JSON.parse(saved) : true;
  });

  // Update CSS variable and persist to localStorage
  useEffect(() => {
    document.documentElement.style.setProperty(
      '--sidebar-width', 
      sidebarOpen ? '16rem' : '5rem'
    );
    // Save to localStorage whenever sidebar state changes
    localStorage.setItem('sidebarOpen', JSON.stringify(sidebarOpen));
  }, [sidebarOpen]);

  const toggleSidebar = () => {
    setSidebarOpen(prev => !prev);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Sidebar isOpen={sidebarOpen} />
      <Header toggleSidebar={toggleSidebar} sidebarOpen={sidebarOpen} />
      <MainContainer sidebarOpen={sidebarOpen}>
        {children}
      </MainContainer>
    </div>
  );
};

export default AdminLayout;