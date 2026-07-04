import React, { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  Search, 
  Bell, 
  Settings, 
  ChevronRight, 
  Sun, 
  Moon,
  LogOut,
  User as UserIcon
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Navbar() {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [profileDropdownOpen, setProfileDropdownOpen] = useState(false);
  const [darkTheme, setDarkTheme] = useState(true);

  // Derive breadcrumbs from URL path
  const pathnames = location.pathname.split('/').filter((x) => x);
  const getBreadcrumbName = (path) => {
    switch (path) {
      case 'products': return 'Products Catalog';
      case 'requests': return 'Audit Requests';
      case 'reports': return 'Reports & Analytics';
      case 'categories': return 'Categories';
      case 'suppliers': return 'Suppliers';
      default: return path.charAt(0).toUpperCase() + path.slice(1);
    }
  };

  return (
    <header className="h-16 glass-panel my-4 mr-4 flex items-center justify-between px-6 z-30">
      
      {/* Left: Breadcrumbs */}
      <div className="flex items-center gap-2 text-xs font-semibold text-gray-400">
        <span className="hover:text-white cursor-pointer transition-colors">IMS System</span>
        <ChevronRight size={12} className="text-gray-600" />
        {pathnames.length === 0 ? (
          <span className="text-white font-bold">Dashboard</span>
        ) : (
          pathnames.map((value, index) => {
            const last = index === pathnames.length - 1;
            return last ? (
              <span key={value} className="text-white font-bold">{getBreadcrumbName(value)}</span>
            ) : (
              <React.Fragment key={value}>
                <span className="hover:text-white cursor-pointer transition-colors">{getBreadcrumbName(value)}</span>
                <ChevronRight size={12} className="text-gray-600" />
              </React.Fragment>
            );
          })
        )}
      </div>

      {/* Right: Actions */}
      <div className="flex items-center gap-4">
        
        {/* Search Input bar */}
        <div className="relative hidden md:block w-48 lg:w-64">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"><Search size={14} /></span>
          <input
            type="text"
            placeholder="Global search..."
            className="w-full bg-white/3 border border-white/5 rounded-lg pl-9 pr-3 py-1.5 text-xs text-white focus:outline-none focus:border-indigo-500/50 focus:bg-white/5 transition-all"
          />
        </div>

        {/* Theme Toggle */}
        <button 
          onClick={() => setDarkTheme(!darkTheme)}
          className="p-2 rounded-lg bg-white/3 hover:bg-white/5 border border-white/5 text-gray-400 hover:text-white transition-all"
        >
          {darkTheme ? <Sun size={15} /> : <Moon size={15} />}
        </button>

        {/* Notifications Icon */}
        <button className="p-2 rounded-lg bg-white/3 hover:bg-white/5 border border-white/5 text-gray-400 hover:text-white relative transition-all">
          <Bell size={15} />
          <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-indigo-500" />
        </button>

        {/* Separator */}
        <div className="w-px h-6 bg-white/8" />

        {/* Profile Dropdown */}
        <div className="relative">
          <button 
            onClick={() => setProfileDropdownOpen(!profileDropdownOpen)}
            className="flex items-center gap-2 focus:outline-none"
          >
            <div className="w-8 h-8 rounded-lg bg-indigo-600/30 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-xs">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
          </button>

          <AnimatePresence>
            {profileDropdownOpen && (
              <>
                {/* Backdrop overlay */}
                <div className="fixed inset-0 z-40" onClick={() => setProfileDropdownOpen(false)} />
                
                <motion.div
                  initial={{ opacity: 0, y: 10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: 10, scale: 0.95 }}
                  transition={{ duration: 0.15 }}
                  className="absolute right-0 mt-2.5 w-52 glass-panel p-2 border-white/8 shadow-xl z-50 flex flex-col gap-1"
                >
                  <div className="px-3 py-2 border-b border-white/5 mb-1.5">
                    <p className="text-xs font-semibold text-white font-display truncate">{user?.name}</p>
                    <span className="text-[10px] text-gray-500 uppercase tracking-wide font-bold">{user?.role}</span>
                  </div>

                  <button 
                    onClick={() => setProfileDropdownOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                  >
                    <UserIcon size={14} />
                    <span>My Profile</span>
                  </button>

                  <button 
                    onClick={() => setProfileDropdownOpen(false)}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-gray-400 hover:text-white hover:bg-white/5 rounded-lg transition-all"
                  >
                    <Settings size={14} />
                    <span>Settings</span>
                  </button>

                  <button 
                    onClick={() => { setProfileDropdownOpen(false); logout(); }}
                    className="w-full flex items-center gap-2 px-3 py-2 text-left text-xs text-rose-400 hover:text-rose-300 hover:bg-rose-500/10 rounded-lg transition-all border-t border-white/5 mt-1 pt-2"
                  >
                    <LogOut size={14} />
                    <span>Sign Out</span>
                  </button>
                </motion.div>
              </>
            )}
          </AnimatePresence>
        </div>

      </div>
    </header>
  );
}
