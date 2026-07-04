import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { User, ShieldCheck, Mail, Calendar, Key, UserCheck } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Profile() {
  const { user } = useAuth();

  return (
    <div className="flex-grow p-8 space-y-6 overflow-y-auto max-h-screen">
      {/* Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-2xl font-bold font-display text-white tracking-wide">Operator Profile</h1>
        <p className="text-sm text-gray-400">View session statistics and access permissions</p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Card: Core info */}
        <div className="glass-panel p-6 flex flex-col items-center text-center space-y-4">
          <div className="w-20 h-20 rounded-2xl bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-3xl font-display relative shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            {user?.name ? user.name[0].toUpperCase() : 'U'}
            <span className="absolute bottom-0 right-0 w-4.5 h-4.5 bg-green-500 border-4 border-[#090d16] rounded-full" />
          </div>

          <div>
            <h2 className="font-display font-extrabold text-white text-lg">{user?.name}</h2>
            <span className="text-[10px] text-gray-500 uppercase tracking-widest font-bold font-mono">{user?.email}</span>
          </div>

          {/* Role badge */}
          <div className={`inline-flex items-center gap-1 px-3 py-1 rounded-full border text-[10px] font-bold tracking-wider uppercase
            ${user?.role === 'ADMIN'
              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
              : 'bg-teal-500/10 text-teal-400 border-teal-500/20'
            }
          `}>
            {user?.role === 'ADMIN' ? <ShieldCheck size={12} /> : <UserCheck size={12} />}
            <span>{user?.role}</span>
          </div>
        </div>

        {/* Right Cards: Access and logs */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Account Details */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">Session Parameters</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="flex items-center gap-3 bg-white/2 p-3.5 rounded-xl border border-white/5">
                <Mail size={16} className="text-indigo-400" />
                <div>
                  <span className="text-[9px] text-gray-500 block">EMAIL COORDINATE</span>
                  <span className="font-semibold text-gray-200">{user?.email}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/2 p-3.5 rounded-xl border border-white/5">
                <Key size={16} className="text-indigo-400" />
                <div>
                  <span className="text-[9px] text-gray-500 block">SECURITY SCOPE</span>
                  <span className="font-semibold text-gray-200">{user?.role === 'ADMIN' ? 'Read/Write (Full Database)' : 'Read-Only + OTP Proposals'}</span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/2 p-3.5 rounded-xl border border-white/5">
                <Calendar size={16} className="text-indigo-400" />
                <div>
                  <span className="text-[9px] text-gray-500 block">ACCOUNT CREATED</span>
                  <span className="font-semibold text-gray-200">June 2026</span>
                </div>
              </div>

              <div className="flex items-center gap-3 bg-white/2 p-3.5 rounded-xl border border-white/5">
                <ShieldCheck size={16} className="text-indigo-400" />
                <div>
                  <span className="text-[9px] text-gray-500 block">SESSION STATUS</span>
                  <span className="font-semibold text-green-400">Online & Verified</span>
                </div>
              </div>
            </div>
          </div>

          {/* Permissions Matrix */}
          <div className="glass-panel p-6 space-y-4">
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2">Access Scope matrix</h3>
            
            <div className="space-y-2 text-xs">
              <div className="flex justify-between items-center py-2 border-b border-white/3">
                <span className="text-gray-300 font-medium">Record stock intake / sales movements</span>
                <span className="text-green-400 font-semibold">Enabled</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/3">
                <span className="text-gray-300 font-medium">Request inventory corrections with OTP</span>
                <span className="text-green-400 font-semibold">Enabled</span>
              </div>
              <div className="flex justify-between items-center py-2 border-b border-white/3">
                <span className="text-gray-300 font-medium">Create/Modify catalog products</span>
                <span className={user?.role === 'ADMIN' ? 'text-green-400 font-semibold' : 'text-rose-400 font-semibold'}>
                  {user?.role === 'ADMIN' ? 'Enabled' : 'Restrained (Admin Only)'}
                </span>
              </div>
              <div className="flex justify-between items-center py-2">
                <span className="text-gray-300 font-medium">Approve audit modification requests</span>
                <span className={user?.role === 'ADMIN' ? 'text-green-400 font-semibold' : 'text-rose-400 font-semibold'}>
                  {user?.role === 'ADMIN' ? 'Enabled' : 'Restrained (Admin Only)'}
                </span>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
