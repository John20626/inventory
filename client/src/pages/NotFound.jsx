import React from 'react';
import { useNavigate } from 'react-router-dom';
import { ShieldAlert, ArrowLeft } from 'lucide-react';
import { motion } from 'framer-motion';

export default function NotFound() {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen w-screen bg-[#090d16] flex items-center justify-center p-4 relative overflow-hidden">
      {/* Background gradients */}
      <div className="absolute top-0 left-0 w-full h-full pointer-events-none z-0">
        <div className="absolute top-1/3 left-1/3 w-[300px] h-[300px] rounded-full bg-rose-500/5 blur-[70px]" />
      </div>

      <motion.div
        initial={{ scale: 0.95, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, ease: 'easeOut' }}
        className="w-full max-w-md glass-panel p-8 text-center border-rose-500/20 shadow-[0_0_40px_rgba(244,63,94,0.1)] relative z-10"
      >
        <div className="inline-flex p-4 rounded-2xl bg-rose-500/10 border border-rose-500/20 text-rose-400 mb-5 shadow-[0_0_20px_rgba(244,63,94,0.15)] animate-pulse">
          <ShieldAlert size={32} />
        </div>
        
        <h1 className="font-display font-extrabold text-3xl text-white tracking-wider mb-2">404</h1>
        <h2 className="font-display font-semibold text-sm text-gray-300 uppercase tracking-widest mb-3">Resource Missing</h2>
        <p className="text-xs text-gray-400 leading-relaxed mb-8">
          The requested page coordinates do not exist or have been relocated. Verify the target path or return to safety.
        </p>

        <button
          onClick={() => navigate('/')}
          className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-white font-semibold text-xs transition-all shadow-md group"
        >
          <ArrowLeft size={14} className="transition-transform group-hover:-translate-x-1" />
          <span>Return to Dashboard</span>
        </button>
      </motion.div>
    </div>
  );
}
