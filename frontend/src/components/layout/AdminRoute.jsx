import React, { useContext } from 'react';
import { Navigate, Outlet } from 'react-router-dom';
import { AuthContext } from '../../context/AuthContext';
import Spinner from '../ui/Spinner';

const AdminRoute = () => {
  const { isAuthenticated, isAdmin, loading } = useContext(AuthContext);

  if (loading) {
    return <div style={{ display: 'flex', justifyContent: 'center', marginTop: '50px' }}><Spinner /></div>;
  }

  if (!isAuthenticated) return <Navigate to="/login" />;
  
  return isAdmin ? <Outlet /> : <Navigate to="/" />;
};

export default AdminRoute;
