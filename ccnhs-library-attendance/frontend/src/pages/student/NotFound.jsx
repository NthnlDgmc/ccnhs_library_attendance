import React from 'react';
import { Link } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="h-full flex items-center justify-center px-4 mt-16">
      <div className="max-w-md w-full text-center">
        {/* 404 Illustration */}
        <div className="mb-6">
          <div className="text-8xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-red-500 to-red-600 mb-2">
            404
          </div>
        </div>

        {/* Content */}
        <div className="space-y-2 mb-6">
          <h1 className="text-2xl font-bold text-gray-900">
            Page Not Found
          </h1>
          <p className="text-gray-600 text-sm leading-relaxed">
            Sorry, the page you're looking for doesn't exist.
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col gap-3 sm:flex-row sm:gap-4 justify-center">
          <Link
            to="/student/dashboard"
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-gray-900 text-white rounded-lg font-semibold text-sm hover:bg-gray-800 active:bg-gray-950 transition-colors shadow-sm"
          >
            <Home className="w-4 h-4" />
            Go to Dashboard
          </Link>
          
          <button
            onClick={() => window.history.back()}
            className="flex items-center justify-center gap-2 px-6 py-2.5 bg-white text-gray-900 border border-gray-300 rounded-lg font-semibold text-sm hover:bg-gray-50 active:bg-gray-100 transition-colors shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Go Back
          </button>
        </div>

        {/* Footer Message */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <p className="text-gray-500 text-xs">
            Error Code: 404 | Page Not Found
          </p>
        </div>
      </div>
    </div>
  );
}