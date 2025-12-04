import React from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

interface ProtectedRouteProps {
  children: React.ReactElement;
  allowedRole: 'client' | 'conseiller' | 'admin';
}

const ProtectedRoute: React.FC<ProtectedRouteProps> = ({ children, allowedRole }) => {
  const { isAuthenticated, userType, loading } = useAuth();

  if (loading) {
    return (
      <div style={{
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        minHeight: '100vh',
        fontSize: '1.5rem'
      }}>
        ⏳ Chargement...
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/connexion" replace />;
  }

  if (userType !== allowedRole) {
    // Rediriger vers la page appropriée selon le rôle
    if (userType === 'admin') {
      return <Navigate to="/admin" replace />;
    } else if (userType === 'conseiller') {
      return <Navigate to="/conseiller" replace />;
    } else if (userType === 'client') {
      return <Navigate to="/client" replace />;
    } else {
      return <Navigate to="/connexion" replace />;
    }
  }

  return children;
};

export default ProtectedRoute;
