import React from 'react';
import { useLocation } from 'react-router-dom';

const MainContainer = ({ className = '', children, sidebarOpen }) => {
  const location = useLocation();

  return (
    <main 
      key={location.pathname}
      className={`fixed top-16 bottom-0 right-0 bg-gray-50 overflow-y-auto transition-all duration-300 ${className}`}
      style={{ 
        left: sidebarOpen ? '16rem' : '5rem',
      }}
    >
      <div className="p-6">
        {children}
      </div>
    </main>
  );
};

export default MainContainer;