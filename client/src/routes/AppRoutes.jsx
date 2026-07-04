import React, { lazy, Suspense } from 'react';
import { Routes, Route, Navigate } from 'react-router-dom';
import ProtectedRoutes from './ProtectedRoutes';

// Layouts
import DashboardLayout from '../layouts/DashboardLayout';
import AuthLayout from '../layouts/AuthLayout';
import BlankLayout from '../layouts/BlankLayout';

// Lazy Loaded Pages
const Login = lazy(() => import('../pages/Login'));
const Dashboard = lazy(() => import('../pages/Dashboard'));
const Products = lazy(() => import('../pages/Products'));
const EditRequests = lazy(() => import('../pages/EditRequests'));
const Reports = lazy(() => import('../pages/Reports'));

// Placeholder Pages (to prevent compile breakage on settings/profile links)
const Categories = lazy(() => import('../pages/Categories'));
const Suppliers = lazy(() => import('../pages/Suppliers'));
const Users = lazy(() => import('../pages/Users'));
const Profile = lazy(() => import('../pages/Profile'));
const Settings = lazy(() => import('../pages/Settings'));
const NotFound = lazy(() => import('../pages/NotFound'));

// Suspense Loading fallback
const PageLoader = () => (
  <div className="flex-1 flex items-center justify-center p-8 bg-transparent">
    <div className="text-center space-y-3">
      <div className="w-10 h-10 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
      <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider font-display">Bundling assets...</p>
    </div>
  </div>
);

export default function AppRoutes() {
  return (
    <Suspense fallback={<PageLoader />}>
      <Routes>
        {/* Auth Layout Wrapper */}
        <Route element={<AuthLayout />}>
          <Route path="/login" element={<Login />} />
        </Route>

        {/* Dashboard Layout Wrapper (All protected) */}
        <Route element={<ProtectedRoutes><DashboardLayout /></ProtectedRoutes>}>
          <Route path="/" element={<Dashboard />} />
          <Route path="/dashboard" element={<Navigate to="/" replace />} />
          <Route path="/products" element={<Products />} />
          <Route path="/requests" element={<EditRequests />} />
          <Route path="/reports" element={<Reports />} />
          
          <Route path="/categories" element={<Categories />} />
          <Route path="/suppliers" element={<Suppliers />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/settings" element={<Settings />} />

          {/* Admin Restricted routes */}
          <Route path="/users" element={
            <ProtectedRoutes allowedRoles={['ADMIN']}>
              <Users />
            </ProtectedRoutes>
          } />
        </Route>

        {/* Blank Layout Wrapper for 404 */}
        <Route element={<BlankLayout />}>
          <Route path="/not-found" element={<NotFound />} />
          <Route path="*" element={<Navigate to="/not-found" replace />} />
        </Route>
      </Routes>
    </Suspense>
  );
}
