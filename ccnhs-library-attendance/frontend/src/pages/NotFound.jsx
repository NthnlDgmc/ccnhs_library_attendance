import { Link } from 'react-router-dom';

const NotFound = () => {
  return (
    <div className="flex items-center justify-center min-h-screen bg-gray-100">
      <div className="text-center">
        <h1 className="text-9xl font-bold text-gray-800">404</h1>
        <p className="text-2xl font-semibold text-gray-600 mt-4">Page Not Found</p>
        <p className="text-gray-500 mt-2">Sorry, the page you're looking for doesn't exist.</p>
        
        <Link 
          to="/" 
          className="inline-block mt-8 px-6 py-3 bg-gray-900 text-white font-semibold rounded-md hover:bg-gray-800 transition"
        >
          Go Home
        </Link>
      </div>
    </div>
  );
};

export default NotFound;