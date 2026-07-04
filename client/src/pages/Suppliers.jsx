import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../contexts/AuthContext';
import { Plus, Edit, Trash2, Mail, Phone, MapPin, X, FileCheck, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Suppliers() {
  const { user } = useAuth();
  const [suppliers, setSuppliers] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingSupplier, setEditingSupplier] = useState(null);
  
  // Form fields
  const [form, setForm] = useState({ name: '', email: '', phone: '', address: '' });
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchSuppliers = async () => {
    try {
      setLoading(true);
      const res = await api.get('/inventory/suppliers');
      setSuppliers(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch suppliers');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSuppliers();
  }, []);

  const handleOpenModal = (sup = null) => {
    setError(null);
    if (sup) {
      setEditingSupplier(sup);
      setForm({
        name: sup.name,
        email: sup.email || '',
        phone: sup.phone || '',
        address: sup.address || '',
      });
    } else {
      setEditingSupplier(null);
      setForm({ name: '', email: '', phone: '', address: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingSupplier) {
        await api.put(`/inventory/suppliers/${editingSupplier.id}`, form);
        setSuccess('Supplier updated successfully');
      } else {
        await api.post('/inventory/suppliers', form);
        setSuccess('Supplier created successfully');
      }
      setIsModalOpen(false);
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save supplier');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this supplier?')) return;
    setError(null);
    try {
      await api.delete(`/inventory/suppliers/${id}`);
      setSuccess('Supplier deleted successfully');
      fetchSuppliers();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete supplier');
    }
  };

  if (loading && suppliers.length === 0) {
    return (
      <div className="flex-grow flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-sm text-gray-400 font-semibold uppercase tracking-wider font-display">Querying suppliers roster...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow p-8 space-y-6 overflow-y-auto max-h-screen">
      
      {/* Alert overlays */}
      <AnimatePresence>
        {success && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl p-4 flex items-center gap-2.5 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
          >
            <FileCheck size={16} />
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
          <h1 className="text-2xl font-bold font-display text-white tracking-wide">Suppliers Directory</h1>
          <p className="text-sm text-gray-400">Manage manufacturing partners and logistics suppliers contacts</p>
        </div>
        
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-lg"
          >
            <Plus size={16} />
            <span>Add Supplier</span>
          </button>
        )}
      </div>

      {/* Grid of supplier info cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {suppliers.map((sup) => (
          <motion.div
            key={sup.id}
            whileHover={{ y: -2 }}
            className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="border-b border-white/5 pb-3">
                <h3 className="font-display font-bold text-white text-base leading-tight">{sup.name}</h3>
                <span className="text-[10px] text-gray-500 mt-1 block">{sup._count?.products || 0} catalog products supplied</span>
              </div>
              
              <div className="space-y-2 text-xs text-gray-400">
                <div className="flex items-center gap-2">
                  <Mail size={14} className="text-indigo-400 shrink-0" />
                  <span className="truncate">{sup.email || 'No email registered'}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone size={14} className="text-indigo-400 shrink-0" />
                  <span>{sup.phone || 'No phone registered'}</span>
                </div>
                <div className="flex items-start gap-2">
                  <MapPin size={14} className="text-indigo-400 shrink-0 mt-0.5" />
                  <span className="leading-tight">{sup.address || 'No address registered'}</span>
                </div>
              </div>
            </div>

            {/* Action buttons (Admin only) */}
            {user?.role === 'ADMIN' && (
              <div className="flex justify-end gap-2 border-t border-white/5 pt-3 mt-5">
                <button
                  onClick={() => handleOpenModal(sup)}
                  className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all text-xs flex items-center gap-1.5"
                >
                  <Edit size={13} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(sup.id)}
                  className="p-2 rounded-lg bg-rose-500/5 border border-rose-500/10 text-rose-400 hover:bg-rose-500/10 transition-all text-xs flex items-center gap-1.5"
                >
                  <Trash2 size={13} />
                  <span>Delete</span>
                </button>
              </div>
            )}
          </motion.div>
        ))}
      </div>

      {/* Supplier Add/Edit Modal */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md glass-panel p-6 relative"
            >
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display mb-4 flex items-center gap-2">
                <Plus size={18} className="text-indigo-400" />
                <span>{editingSupplier ? 'Edit Supplier' : 'Create Supplier'}</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Supplier Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Global Yarn Co"
                    className="glass-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Email</label>
                    <input
                      type="email"
                      value={form.email}
                      onChange={(e) => setForm({ ...form, email: e.target.value })}
                      placeholder="info@globalyarn.com"
                      className="glass-input text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Phone</label>
                    <input
                      type="text"
                      value={form.phone}
                      onChange={(e) => setForm({ ...form, phone: e.target.value })}
                      placeholder="+1-555-0100"
                      className="glass-input text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Shipping Address</label>
                  <textarea
                    rows={2.5}
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="123 Industrial Dr..."
                    className="glass-input text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)] mt-4"
                >
                  <span>{editingSupplier ? 'Save Updates' : 'Add Supplier'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
