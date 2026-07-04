import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { 
  GitPullRequest, 
  CheckCircle, 
  XCircle, 
  Clock, 
  ShieldAlert, 
  FileDiff, 
  Check, 
  X,
  AlertCircle
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function EditRequests() {
  const { user } = useAuth();
  const [requests, setRequests] = useState([]);
  const [selectedRequest, setSelectedRequest] = useState(null);
  const [decisionNotes, setDecisionNotes] = useState('');
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchRequests = async () => {
    try {
      setLoading(true);
      const res = await api.get('/edit-requests');
      setRequests(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch modification requests');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRequests();
  }, []);

  const handleDecision = async (id, action) => {
    setError(null);
    try {
      await api.post(`/edit-requests/${id}/${action}`, { decisionNotes });
      setSuccess(`Request successfully ${action}d`);
      setSelectedRequest(null);
      setDecisionNotes('');
      fetchRequests();
    } catch (err) {
      setError(err.response?.data?.error || `Failed to ${action} request`);
    }
  };

  if (loading && requests.length === 0) {
    return (
      <div className="flex-1 flex items-center justify-center">
        <div className="text-center space-y-3">
          <div className="w-12 h-12 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-sm text-gray-400">Loading requests queue...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-1 p-8 space-y-6 overflow-y-auto max-h-screen">
      
      {/* Alert overlays */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl p-4 flex items-center gap-2.5 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
          >
            <CheckCircle size={16} />
            <span>{success}</span>
            <button onClick={() => setSuccess(null)} className="ml-3 hover:text-white"><X size={14} /></button>
          </motion.div>
        )}
        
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

      {/* Header */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-wide">Modification Approvals</h1>
          <p className="text-sm text-gray-400">
            {user?.role === 'ADMIN' 
              ? 'Review and authorize pending balance requests' 
              : 'Track status of your submitted inventory corrections'
            }
          </p>
        </div>
      </div>

      {/* Requests table */}
      <div className="glass-panel overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-white/2 border-b border-white/5 text-gray-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="p-4 pl-6">Request ID / Date</th>
                <th className="p-4">User (Staff)</th>
                <th className="p-4">Product Catalog Item</th>
                <th className="p-4">Reason Summary</th>
                <th className="p-4 text-center">Status</th>
                {user?.role === 'ADMIN' && <th className="p-4 text-center pr-6">Review Action</th>}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {requests.length === 0 ? (
                <tr>
                  <td colSpan={user?.role === 'ADMIN' ? 6 : 5} className="p-8 text-center text-gray-500">
                    No modification requests recorded in system.
                  </td>
                </tr>
              ) : (
                requests.map((req) => {
                  const dateStr = new Date(req.createdAt).toLocaleDateString() + ' ' + new Date(req.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                  
                  return (
                    <tr key={req.id} className="hover:bg-white/1 transition-all group">
                      {/* ID & Date */}
                      <td className="p-4 pl-6">
                        <div className="font-mono text-xs font-semibold text-white">#{req.id.slice(0, 8)}</div>
                        <span className="text-[10px] text-gray-500">{dateStr}</span>
                      </td>

                      {/* Requester */}
                      <td className="p-4">
                        <div className="text-gray-300 text-xs font-semibold">{req.user?.name}</div>
                        <div className="text-[10px] text-gray-500">{req.user?.email}</div>
                      </td>

                      {/* Product */}
                      <td className="p-4">
                        <div className="text-gray-300 text-xs font-semibold">{req.product?.name}</div>
                        <div className="text-[10px] bg-white/5 px-1.5 py-0.5 rounded font-mono text-gray-400 inline-block mt-0.5">{req.product?.sku}</div>
                      </td>

                      {/* Reason */}
                      <td className="p-4">
                        <p className="text-gray-400 text-xs truncate max-w-xs" title={req.reason}>{req.reason}</p>
                      </td>

                      {/* Status badge */}
                      <td className="p-4 text-center">
                        <div className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full border text-[10px] font-bold tracking-wider uppercase
                          ${req.status === 'APPROVED' 
                            ? 'bg-green-500/10 border-green-500/20 text-green-400' 
                            : req.status === 'REJECTED' 
                            ? 'bg-rose-500/10 border-rose-500/20 text-rose-400'
                            : !req.otpVerified
                            ? 'bg-gray-500/10 border-gray-500/20 text-gray-400'
                            : 'bg-amber-500/10 border-amber-500/20 text-amber-400 animate-pulse'
                          }
                        `}>
                          {req.status === 'APPROVED' ? (
                            <CheckCircle size={10} />
                          ) : req.status === 'REJECTED' ? (
                            <XCircle size={10} />
                          ) : !req.otpVerified ? (
                            <Clock size={10} />
                          ) : (
                            <ShieldAlert size={10} />
                          )}
                          <span>
                            {req.status === 'PENDING' && !req.otpVerified ? 'Unverified Draft' : req.status}
                          </span>
                        </div>
                      </td>

                      {/* Admin review button */}
                      {user?.role === 'ADMIN' && (
                        <td className="p-4 text-center pr-6">
                          {req.status === 'PENDING' && req.otpVerified ? (
                            <button
                              onClick={() => setSelectedRequest(req)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-xs transition-all shadow-[0_2px_8px_rgba(99,102,241,0.2)]"
                            >
                              Open Audit
                            </button>
                          ) : (
                            <span className="text-xs text-gray-500">
                              {req.status === 'PENDING' && !req.otpVerified ? 'Awaiting OTP' : `Reviewed by ${req.admin?.name || 'Admin'}`}
                            </span>
                          )}
                        </td>
                      )}

                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Admin Decision Modal (Detailed diff review screen) */}
      <AnimatePresence>
        {selectedRequest && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-xl glass-panel p-6 relative"
            >
              <button 
                onClick={() => setSelectedRequest(null)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display mb-2 flex items-center gap-2">
                <FileDiff size={18} className="text-indigo-400" />
                <span>Inventory Audit Review</span>
              </h2>
              <p className="text-xs text-gray-400 mb-5">Proposals submitted by <strong className="text-white">{selectedRequest.user?.name}</strong> for catalog item <strong className="text-white">{selectedRequest.product?.name}</strong></p>

              {/* Visual Diff Panel */}
              <div className="bg-white/3 border border-white/5 rounded-2xl p-4 space-y-4 mb-5">
                <h4 className="text-xs text-indigo-400 font-semibold uppercase tracking-wider">Visual Difference (Diff)</h4>
                
                <div className="grid grid-cols-3 gap-4 text-center">
                  {/* Stock Diff */}
                  <div className="bg-white/2 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider block">Stock Levels</span>
                    <div className="flex items-center justify-center gap-2 mt-1.5 font-bold">
                      <span className="text-gray-400 text-xs">{selectedRequest.oldStock}</span>
                      <span className="text-gray-500 text-[10px]">→</span>
                      <span className={`text-sm ${
                        selectedRequest.newStock > selectedRequest.oldStock 
                          ? 'text-green-400' 
                          : selectedRequest.newStock < selectedRequest.oldStock 
                          ? 'text-rose-400' 
                          : 'text-white'
                      }`}>
                        {selectedRequest.newStock}
                      </span>
                    </div>
                    {selectedRequest.newStock - selectedRequest.oldStock !== 0 && (
                      <span className={`text-[9px] font-bold block mt-1 ${
                        selectedRequest.newStock > selectedRequest.oldStock ? 'text-green-500/80' : 'text-rose-500/80'
                      }`}>
                        {selectedRequest.newStock > selectedRequest.oldStock ? `+${selectedRequest.newStock - selectedRequest.oldStock}` : selectedRequest.newStock - selectedRequest.oldStock} units
                      </span>
                    )}
                  </div>

                  {/* Bales Diff */}
                  <div className="bg-white/2 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider block">Bales</span>
                    <div className="flex items-center justify-center gap-2 mt-1.5 font-bold">
                      <span className="text-gray-400 text-xs">{selectedRequest.oldBales}</span>
                      <span className="text-gray-500 text-[10px]">→</span>
                      <span className={`text-sm ${
                        selectedRequest.newBales > selectedRequest.oldBales 
                          ? 'text-green-400' 
                          : selectedRequest.newBales < selectedRequest.oldBales 
                          ? 'text-rose-400' 
                          : 'text-white'
                      }`}>
                        {selectedRequest.newBales}
                      </span>
                    </div>
                    {selectedRequest.newBales - selectedRequest.oldBales !== 0 && (
                      <span className={`text-[9px] font-bold block mt-1 ${
                        selectedRequest.newBales > selectedRequest.oldBales ? 'text-green-500/80' : 'text-rose-500/80'
                      }`}>
                        {selectedRequest.newBales > selectedRequest.oldBales ? `+${selectedRequest.newBales - selectedRequest.oldBales}` : selectedRequest.newBales - selectedRequest.oldBales} bales
                      </span>
                    )}
                  </div>

                  {/* Weight Diff */}
                  <div className="bg-white/2 p-3 rounded-xl border border-white/5">
                    <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider block">Total Weight</span>
                    <div className="flex items-center justify-center gap-2 mt-1.5 font-bold">
                      <span className="text-gray-400 text-xs">{selectedRequest.oldWeight.toFixed(1)}</span>
                      <span className="text-gray-500 text-[10px]">→</span>
                      <span className={`text-sm ${
                        selectedRequest.newWeight > selectedRequest.oldWeight 
                          ? 'text-green-400' 
                          : selectedRequest.newWeight < selectedRequest.oldWeight 
                          ? 'text-rose-400' 
                          : 'text-white'
                      }`}>
                        {selectedRequest.newWeight.toFixed(1)}
                      </span>
                    </div>
                    {selectedRequest.newWeight - selectedRequest.oldWeight !== 0 && (
                      <span className={`text-[9px] font-bold block mt-1 ${
                        selectedRequest.newWeight > selectedRequest.oldWeight ? 'text-green-500/80' : 'text-rose-500/80'
                      }`}>
                        {selectedRequest.newWeight > selectedRequest.oldWeight ? `+${(selectedRequest.newWeight - selectedRequest.oldWeight).toFixed(1)}` : (selectedRequest.newWeight - selectedRequest.oldWeight).toFixed(1)} kg
                      </span>
                    )}
                  </div>
                </div>

                <div className="border-t border-white/5 pt-3">
                  <span className="text-[10px] text-gray-500 font-medium uppercase tracking-wider block mb-1">Adjustment Reasoning</span>
                  <p className="text-xs text-gray-300 italic leading-relaxed bg-white/2 p-3 rounded-xl border border-white/5">"{selectedRequest.reason}"</p>
                </div>
              </div>

              {/* Decision Input Fields */}
              <div className="flex flex-col gap-1.5 mb-5">
                <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Decision Review Notes (Optional)</label>
                <textarea
                  rows={2.5}
                  value={decisionNotes}
                  onChange={(e) => setDecisionNotes(e.target.value)}
                  placeholder="e.g. Audit checks match. Approved inventory balance correction."
                  className="glass-input text-xs"
                />
              </div>

              {/* Action buttons */}
              <div className="flex gap-4">
                {/* Reject */}
                <button
                  onClick={() => handleDecision(selectedRequest.id, 'reject')}
                  className="flex-1 py-3 rounded-xl border border-rose-500/20 bg-rose-500/5 hover:bg-rose-500/10 text-rose-400 hover:text-rose-300 font-semibold text-xs flex items-center justify-center gap-1.5 transition-all hover:shadow-[0_4px_15px_rgba(244,63,94,0.15)]"
                >
                  <X size={15} />
                  <span>Reject Request</span>
                </button>

                {/* Approve */}
                <button
                  onClick={() => handleDecision(selectedRequest.id, 'approve')}
                  className="flex-1 py-3 rounded-xl bg-green-600 hover:bg-green-500 border border-green-400/20 text-white font-semibold text-xs flex items-center justify-center gap-1.5 transition-all shadow-[0_4px_15px_rgba(34,197,94,0.25)] hover:shadow-[0_4px_20px_rgba(34,197,94,0.35)]"
                >
                  <Check size={15} />
                  <span>Approve & Apply</span>
                </button>
              </div>

            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
