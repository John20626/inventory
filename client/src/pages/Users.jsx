import React from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Users as UsersIcon, ShieldCheck, UserCheck, Mail, Circle, Lock } from 'lucide-react';
import { motion } from 'framer-motion';

export default function Users() {
  const { user } = useAuth();

  // Mock list of operators reflecting the seeded database users
  const operators = [
    {
      id: '1',
      name: 'Nithin Joshva (Admin)',
      email: 'admin@enterprise.com',
      role: 'ADMIN',
      status: 'ACTIVE',
      lastLogin: 'Today, 4:49 PM',
    },
    {
      id: '2',
      name: 'Staff Member',
      email: 'user@enterprise.com',
      role: 'USER',
      status: 'ACTIVE',
      lastLogin: 'Today, 4:51 PM',
    },
  ];

  return (
    <div className="flex-grow p-8 space-y-6 overflow-y-auto max-h-screen">
      {/* Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-2xl font-bold font-display text-white tracking-wide">System Operators</h1>
        <p className="text-sm text-gray-400">View and manage authorized warehouse operator accounts</p>
      </div>

      {/* Grid of Users */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {operators.map((op) => (
          <motion.div
            key={op.id}
            whileHover={{ y: -2 }}
            className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-start justify-between border-b border-white/5 pb-3">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-lg bg-indigo-600/20 border border-indigo-500/20 text-indigo-400 font-bold flex items-center justify-center text-sm font-display">
                    {op.name[0].toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-display font-bold text-white leading-tight">{op.name}</h3>
                    <div className="flex items-center gap-1.5 mt-1">
                      <Circle size={8} className="fill-green-400 text-green-400 animate-pulse" />
                      <span className="text-[10px] text-green-400 font-semibold uppercase tracking-wider">Online</span>
                    </div>
                  </div>
                </div>

                {/* Role badge */}
                <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[9px] font-bold tracking-wider uppercase
                  ${op.role === 'ADMIN'
                    ? 'bg-amber-500/10 text-amber-400 border-amber-500/20'
                    : 'bg-teal-500/10 text-teal-400 border-teal-500/20'
                  }
                `}>
                  {op.role === 'ADMIN' ? <ShieldCheck size={10} /> : <UserCheck size={10} />}
                  <span>{op.role}</span>
                </div>
              </div>

              {/* Specs */}
              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-indigo-400 shrink-0" />
                  <span className="font-mono text-[10px]">{op.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Lock size={14} className="text-indigo-400 shrink-0" />
                  <span>Permissions: {op.role === 'ADMIN' ? 'Full administrative' : 'Catalog intakes / sales request'}</span>
                </div>
              </div>
            </div>

            {/* Logs footer */}
            <div className="flex items-center justify-between border-t border-white/5 pt-3 mt-4 text-[10px] text-gray-500">
              <span>Last session:</span>
              <span className="font-medium text-gray-400">{op.lastLogin}</span>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
