import React from 'react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../contexts/AuthContext';
import { 
  LayoutDashboard, 
  Boxes, 
  GitPullRequest, 
  BarChart3, 
  LogOut, 
  User as UserIcon,
  ShieldCheck,
  PackageCheck
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout } = useAuth();

  const navItems = [
    { name: 'Dashboard', path: '/', icon: LayoutDashboard },
    { name: 'Products', path: '/products', icon: Boxes },
    { name: 'Edit Requests', path: '/requests', icon: GitPullRequest },
    { name: 'Reports & Logs', path: '/reports', icon: BarChart3 },
  ];

  return (
    <div className="w-64 h-[calc(100vh-2rem)] glass-panel my-4 ml-4 flex flex-col justify-between p-6">
      {/* Brand Header */}
      <div>
        <div className="flex items-center gap-3 px-2 py-3 border-b border-white/8 mb-6">
          <div className="bg-indigo-600/30 p-2 rounded-xl border border-indigo-500/30 text-indigo-400">
            <PackageCheck size={24} />
          </div>
          <div>
            <h1 className="font-display font-bold text-lg leading-tight tracking-wide text-white">Enterprise</h1>
            <span className="text-xs text-indigo-400/80 font-semibold tracking-wider uppercase">Inventory IMS</span>
          </div>
        </div>

        {/* Navigation Links */}
        <nav className="space-y-1.5">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }) => `
                flex items-center gap-3.5 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 group
                ${isActive 
                  ? 'bg-indigo-500/20 text-white border border-indigo-500/30 shadow-[0_0_15px_rgba(99,102,241,0.15)]' 
                  : 'text-gray-400 hover:text-white hover:bg-white/5 border border-transparent'
                }
              `}
            >
              <item.icon size={18} className="transition-transform group-hover:scale-110" />
              <span>{item.name}</span>
            </NavLink>
          ))}
        </nav>
      </div>

      {/* User Card & Logout */}
      <div className="space-y-4">
        {/* User Card */}
        <div className="bg-white/3 border border-white/5 rounded-2xl p-4 flex flex-col gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center text-white font-bold font-display">
              {user?.name ? user.name[0].toUpperCase() : 'U'}
            </div>
            <div className="overflow-hidden">
              <h4 className="text-sm font-semibold text-white truncate font-display">{user?.name}</h4>
              <p className="text-xs text-gray-500 truncate">{user?.email}</p>
            </div>
          </div>
          
          {/* Role badge */}
          <div className="flex items-center justify-between border-t border-white/5 pt-2">
            <span className="text-xs text-gray-400 font-medium">Session Role:</span>
            <div className={`flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold tracking-wider uppercase
              ${user?.role === 'ADMIN'
                ? 'bg-amber-500/10 text-amber-400 border-amber-500/20 shadow-[0_0_10px_rgba(245,158,11,0.1)]'
                : 'bg-teal-500/10 text-teal-400 border-teal-500/20'
              }
            `}>
              {user?.role === 'ADMIN' ? (
                <>
                  <ShieldCheck size={10} />
                  <span>Admin</span>
                </>
              ) : (
                <>
                  <UserIcon size={10} />
                  <span>Staff</span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="w-full flex items-center justify-center gap-2.5 py-3 rounded-xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 text-sm font-medium transition-all duration-200"
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </div>
  );
}
