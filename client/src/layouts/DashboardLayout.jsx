import React from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from '../components/common/Sidebar';
import Navbar from '../components/common/Navbar';

export default function DashboardLayout() {
  return (
    <div className="relative min-h-screen w-screen flex bg-[#090d16] text-[#f3f4f6] overflow-hidden">
      
      {/* Visual background radial glow spots */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-0 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/5 blur-[100px]" />
        <div className="absolute bottom-0 right-1/4 w-[600px] h-[600px] rounded-full bg-purple-500/5 blur-[120px]" />
      </div>

      {/* Floating Sidebar */}
      <div className="relative z-20 shrink-0">
        <Sidebar />
      </div>

      {/* Header and Outlet Content Wrapper */}
      <div className="flex-1 flex flex-col min-h-screen relative z-10 overflow-hidden">
        {/* Floating Top Navbar */}
        <Navbar />
        
        {/* Core dynamic content sheets */}
        <main className="flex-1 overflow-y-auto pr-4 pb-4">
          <Outlet />
        </main>
      </div>

    </div>
  );
}
