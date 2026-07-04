import React from 'react';
import { Outlet } from 'react-router-dom';
import ProtectedRoutes from '../routes/ProtectedRoutes';

export default function UserLayout() {
  return (
    <ProtectedRoutes allowedRoles={['USER', 'ADMIN']}>
      <Outlet />
    </ProtectedRoutes>
  );
}
