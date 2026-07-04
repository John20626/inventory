import React, { useState, useEffect } from 'react';
import { api } from '../context/AuthContext';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer, BarChart, Bar, Legend } from 'recharts';
import { 
  TrendingUp, 
  ArrowUpRight, 
  ArrowDownRight, 
  Bell, 
  Activity, 
  AlertTriangle,
  Layers,
  Calendar,
  CheckCircle
} from 'lucide-react';
import { motion } from 'framer-motion';

export default function Dashboard() {
  const [period, setPeriod] = useState('monthly');
  const [data, setData] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [reportRes, notifyRes] = await Promise.all([
        api.get(`/reports/data?period=${period}`),
        api.get('/reports/notifications'),
      ]);
      setData(reportRes.data);
      setNotifications(notifyRes.data);
    } catch (error) {
      console.error('Error fetching dashboard stats:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [period]);

  const handleMarkAsRead = async (id) => {
    try {
      await api.put(`/reports/notifications/${id}/read`);
      // Update locally
      setNotifications(prev => prev.map(n => n.id === id ? { ...n, read: true } : n));
    } catch (error) {
      console.error(error);
    }
  };

  if (loading && !data) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-sm text-gray-400">Loading dashboard analytics...</p>
        </div>
      </div>
    );
  }

  // Sample data fallback if no movements exist yet
  const chartData = data?.productWise?.length > 0 
    ? data.productWise.map(p => ({ name: p.sku, sales: p.salesVal, 'Stock In': p.stockIn, 'Sales Out': p.stockOut }))
    : [
        { name: 'COTTON', sales: 1875, 'Stock In': 150, 'Sales Out': 20 },
        { name: 'POLY', sales: 1456, 'Stock In': 80, 'Sales Out': 10 },
        { name: 'SILK', sales: 435, 'Stock In': 5, 'Sales Out': 2 },
      ];

  const pendingRequestsCount = notifications.filter(n => n.type === 'REQUEST' && !n.read).length;
  const warningsCount = notifications.filter(n => n.type === 'WARNING' && !n.read).length;

  return (
    <div className="flex-1 p-8 space-y-6 overflow-y-auto max-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-wide">Enterprise Dashboard</h1>
          <p className="text-sm text-gray-400">Overview of warehouse levels, transaction reports, and staff requests</p>
        </div>
        
        {/* Timeframe selector */}
        <div className="flex gap-1.5 bg-white/5 border border-white/8 p-1 rounded-xl">
          {['daily', 'weekly', 'monthly', 'yearly'].map((p) => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1.5 rounded-lg text-xs font-semibold uppercase tracking-wider transition-all duration-200 ${
                period === p 
                  ? 'bg-indigo-600 text-white shadow' 
                  : 'text-gray-400 hover:text-white'
              }`}
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* KPI Row */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        
        {/* Total Sales Value */}
        <motion.div whileHover={{ y: -2 }} className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-teal-500/10 rounded-bl-full -mr-4 -mt-4 filter blur-xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider font-display">Sales Revenue</span>
            <div className="p-2 rounded-xl bg-teal-500/10 border border-teal-500/20 text-teal-400">
              <TrendingUp size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white font-display">
              ₹{data?.summary?.totalSales?.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 }) || '0.00'}
            </h3>
            <div className="flex items-center gap-1 text-[11px] text-teal-400 font-semibold mt-1">
              <ArrowUpRight size={12} />
              <span>Healthy Sales Flow</span>
            </div>
          </div>
        </motion.div>

        {/* Stock In Qty */}
        <motion.div whileHover={{ y: -2 }} className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-indigo-500/10 rounded-bl-full -mr-4 -mt-4 filter blur-xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider font-display">Stock In Intake</span>
            <div className="p-2 rounded-xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
              <ArrowUpRight size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white font-display">
              {data?.summary?.stockIn?.quantity || 0} <span className="text-xs font-normal text-gray-400">units</span>
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-1">
              <span>{data?.summary?.stockIn?.bales || 0} bales</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>{data?.summary?.stockIn?.weight || 0} kg</span>
            </div>
          </div>
        </motion.div>

        {/* Stock Out Qty */}
        <motion.div whileHover={{ y: -2 }} className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-rose-500/10 rounded-bl-full -mr-4 -mt-4 filter blur-xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider font-display">Stock Dispatched</span>
            <div className="p-2 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400">
              <ArrowDownRight size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white font-display">
              {data?.summary?.stockOut?.quantity || 0} <span className="text-xs font-normal text-gray-400">units</span>
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-1">
              <span>{data?.summary?.stockOut?.bales || 0} bales</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>{data?.summary?.stockOut?.weight || 0} kg</span>
            </div>
          </div>
        </motion.div>

        {/* Active Alerts */}
        <motion.div whileHover={{ y: -2 }} className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between">
          <div className="absolute top-0 right-0 w-24 h-24 bg-amber-500/10 rounded-bl-full -mr-4 -mt-4 filter blur-xl" />
          <div className="flex items-center justify-between">
            <span className="text-xs text-gray-400 font-semibold uppercase tracking-wider font-display">Pending Actions</span>
            <div className={`p-2 rounded-xl border ${
              pendingRequestsCount > 0 || warningsCount > 0
                ? 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse'
                : 'bg-green-500/10 border-green-500/20 text-green-400'
            }`}>
              <AlertTriangle size={16} />
            </div>
          </div>
          <div className="mt-4">
            <h3 className="text-2xl font-extrabold text-white font-display">
              {pendingRequestsCount + warningsCount}
            </h3>
            <div className="flex items-center gap-1.5 text-[11px] text-gray-400 mt-1">
              <span>{pendingRequestsCount} edit requests</span>
              <span className="w-1 h-1 rounded-full bg-white/20" />
              <span>{warningsCount} low stock alerts</span>
            </div>
          </div>
        </motion.div>
      </div>

      {/* Grid Layout: Charts, Notifications, Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Charts Panel (2 Cols wide on desktop) */}
        <div className="lg:col-span-2 space-y-6">
          {/* Revenue Chart */}
          <div className="glass-panel p-6">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-display mb-4">Product Revenue Breakdown</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData}>
                  <defs>
                    <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#818cf8" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#818cf8" stopOpacity={0.0}/>
                    </linearGradient>
                  </defs>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}
                    labelClassName="text-xs text-gray-400"
                    itemStyle={{ textTransform: 'capitalize', fontSize: '12px', color: '#fff' }}
                  />
                  <Area type="monotone" dataKey="sales" name="Sales Revenue (₹)" stroke="#818cf8" strokeWidth={2} fillOpacity={1} fill="url(#colorSales)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Volume comparison */}
          <div className="glass-panel p-6">
            <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-display mb-4">Stock In vs Sales Volume</h3>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                  <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}
                    itemStyle={{ fontSize: '12px', color: '#fff' }}
                  />
                  <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                  <Bar dataKey="Stock In" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Sales Out" fill="#ec4899" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>

        {/* Alerts Feed (1 Col wide) */}
        <div className="space-y-6">
          
          {/* System Notifications */}
          <div className="glass-panel p-5 flex flex-col h-[320px]">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-4">
              <Bell size={16} className="text-indigo-400" />
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-display">System Notifications</h3>
            </div>
            
            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {notifications.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center p-4">
                  <div className="space-y-1">
                    <CheckCircle size={28} className="text-gray-600 mx-auto" />
                    <p className="text-xs text-gray-500">No active notifications</p>
                  </div>
                </div>
              ) : (
                notifications.map((notif) => (
                  <div 
                    key={notif.id} 
                    onClick={() => !notif.read && handleMarkAsRead(notif.id)}
                    className={`p-3 rounded-xl border text-xs flex flex-col gap-1 transition-all ${
                      notif.read 
                        ? 'bg-white/1 border-white/5 opacity-60' 
                        : 'bg-indigo-500/5 border-indigo-500/20 cursor-pointer hover:bg-indigo-500/10'
                    }`}
                  >
                    <div className="flex justify-between items-start gap-2">
                      <span className="font-semibold text-white">{notif.title}</span>
                      {!notif.read && <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 shrink-0 mt-1" />}
                    </div>
                    <p className="text-gray-400 leading-relaxed">{notif.message}</p>
                    <span className="text-[10px] text-gray-500 mt-1">
                      {new Date(notif.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                ))
              )}
            </div>
          </div>

          {/* Recent Operations log */}
          <div className="glass-panel p-5 flex flex-col h-[288px]">
            <div className="flex items-center gap-2 border-b border-white/5 pb-3 mb-4">
              <Activity size={16} className="text-teal-400" />
              <h3 className="text-sm font-semibold text-white uppercase tracking-wider font-display">Recent Movements</h3>
            </div>

            <div className="flex-1 overflow-y-auto space-y-3 pr-1">
              {!data?.recentActivities || data.recentActivities.length === 0 ? (
                <div className="h-full flex items-center justify-center text-center">
                  <p className="text-xs text-gray-500">No recent activity recorded</p>
                </div>
              ) : (
                data.recentActivities.map((act) => (
                  <div key={act.id} className="flex justify-between items-center gap-3 border-b border-white/5 pb-2.5 last:border-0 last:pb-0">
                    <div className="overflow-hidden">
                      <h4 className="text-xs font-semibold text-white truncate">{act.productName}</h4>
                      <p className="text-[10px] text-gray-500 mt-0.5">
                        {new Date(act.createdAt).toLocaleDateString()} {new Date(act.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    </div>
                    <div className="shrink-0 text-right">
                      <span className={`inline-block px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wide border
                        ${act.type === 'STOCK_IN' 
                          ? 'bg-teal-500/10 border-teal-500/20 text-teal-400' 
                          : 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                        }
                      `}>
                        {act.type === 'STOCK_IN' ? 'In' : 'Out'}
                      </span>
                      <p className="text-xs font-bold text-white mt-1">
                        {act.quantity > 0 ? `+${act.quantity}` : act.quantity}
                      </p>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
