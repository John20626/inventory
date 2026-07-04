import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { ShieldAlert } from 'lucide-react';
import { motion } from 'framer-motion';

export default function ProtectedRoutes({ children, allowedRoles }) {
  const { user, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    return (
      <div className="min-h-screen w-screen bg-[#090d16] flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-sm text-gray-400 font-semibold uppercase tracking-wider font-display">Authorizing session...</p>
        </div>
      </div>
    );
  }

  if (!user) {
    // Redirect to login but save original location
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    // Render custom Apple Glassmorphic Access Denied page inside dashboard container
    return (
      <div className="flex-grow flex items-center justify-center p-8">
        <motion.div
          initial={{ scale: 0.95, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="max-w-md glass-panel p-8 text-center border-amber-500/20 shadow-[0_0_30px_rgba(245,158,11,0.1)]"
        >
          <div className="inline-flex p-3.5 rounded-2xl bg-amber-500/10 border border-amber-500/20 text-amber-400 mb-4 animate-pulse">
            <ShieldAlert size={28} />
          </div>
          <h2 className="font-display font-bold text-lg text-white mb-2 uppercase tracking-wider">Access Restrained</h2>
          <p className="text-sm text-gray-400 leading-relaxed mb-6">
            You do not possess the required administrator privileges to access this control page. Please contact your system supervisor.
          </p>
          <Navigate to="/" replace />
        </motion.div>
      </div>
    );
  }

  return children;
}
