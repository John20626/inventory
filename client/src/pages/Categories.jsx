import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../contexts/AuthContext';
import { Plus, Edit, Trash2, Folder, X, FileCheck, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Categories() {
  const { user } = useAuth();
  const [categories, setCategories] = useState([]);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCategory, setEditingCategory] = useState(null);
  
  // Form fields
  const [form, setForm] = useState({ name: '', description: '' });
  
  // UI states
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const fetchCategories = async () => {
    try {
      setLoading(true);
      const res = await api.get('/inventory/categories');
      setCategories(res.data);
    } catch (err) {
      console.error(err);
      setError('Failed to fetch product categories');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCategories();
  }, []);

  const handleOpenModal = (cat = null) => {
    setError(null);
    if (cat) {
      setEditingCategory(cat);
      setForm({ name: cat.name, description: cat.description || '' });
    } else {
      setEditingCategory(null);
      setForm({ name: '', description: '' });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingCategory) {
        await api.put(`/inventory/categories/${editingCategory.id}`, form);
        setSuccess('Category updated successfully');
      } else {
        await api.post('/inventory/categories', form);
        setSuccess('Category created successfully');
      }
      setIsModalOpen(false);
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save category');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this category?')) return;
    setError(null);
    try {
      await api.delete(`/inventory/categories/${id}`);
      setSuccess('Category deleted successfully');
      fetchCategories();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete category');
    }
  };

  if (loading && categories.length === 0) {
    return (
      <div className="flex-grow flex items-center justify-center p-8">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 rounded-full border-4 border-indigo-500/20 border-t-indigo-400 animate-spin mx-auto" />
          <p className="text-xs text-gray-400 font-semibold uppercase tracking-wider font-display">Querying categories...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flex-grow p-8 space-y-6 overflow-y-auto max-h-screen">
      
      {/* Alert panels */}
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
          <h1 className="text-2xl font-bold font-display text-white tracking-wide">Product Categories</h1>
          <p className="text-sm text-gray-400">Classify product inventories and organize warehousing groups</p>
        </div>
        
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => handleOpenModal()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-lg"
          >
            <Plus size={16} />
            <span>Add Category</span>
          </button>
        )}
      </div>

      {/* Grid of category cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {categories.map((cat) => (
          <motion.div
            key={cat.id}
            whileHover={{ y: -2 }}
            className="glass-panel p-5 relative overflow-hidden flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center gap-3 border-b border-white/5 pb-3 mb-3">
                <div className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400">
                  <Folder size={18} />
                </div>
                <div>
                  <h3 className="font-display font-bold text-white leading-tight">{cat.name}</h3>
                  <span className="text-[10px] text-gray-500">{cat._count?.products || 0} catalog products</span>
                </div>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed mb-6">
                {cat.description || 'No description provided for this category.'}
              </p>
            </div>

            {/* Action buttons (Admin only) */}
            {user?.role === 'ADMIN' && (
              <div className="flex justify-end gap-2 border-t border-white/5 pt-3">
                <button
                  onClick={() => handleOpenModal(cat)}
                  className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all text-xs flex items-center gap-1.5"
                >
                  <Edit size={13} />
                  <span>Edit</span>
                </button>
                <button
                  onClick={() => handleDelete(cat.id)}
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

      {/* Categories Add/Edit Modal */}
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
                <Folder size={18} className="text-indigo-400" />
                <span>{editingCategory ? 'Edit Category' : 'Create Category'}</span>
              </h2>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Category Name</label>
                  <input
                    type="text"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Fine Yarn"
                    className="glass-input text-xs"
                  />
                </div>

                <div className="flex flex-col gap-1.5">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Description</label>
                  <textarea
                    rows={3}
                    value={form.description}
                    onChange={(e) => setForm({ ...form, description: e.target.value })}
                    placeholder="Write details..."
                    className="glass-input text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)] mt-4"
                >
                  <span>{editingCategory ? 'Save Updates' : 'Add Category'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
