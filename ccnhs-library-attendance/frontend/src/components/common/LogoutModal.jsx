// src/components/common/LogoutModal.jsx
import React, { useEffect } from 'react';

const LogoutModal = ({ isOpen, onClose, onConfirm }) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div 
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      style={{ background: 'rgba(0, 0, 0, 0.2)' }} // Lighter backdrop
    >
      <div className="bg-white rounded-lg shadow-xl max-w-md w-full">
        <form onSubmit={(e) => { e.preventDefault(); onConfirm(); }}>
          <div className="p-6">
            <p className="text-center text-gray-700">Are you sure you want to log out?</p>
          </div>
          <div className="flex justify-between gap-3 p-6 pt-0">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-2 text-sm font-medium text-gray-700 bg-gray-100 rounded hover:bg-gray-200 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-1 px-4 py-2 text-sm font-medium text-white bg-gray-800 rounded hover:bg-gray-900 transition-colors"
            >
              Logout
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default LogoutModal;