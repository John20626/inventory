import React from 'react';
import { Outlet } from 'react-router-dom';
import ProtectedRoutes from '../routes/ProtectedRoutes';

export default function AdminLayout() {
  return (
    <ProtectedRoutes allowedRoles={['ADMIN']}>
      <Outlet />
    </ProtectedRoutes>
  );
}
