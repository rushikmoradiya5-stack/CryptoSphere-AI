import React from 'react';
import { useSelector } from 'react-redux';
import { Navigate } from 'react-router-dom';

/**
 * ProtectedRoute Component.
 * Restricts access to children components based on the user's authentication state.
 * If the user is not authenticated (no JWT token in Redux), they are redirected to the Login page.
 *
 * @param {Object} props - Component props.
 * @param {React.ReactNode} props.children - The children components to render if authenticated.
 * @returns {React.ReactElement} The children components or a Navigate element redirecting to login.
 */
const ProtectedRoute = ({ children }) => {
  const { token } = useSelector((state) => state.auth);

  if (!token) {
    // Redirect to the login page if not authenticated
    return <Navigate to="/login" replace />;
  }

  // Render children components if authenticated
  return children;
};

export default ProtectedRoute;
