import { Navigate } from 'react-router-dom';

const ProtectedRoute = ({ children, allowedRole }) => {
  const token = localStorage.getItem('token');
  const role = localStorage.getItem('role');

  if (!token) {
    if (allowedRole === 'admin') {
      return <Navigate to="/admin-login" replace />;
    } else if (allowedRole === 'student') {
      return <Navigate to="/student-login" replace />;
    }
    return <Navigate to="/student-login" replace />;
  }

  if (role !== allowedRole) {
    if (allowedRole === 'admin') {
      return <Navigate to="/admin-login" replace />;
    } else {
      return <Navigate to="/student-login" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;