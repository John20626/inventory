import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { motion, AnimatePresence, useMotionValue, useTransform, useSpring } from 'framer-motion';
import { LogIn, UserPlus, Mail, Lock, User as UserIcon, AlertCircle, Loader2 } from 'lucide-react';

export default function Login() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  // Redirect if user is already logged in
  useEffect(() => {
    if (user) {
      navigate('/');
    }
  }, [user, navigate]);

  // 3D Tilt Motion Values
  const x = useMotionValue(0);
  const y = useMotionValue(0);

  // Map coordinate bounds to tilt degrees (-12deg to 12deg)
  const rotateX = useTransform(y, [-200, 200], [12, -12]);
  const rotateY = useTransform(x, [-200, 200], [-12, 12]);

  // Spring momentum configurations
  const springConfig = { damping: 20, stiffness: 120 };
  const rotateXSpring = useSpring(rotateX, springConfig);
  const rotateYSpring = useSpring(rotateY, springConfig);

  // Dynamic spotlight overlay coordinate states
  const [spotlight, setSpotlight] = useState({ x: 0, y: 0 });

  const handleMouseMove = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const width = rect.width;
    const height = rect.height;

    // Calculate cursor relative to card center
    const mouseX = e.clientX - rect.left - width / 2;
    const mouseY = e.clientY - rect.top - height / 2;

    x.set(mouseX);
    y.set(mouseY);

    // Calculate percent positions for moving radial glow spot
    const pctX = ((e.clientX - rect.left) / width) * 100;
    const pctY = ((e.clientY - rect.top) / height) * 100;
    setSpotlight({ x: pctX, y: pctY });
  };

  const handleMouseLeave = () => {
    x.set(0);
    y.set(0);
    setSpotlight({ x: 50, y: 50 }); // Center spotlight
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    if (isLogin) {
      const res = await login(email, password);
      if (!res.success) {
        setError(res.error);
        setLoading(false);
      } else {
        navigate('/');
      }
    } else {
      if (!name) {
        setError('Please enter your name');
        setLoading(false);
        return;
      }
      const res = await register(name, email, password);
      if (!res.success) {
        setError(res.error);
        setLoading(false);
      } else {
        navigate('/');
      }
    }
  };

  return (
    <div className="perspective-1000 w-full flex items-center justify-center py-6">
      <motion.div
        layout
        onMouseMove={handleMouseMove}
        onMouseLeave={handleMouseLeave}
        style={{
          rotateX: rotateXSpring,
          rotateY: rotateYSpring,
          transformStyle: 'preserve-3d',
          backgroundImage: `radial-gradient(circle 240px at ${spotlight.x}% ${spotlight.y}%, rgba(99, 102, 241, 0.12) 0%, transparent 100%)`
        }}
        initial={{ opacity: 0, scale: 0.95, z: -100 }}
        animate={{ opacity: 1, scale: 1, z: 0 }}
        transition={{ duration: 0.8, ease: 'easeOut' }}
        className="w-full max-w-md bg-[#0a0f1e]/85 backdrop-blur-2xl border border-white/[0.08] shadow-[0_25px_60px_rgba(0,0,0,0.6)] rounded-2xl p-8 relative z-10 flex flex-col gap-1 transition-shadow duration-300 hover:shadow-[0_25px_60px_rgba(99,102,241,0.15)]"
      >
        {/* Card Border Glow Ring */}
        <div className="absolute inset-0 rounded-2xl pointer-events-none border border-indigo-500/10 z-0" />

        {/* Brand Header */}
        <div className="text-center mb-8 relative z-10" style={{ transform: 'translateZ(40px)' }}>
          <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-3.5 shadow-[0_0_20px_rgba(99,102,241,0.15)]">
            <LogIn size={26} className="animate-pulse" />
          </div>
          <h2 className="font-display font-extrabold text-2xl tracking-wider text-white">
            Enterprise IMS
          </h2>
          <p className="text-[10px] text-indigo-200/50 uppercase tracking-widest font-semibold mt-1.5">
            {isLogin ? 'Operator Authentication Required' : 'Operator Registration Console'}
          </p>
        </div>

        {/* Tab Toggle (Segmented Controller) */}
        <div className="relative flex p-1 bg-black/40 border border-white/5 rounded-xl mb-6 relative z-10" style={{ transform: 'translateZ(30px)' }}>
          {/* Sliding indicator */}
          <div className="absolute inset-y-1 left-1 right-1 pointer-events-none">
            <motion.div
              className="h-full bg-gradient-to-r from-indigo-600 to-indigo-500 border border-indigo-400/20 rounded-lg shadow-lg"
              initial={false}
              animate={{
                x: isLogin ? '0%' : '100%',
                width: '50%'
              }}
              transition={{ type: 'spring', stiffness: 350, damping: 28 }}
            />
          </div>
          
          <button
            type="button"
            onClick={() => { setIsLogin(true); setError(null); }}
            className={`relative z-10 flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
              isLogin ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <LogIn size={13} />
            <span>Sign In</span>
          </button>
          <button
            type="button"
            onClick={() => { setIsLogin(false); setError(null); }}
            className={`relative z-10 flex-1 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-colors duration-200 cursor-pointer ${
              !isLogin ? 'text-white font-bold' : 'text-gray-400 hover:text-gray-200'
            }`}
          >
            <UserPlus size={13} />
            <span>Register</span>
          </button>
        </div>

        {/* Error Alert */}
        <AnimatePresence>
          {error && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="bg-rose-500/10 border border-rose-500/25 text-rose-300 text-xs rounded-xl p-3.5 flex items-center gap-2.5 mb-5 overflow-hidden relative z-10"
            >
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Form Parallax */}
        <form onSubmit={handleSubmit} className="space-y-4 relative z-10" style={{ transform: 'translateZ(20px)' }}>
          <AnimatePresence mode="popLayout">
            {!isLogin && (
              <motion.div
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="flex flex-col gap-1.5 group">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider ml-1 group-focus-within:text-indigo-400 transition-colors">
                    Name
                  </label>
                  <div className="relative flex items-center">
                    <span className="absolute left-3.5 text-gray-500 group-focus-within:text-indigo-400 transition-colors duration-200">
                      <UserIcon size={15} />
                    </span>
                    <input
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="Enter your name"
                      className="w-full bg-[#0a0f1c]/50 hover:bg-[#0a0f1c]/80 focus:bg-[#0a0f1c]/90 border border-white/8 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 transition-all duration-200 outline-none focus:ring-2 focus:ring-indigo-500/10"
                    />
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <div className="flex flex-col gap-1.5 group">
            <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider ml-1 group-focus-within:text-indigo-400 transition-colors">
              Email Address
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-gray-500 group-focus-within:text-indigo-400 transition-colors duration-200">
                <Mail size={15} />
              </span>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="email@company.com"
                className="w-full bg-[#0a0f1c]/50 hover:bg-[#0a0f1c]/80 focus:bg-[#0a0f1c]/90 border border-white/8 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 transition-all duration-200 outline-none focus:ring-2 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          <div className="flex flex-col gap-1.5 group">
            <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider ml-1 group-focus-within:text-indigo-400 transition-colors">
              Password
            </label>
            <div className="relative flex items-center">
              <span className="absolute left-3.5 text-gray-500 group-focus-within:text-indigo-400 transition-colors duration-200">
                <Lock size={15} />
              </span>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className="w-full bg-[#0a0f1c]/50 hover:bg-[#0a0f1c]/80 focus:bg-[#0a0f1c]/90 border border-white/8 focus:border-indigo-500/50 rounded-xl pl-10 pr-4 py-3 text-xs text-white placeholder-gray-500 transition-all duration-200 outline-none focus:ring-2 focus:ring-indigo-500/10"
              />
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl bg-gradient-to-r from-indigo-600 via-indigo-500 to-purple-600 hover:from-indigo-500 hover:via-purple-500 hover:to-indigo-500 border border-indigo-400/20 text-white font-bold text-xs uppercase tracking-wider transition-all duration-300 mt-6 shadow-[0_0_20px_rgba(99,102,241,0.2)] hover:shadow-[0_0_30px_rgba(99,102,241,0.35)] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-75 disabled:cursor-not-allowed cursor-pointer"
          >
            {loading ? (
              <Loader2 size={14} className="animate-spin" />
            ) : (
              <>
                <span>{isLogin ? 'Initiate Session' : 'Create Identity'}</span>
                <LogIn size={13} className="opacity-70 animate-pulse" />
              </>
            )}
          </button>
        </form>

        {/* Demo Credentials Helper */}
        <div className="mt-8 pt-6 border-t border-white/5 text-center relative z-10 font-sans" style={{ transform: 'translateZ(10px)' }}>
          <p className="text-[10px] text-gray-500 uppercase tracking-widest font-semibold mb-3">
            Quick Operator Gateways
          </p>
          <div className="flex gap-2.5 justify-center mb-2.5">
            <button
              type="button"
              onClick={() => {
                setEmail('admin@enterprise.com');
                setPassword('Admin@123');
              }}
              className="px-3 py-2 rounded-lg bg-indigo-500/5 hover:bg-indigo-500/10 border border-indigo-500/10 hover:border-indigo-500/25 text-[10px] text-indigo-300 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
            >
              Admin Access
            </button>
            <button
              type="button"
              onClick={() => {
                setEmail('user@enterprise.com');
                setPassword('User@123');
              }}
              className="px-3 py-2 rounded-lg bg-purple-500/5 hover:bg-purple-500/10 border border-purple-500/10 hover:border-purple-500/25 text-[10px] text-purple-300 transition-all duration-200 cursor-pointer hover:scale-105 active:scale-95"
            >
              Staff Access
            </button>
          </div>
          <p className="text-[9px] text-gray-600 mt-2 font-mono">
            Password: <code className="bg-white/5 px-1 py-0.5 rounded text-gray-500 font-mono">Admin@123</code> / <code className="bg-white/5 px-1 py-0.5 rounded text-gray-500 font-mono">User@123</code>
          </p>
        </div>
      </motion.div>
    </div>
  );
}
