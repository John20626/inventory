import React, { useState } from 'react';
import { Settings as SettingsIcon, Bell, Shield, Database, Sparkles, CheckCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Settings() {
  const [dbType, setDbType] = useState('sqlite');
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="flex-grow p-8 space-y-6 overflow-y-auto max-h-screen">
      {/* Messages */}
      <AnimatePresence>
        {saved && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl p-4 flex items-center gap-2.5 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
          >
            <CheckCircle size={16} />
            <span>Settings saved successfully</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header */}
      <div className="border-b border-white/5 pb-4">
        <h1 className="text-2xl font-bold font-display text-white tracking-wide">System Settings</h1>
        <p className="text-sm text-gray-400">Configure client-side styles, notifications alerts, and API drivers</p>
      </div>

      <div className="max-w-2xl space-y-6">
        
        {/* Visual Engine choice */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 flex items-center gap-2">
            <Sparkles size={14} className="text-indigo-400" />
            <span>Presentation Theme</span>
          </h3>
          <p className="text-xs text-gray-400">Select visual effects theme style for the background layout canvas.</p>
          
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-indigo-600/10 border border-indigo-500/35 p-4 rounded-2xl text-center cursor-pointer shadow-[0_0_15px_rgba(99,102,241,0.1)]">
              <span className="text-xs font-bold text-white block">Apple Liquid Glass</span>
              <span className="text-[10px] text-indigo-400 font-semibold block mt-0.5">Frosted refraction (Active)</span>
            </div>
            <div className="bg-white/2 border border-white/5 p-4 rounded-2xl text-center opacity-50 cursor-not-allowed">
              <span className="text-xs font-bold text-gray-400 block">Nothing OS Mono</span>
              <span className="text-[10px] text-gray-600 block mt-0.5">Minimalist wireframe</span>
            </div>
          </div>
        </div>

        {/* Database parameters */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 flex items-center gap-2">
            <Database size={14} className="text-indigo-400" />
            <span>Database Driver Mapping</span>
          </h3>
          
          <div className="space-y-4">
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Active Datasource Provider</label>
              <select
                value={dbType}
                onChange={(e) => setDbType(e.target.value)}
                className="glass-input text-xs py-2.5"
              >
                <option value="sqlite">Local SQLite Database Engine (dev.db)</option>
                <option value="postgresql">PostgreSQL Engine (Supabase Cloud Link)</option>
              </select>
            </div>
            
            <p className="text-[11px] text-gray-500 leading-relaxed">
              Prisma ORM abstracts database engines automatically. Swapping this option updates API endpoints mapping logic. Ensure you have run migrations if switching drivers.
            </p>
          </div>
        </div>

        {/* Notifications toggler */}
        <div className="glass-panel p-6 space-y-4">
          <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display border-b border-white/5 pb-2 flex items-center gap-2">
            <Bell size={14} className="text-indigo-400" />
            <span>Email Alerts Dispatcher</span>
          </h3>

          <div className="flex items-center justify-between py-2">
            <div>
              <h4 className="text-xs font-semibold text-white">Low Stock Warnings</h4>
              <p className="text-[10px] text-gray-500 mt-0.5">Send alerts automatically when product balances drop below safety values.</p>
            </div>
            
            <button
              onClick={() => setNotificationsEnabled(!notificationsEnabled)}
              className={`w-11 h-6 rounded-full p-1 transition-all ${
                notificationsEnabled ? 'bg-indigo-600' : 'bg-white/10'
              }`}
            >
              <div className={`w-4 h-4 rounded-full bg-white transition-all ${
                notificationsEnabled ? 'translate-x-5' : 'translate-x-0'
              }`} />
            </button>
          </div>
        </div>

        {/* Save button */}
        <button
          onClick={handleSave}
          className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-xs transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)]"
        >
          Save Configuration Changes
        </button>

      </div>
    </div>
  );
}
