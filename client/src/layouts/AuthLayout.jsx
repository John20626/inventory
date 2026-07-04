import React from 'react';
import { Outlet } from 'react-router-dom';
import { motion } from 'framer-motion';

export default function AuthLayout() {
  return (
    <div className="min-h-screen w-screen bg-[#090d16] bg-grid-pattern flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background radial gradient glow layers */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-1/4 left-1/4 w-[500px] h-[500px] rounded-full bg-indigo-500/10 blur-[130px] animate-pulse duration-[6000ms]" />
        <div className="absolute bottom-1/4 right-1/4 w-[550px] h-[550px] rounded-full bg-purple-500/10 blur-[140px] animate-pulse duration-[8000ms]" />
      </div>

      <motion.div
        initial={{ opacity: 0, scale: 0.98 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md relative z-10 flex items-center justify-center"
      >
        <Outlet />
      </motion.div>
    </div>
  );
}
