import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { 
  FileSpreadsheet, 
  ShieldAlert, 
  Download,
  Calendar,
  History,
  FileCheck,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Reports() {
  const { user } = useAuth();
  
  // Data States
  const [period, setPeriod] = useState('monthly');
  const [reportData, setReportData] = useState(null);
  const [auditLogs, setAuditLogs] = useState([]);
  
  // UI States
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [downloading, setDownloading] = useState(false);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const [reportRes, auditRes] = await Promise.all([
        api.get(`/reports/data?period=${period}`),
        user?.role === 'ADMIN' ? api.get('/reports/audit-logs') : Promise.resolve({ data: [] }),
      ]);
      setReportData(reportRes.data);
      setAuditLogs(auditRes.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch analytics or audit records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [period]);

  const handleCsvDownload = async () => {
    try {
      setDownloading(true);
      const response = await api.get('/reports/export-csv', { responseType: 'blob' });
      
      // Create local file pointer and trigger download
      const url = window.URL.createObjectURL(new Blob([response.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `ims-inventory-report-${period}-${new Date().toISOString().split('T')[0]}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      // Refresh audit logs since download is an audited action
      if (user?.role === 'ADMIN') {
        const auditRes = await api.get('/reports/audit-logs');
        setAuditLogs(auditRes.data);
      }
    } catch (err) {
      console.error(err);
      setError('Failed to generate CSV export file');
    } finally {
      setDownloading(false);
    }
  };

  if (loading && !reportData) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-sm text-gray-400">Loading reports engine...</p>
        </div>
      </div>
    );
  }

  // Fallbacks if data empty
  const categoryChartData = reportData?.categoryWise?.length > 0 
    ? reportData.categoryWise 
    : [{ name: 'Textiles', stockIn: 100, stockOut: 40, salesVal: 1200 }, { name: 'Raw Yarn', stockIn: 150, stockOut: 50, salesVal: 900 }];

  const productChartData = reportData?.productWise?.length > 0 
    ? reportData.productWise.slice(0, 5) // Top 5
    : [{ name: 'Cotton Yarn', stockIn: 150, stockOut: 20 }, { name: 'Polyester Fabric', stockIn: 80, stockOut: 10 }];

  return (
    <div className="flex-1 p-8 space-y-6 overflow-y-auto max-h-screen">
      {/* Messages */}
      <AnimatePresence>
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs rounded-xl p-4 flex items-center gap-2.5 shadow-[0_0_20px_rgba(244,63,94,0.15)]"
          >
            <AlertCircle size={16} />
            <span>{error}</span>
            <button onClick={() => setError(null)} className="ml-3 hover:text-white"><X size={14} /></button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Header & Export controls */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-wide">Reporting & Analytics</h1>
          <p className="text-sm text-gray-400">Review category-wise trends, download transaction audits, and inspect activity logs</p>
        </div>

        <div className="flex items-center gap-3">
          {/* Period Selection */}
          <div className="flex gap-1 bg-white/5 border border-white/8 p-1 rounded-xl">
            {['weekly', 'monthly', 'yearly'].map((p) => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-all duration-200 ${
                  period === p 
                    ? 'bg-indigo-600 text-white shadow' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          {/* Export Button */}
          <button
            onClick={handleCsvDownload}
            disabled={downloading}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-teal-600 hover:bg-teal-500 border border-teal-400/20 text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(20,184,166,0.25)] disabled:opacity-50"
          >
            {downloading ? (
              <div className="w-4 h-4 rounded-full border-2 border-white/20 border-t-white animate-spin" />
            ) : (
              <Download size={15} />
            )}
            <span>Export CSV</span>
          </button>
        </div>
      </div>

      {/* Grid: Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        
        {/* Category breakdown */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileSpreadsheet size={16} className="text-teal-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Category movements</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={categoryChartData}>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px', color: '#fff' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar name="Stock In Quantity" dataKey="stockIn" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar name="Sales Quantity" dataKey="stockOut" fill="#14b8a6" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Product Volume */}
        <div className="glass-panel p-6">
          <div className="flex items-center gap-2 mb-4">
            <FileSpreadsheet size={16} className="text-indigo-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Product Volume breakdown</h3>
          </div>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={productChartData}>
                <XAxis dataKey="name" stroke="#6b7280" fontSize={11} tickLine={false} />
                <YAxis stroke="#6b7280" fontSize={11} tickLine={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'rgba(15, 23, 42, 0.9)', borderColor: 'rgba(255, 255, 255, 0.1)', borderRadius: '12px' }}
                  itemStyle={{ fontSize: '11px', color: '#fff' }}
                />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Bar name="Bales In" dataKey="stockIn" fill="#3b82f6" radius={[4, 4, 0, 0]} />
                <Bar name="Bales Out (Sales)" dataKey="stockOut" fill="#ec4899" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

      </div>

      {/* Audit Trails (Admin Only) */}
      {user?.role === 'ADMIN' && (
        <div className="glass-panel p-6 space-y-4">
          <div className="flex items-center gap-2 border-b border-white/5 pb-3">
            <History size={16} className="text-amber-400" />
            <h3 className="text-xs font-bold text-white uppercase tracking-wider font-display">Administrative Audit Trail</h3>
          </div>

          <div className="overflow-x-auto max-h-[300px] overflow-y-auto pr-1">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="text-gray-400 font-semibold uppercase text-[9px] tracking-wider border-b border-white/5 pb-2">
                  <th className="pb-2">Timestamp</th>
                  <th className="pb-2">Operator (User)</th>
                  <th className="pb-2">Action</th>
                  <th className="pb-2">Log Details</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/5">
                {auditLogs.length === 0 ? (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-gray-500">
                      No logs found.
                    </td>
                  </tr>
                ) : (
                  auditLogs.map((log) => {
                    const timeStr = new Date(log.createdAt).toLocaleDateString() + ' ' + new Date(log.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
                    
                    return (
                      <tr key={log.id} className="hover:bg-white/1 transition-all">
                        <td className="py-3 text-gray-400 font-mono text-[10px]">{timeStr}</td>
                        <td className="py-3">
                          <div className="font-semibold text-white">{log.user?.name || 'System Auto'}</div>
                          <span className="text-[9px] text-gray-500 font-mono">{log.user?.email || 'automated@ims.com'}</span>
                        </td>
                        <td className="py-3">
                          <span className={`inline-block px-2 py-0.5 rounded text-[8px] font-extrabold uppercase tracking-wide border
                            ${log.action.includes('CREATE') || log.action.includes('IN')
                              ? 'bg-teal-500/10 border-teal-500/20 text-teal-400'
                              : log.action.includes('DELETE') || log.action.includes('REJECT')
                              ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                              : log.action.includes('APPROVE')
                              ? 'bg-indigo-500/10 border-indigo-500/20 text-indigo-400'
                              : 'bg-white/5 border-white/10 text-gray-300'
                            }
                          `}>
                            {log.action}
                          </span>
                        </td>
                        <td className="py-3 text-gray-300 leading-relaxed max-w-sm">{log.details}</td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
}
