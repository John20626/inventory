import React, { useState, useEffect } from 'react';
import { api, useAuth } from '../context/AuthContext';
import { 
  Search, 
  Plus, 
  Edit, 
  Trash2, 
  ArrowDownCircle, 
  ArrowUpCircle, 
  GitPullRequest, 
  X, 
  AlertCircle,
  HelpCircle,
  FileCheck,
  Lock,
  Boxes
} from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function Products() {
  const { user, requestOtp } = useAuth();
  
  // Products/Categories/Suppliers state
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [suppliers, setSuppliers] = useState([]);
  
  // Search & filter state
  const [search, setSearch] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState('');
  
  // Modals state
  const [isProductModalOpen, setIsProductModalOpen] = useState(false);
  const [isStockModalOpen, setIsStockModalOpen] = useState(false);
  const [isRequestModalOpen, setIsRequestModalOpen] = useState(false);
  
  // Selected/Form state
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [stockOpType, setStockOpType] = useState('IN'); // 'IN' or 'OUT'
  const [editingProduct, setEditingProduct] = useState(null);
  
  // Form fields
  const [productForm, setProductForm] = useState({
    sku: '', name: '', description: '', categoryId: '', supplierId: '', minStock: '5', price: '0', currentStock: '0', weight: '0', bales: '0'
  });
  const [stockForm, setStockForm] = useState({
    quantity: '', weight: '', bales: '', supplierId: '', customer: '', price: '', notes: ''
  });
  const [requestForm, setRequestForm] = useState({
    targetField: 'all', newStock: '', newWeight: '', newBales: '', reason: ''
  });
  
  // Multi-step request state
  const [requestStep, setRequestStep] = useState(1); // 1: Form, 2: OTP
  const [pendingRequestId, setPendingRequestId] = useState(null);
  const [otpCode, setOtpCode] = useState('');
  const [simulatedOtp, setSimulatedOtp] = useState('');
  
  // UI States
  const [error, setError] = useState(null);
  const [successMsg, setSuccessMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [prodRes, catRes, supRes] = await Promise.all([
        api.get(`/inventory/products?search=${search}&categoryId=${categoryId}&status=${status}`),
        api.get('/inventory/categories'),
        api.get('/inventory/suppliers'),
      ]);
      setProducts(prodRes.data);
      setCategories(catRes.data);
      setSuppliers(supRes.data);
    } catch (error) {
      console.error(error);
      setError('Failed to fetch inventory records');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [search, categoryId, status]);

  // Handle Product CRUD
  const handleOpenProductModal = (prod = null) => {
    setError(null);
    if (prod) {
      setEditingProduct(prod);
      setProductForm({
        sku: prod.sku,
        name: prod.name,
        description: prod.description || '',
        categoryId: prod.categoryId,
        supplierId: prod.supplierId,
        minStock: prod.minStock.toString(),
        price: prod.price.toString(),
        currentStock: prod.currentStock.toString(),
        weight: prod.weight.toString(),
        bales: prod.bales.toString(),
      });
    } else {
      setEditingProduct(null);
      setProductForm({
        sku: '', name: '', description: '', categoryId: categories[0]?.id || '', supplierId: suppliers[0]?.id || '', minStock: '5', price: '0', currentStock: '0', weight: '0', bales: '0'
      });
    }
    setIsProductModalOpen(true);
  };

  const handleProductSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      if (editingProduct) {
        await api.put(`/inventory/products/${editingProduct.id}`, productForm);
        setSuccessMsg('Product updated successfully');
      } else {
        await api.post('/inventory/products', productForm);
        setSuccessMsg('Product created successfully');
      }
      setIsProductModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to save product');
    }
  };

  const handleDeleteProduct = async (id) => {
    if (!window.confirm('Are you sure you want to delete this product?')) return;
    setError(null);
    try {
      await api.delete(`/inventory/products/${id}`);
      setSuccessMsg('Product deleted successfully');
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to delete product');
    }
  };

  // Handle Stock In/Out
  const handleOpenStockModal = (prod, type) => {
    setError(null);
    setSelectedProduct(prod);
    setStockOpType(type);
    setStockForm({
      quantity: '',
      weight: '',
      bales: '',
      supplierId: prod.supplierId,
      customer: '',
      price: prod.price.toString(),
      notes: '',
    });
    setIsStockModalOpen(true);
  };

  const handleStockSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const endpoint = stockOpType === 'IN' ? 'stock-in' : 'stock-out';
      await api.post(`/inventory/products/${selectedProduct.id}/${endpoint}`, stockForm);
      setSuccessMsg(`Stock ${stockOpType === 'IN' ? 'Intake' : 'Dispatch'} recorded successfully`);
      setIsStockModalOpen(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to complete transaction');
    }
  };

  // Handle Edit Requests
  const handleOpenRequestModal = (prod) => {
    setError(null);
    setSelectedProduct(prod);
    setRequestStep(1);
    setPendingRequestId(null);
    setOtpCode('');
    setSimulatedOtp('');
    setRequestForm({
      targetField: 'all',
      newStock: prod.currentStock.toString(),
      newWeight: prod.weight.toString(),
      newBales: prod.bales.toString(),
      reason: '',
    });
    setIsRequestModalOpen(true);
  };

  const handleRequestSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      const res = await api.post('/edit-requests', {
        productId: selectedProduct.id,
        targetField: requestForm.targetField,
        newStock: requestForm.newStock,
        newWeight: requestForm.newWeight,
        newBales: requestForm.newBales,
        reason: requestForm.reason,
      });

      setPendingRequestId(res.data.requestId);
      if (res.data.simulated) {
        setSimulatedOtp(res.data.otpCode);
      }
      setRequestStep(2); // Transition to OTP Verification screen!
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to submit request draft');
    }
  };

  const handleVerifyRequestOtp = async (e) => {
    e.preventDefault();
    setError(null);
    try {
      await api.post(`/edit-requests/${pendingRequestId}/verify`, { otp: otpCode });
      setSuccessMsg('Edit request verified and submitted to Admin review');
      setIsRequestModalOpen(false);
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to verify OTP security code');
    }
  };

  return (
    <div className="flex-1 p-8 space-y-6 overflow-y-auto max-h-screen">
      {/* Messages */}
      <AnimatePresence>
        {successMsg && (
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -20 }}
            className="fixed top-6 right-6 z-50 bg-green-500/10 border border-green-500/20 text-green-400 text-xs rounded-xl p-4 flex items-center gap-2.5 shadow-[0_0_20px_rgba(16,185,129,0.15)]"
          >
            <FileCheck size={16} />
            <span>{successMsg}</span>
            <button onClick={() => setSuccessMsg(null)} className="ml-3 hover:text-white"><X size={14} /></button>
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

      {/* Header & Add Button */}
      <div className="flex items-center justify-between border-b border-white/5 pb-4">
        <div>
          <h1 className="text-2xl font-bold font-display text-white tracking-wide">Product Inventory</h1>
          <p className="text-sm text-gray-400">View stocks, run inputs, and adjust balances</p>
        </div>
        
        {user?.role === 'ADMIN' && (
          <button
            onClick={() => handleOpenProductModal()}
            className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)]"
          >
            <Plus size={16} />
            <span>Add Product</span>
          </button>
        )}
      </div>

      {/* Filters Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* Search */}
        <div className="relative">
          <span className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-500"><Search size={16} /></span>
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by product name or SKU..."
            className="w-full glass-input pl-10 text-sm py-2.5"
          />
        </div>

        {/* Category */}
        <select
          value={categoryId}
          onChange={(e) => setCategoryId(e.target.value)}
          className="glass-input text-sm py-2.5"
        >
          <option value="">All Categories</option>
          {categories.map((cat) => (
            <option key={cat.id} value={cat.id}>{cat.name}</option>
          ))}
        </select>

        {/* Stock Status */}
        <select
          value={status}
          onChange={(e) => setStatus(e.target.value)}
          className="glass-input text-sm py-2.5"
        >
          <option value="">All Stock Statuses</option>
          <option value="IN_STOCK">In Stock</option>
          <option value="LOW_STOCK">Low Stock Alerts</option>
          <option value="OUT_OF_STOCK">Out of Stock</option>
        </select>
        
        <div className="text-right flex items-center justify-end text-xs text-gray-500">
          Showing {products.length} catalog items
        </div>
      </div>

      {/* Inventory Table/Grid */}
      <div className="glass-panel overflow-hidden border border-white/5">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-white/2 border-b border-white/5 text-gray-400 font-semibold uppercase text-[10px] tracking-wider">
                <th className="p-4 pl-6">SKU / Name</th>
                <th className="p-4">Category / Supplier</th>
                <th className="p-4">Stock Level</th>
                <th className="p-4 text-center">Bales / Weight</th>
                <th className="p-4 text-right">Price</th>
                <th className="p-4 text-center pr-6">Quick Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-white/5">
              {products.length === 0 ? (
                <tr>
                  <td colSpan={6} className="p-8 text-center text-gray-500">
                    No products found matching filters.
                  </td>
                </tr>
              ) : (
                products.map((prod) => {
                  const isLow = prod.currentStock > 0 && prod.currentStock <= prod.minStock;
                  const isOut = prod.currentStock === 0;
                  
                  return (
                    <tr key={prod.id} className="hover:bg-white/1 transition-all group">
                      {/* Name & SKU */}
                      <td className="p-4 pl-6">
                        <div className="font-display font-semibold text-white group-hover:text-indigo-400 transition-colors">
                          {prod.name}
                        </div>
                        <span className="text-[10px] bg-white/5 px-2 py-0.5 rounded font-mono text-gray-400">{prod.sku}</span>
                      </td>

                      {/* Relations */}
                      <td className="p-4">
                        <div className="text-gray-300 text-xs font-semibold">{prod.category?.name}</div>
                        <div className="text-[10px] text-gray-500">{prod.supplier?.name}</div>
                      </td>

                      {/* Stock Status */}
                      <td className="p-4">
                        <div className="flex items-center gap-2">
                          <span className={`w-2.5 h-2.5 rounded-full ${
                            isOut ? 'bg-rose-500 animate-pulse' : isLow ? 'bg-amber-500' : 'bg-green-500'
                          }`} />
                          <span className="font-semibold text-white">{prod.currentStock}</span>
                          <span className="text-gray-500 text-[10px]">/ min {prod.minStock}</span>
                        </div>
                      </td>

                      {/* Textile Bales & Weight */}
                      <td className="p-4 text-center">
                        <div className="text-gray-300 text-xs font-semibold">{prod.bales} bales</div>
                        <div className="text-[10px] text-gray-500">{prod.weight.toFixed(1)} kg</div>
                      </td>

                      {/* Price */}
                      <td className="p-4 text-right font-semibold text-white">
                        ₹{prod.price.toFixed(2)}
                      </td>

                      {/* Actions */}
                      <td className="p-4 text-center pr-6">
                        <div className="flex items-center justify-center gap-2">
                          
                          {/* Stock In */}
                          <button
                            onClick={() => handleOpenStockModal(prod, 'IN')}
                            title="Stock Intake"
                            className="p-2 rounded-lg bg-teal-500/10 border border-teal-500/20 text-teal-400 hover:bg-teal-500/20 transition-all"
                          >
                            <ArrowUpCircle size={15} />
                          </button>

                          {/* Stock Out */}
                          <button
                            onClick={() => handleOpenStockModal(prod, 'OUT')}
                            title="Stock Out / Sale"
                            className="p-2 rounded-lg bg-rose-500/10 border border-rose-500/20 text-rose-400 hover:bg-rose-500/20 transition-all"
                          >
                            <ArrowDownCircle size={15} />
                          </button>

                          {/* Edit requests (Users only) */}
                          {user?.role === 'USER' && (
                            <button
                              onClick={() => handleOpenRequestModal(prod)}
                              title="Request Balance Modification"
                              className="p-2 rounded-lg bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 hover:bg-indigo-500/20 transition-all"
                            >
                              <GitPullRequest size={15} />
                            </button>
                          )}

                          {/* Admin Details / Edit & Delete */}
                          {user?.role === 'ADMIN' && (
                            <>
                              <button
                                onClick={() => handleOpenProductModal(prod)}
                                title="Edit Product Details"
                                className="p-2 rounded-lg bg-white/5 border border-white/10 text-gray-300 hover:bg-white/10 transition-all"
                              >
                                <Edit size={15} />
                              </button>
                              <button
                                onClick={() => handleDeleteProduct(prod.id)}
                                title="Delete Product"
                                className="p-2 rounded-lg bg-rose-500/5 border border-rose-500/10 text-rose-400/80 hover:bg-rose-500/10 transition-all"
                              >
                                <Trash2 size={15} />
                              </button>
                            </>
                          )}

                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* ==========================================
          MODALS
      ========================================== */}

      {/* 1. Admin Product Add/Edit Modal */}
      <AnimatePresence>
        {isProductModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-lg glass-panel p-6 relative"
            >
              <button 
                onClick={() => setIsProductModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display mb-4 flex items-center gap-2">
                <Boxes size={18} className="text-indigo-400" />
                <span>{editingProduct ? 'Edit Catalog Product' : 'Add New Product'}</span>
              </h2>

              <form onSubmit={handleProductSubmit} className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">SKU Code</label>
                    <input
                      type="text"
                      required
                      disabled={editingProduct}
                      value={productForm.sku}
                      onChange={(e) => setProductForm({...productForm, sku: e.target.value})}
                      placeholder="PROD-TXT-001"
                      className="glass-input text-xs disabled:opacity-50"
                    />
                  </div>
                  
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Product Name</label>
                    <input
                      type="text"
                      required
                      value={productForm.name}
                      onChange={(e) => setProductForm({...productForm, name: e.target.value})}
                      placeholder="Cotton Yarn Premium"
                      className="glass-input text-xs"
                    />
                  </div>
                </div>

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Description</label>
                  <textarea
                    rows={2}
                    value={productForm.description}
                    onChange={(e) => setProductForm({...productForm, description: e.target.value})}
                    placeholder="Enter details..."
                    className="glass-input text-xs"
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Category</label>
                    <select
                      value={productForm.categoryId}
                      onChange={(e) => setProductForm({...productForm, categoryId: e.target.value})}
                      className="glass-input text-xs py-2.5"
                    >
                      {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Supplier</label>
                    <select
                      value={productForm.supplierId}
                      onChange={(e) => setProductForm({...productForm, supplierId: e.target.value})}
                      className="glass-input text-xs py-2.5"
                    >
                      {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Min Stock</label>
                    <input
                      type="number"
                      required
                      value={productForm.minStock}
                      onChange={(e) => setProductForm({...productForm, minStock: e.target.value})}
                      className="glass-input text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Price (₹)</label>
                    <input
                      type="number"
                      step="0.01"
                      required
                      value={productForm.price}
                      onChange={(e) => setProductForm({...productForm, price: e.target.value})}
                      className="glass-input text-xs"
                    />
                  </div>

                  {!editingProduct && (
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Initial Stock</label>
                      <input
                        type="number"
                        value={productForm.currentStock}
                        onChange={(e) => setProductForm({...productForm, currentStock: e.target.value})}
                        className="glass-input text-xs"
                      />
                    </div>
                  )}
                </div>

                {!editingProduct && (
                  <div className="grid grid-cols-2 gap-4 border-t border-white/5 pt-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Total Bales</label>
                      <input
                        type="number"
                        value={productForm.bales}
                        onChange={(e) => setProductForm({...productForm, bales: e.target.value})}
                        className="glass-input text-xs"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Total Weight (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={productForm.weight}
                        onChange={(e) => setProductForm({...productForm, weight: e.target.value})}
                        className="glass-input text-xs"
                      />
                    </div>
                  </div>
                )}

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)] mt-4"
                >
                  <span>{editingProduct ? 'Save Updates' : 'Add to Inventory'}</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 2. Stock In/Out Transaction Modal */}
      <AnimatePresence>
        {isStockModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md glass-panel p-6 relative"
            >
              <button 
                onClick={() => setIsStockModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display mb-2 flex items-center gap-2">
                {stockOpType === 'IN' ? (
                  <>
                    <ArrowUpCircle size={18} className="text-teal-400" />
                    <span>Record Stock Intake</span>
                  </>
                ) : (
                  <>
                    <ArrowDownCircle size={18} className="text-rose-400" />
                    <span>Record Sales / Dispatch</span>
                  </>
                )}
              </h2>
              <p className="text-xs text-gray-400 mb-4">Product: <strong className="text-white">{selectedProduct?.name}</strong> (Available: {selectedProduct?.currentStock} units)</p>

              <form onSubmit={handleStockSubmit} className="space-y-4">
                <div className="grid grid-cols-3 gap-3">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Units Qty</label>
                    <input
                      type="number"
                      required
                      min="1"
                      value={stockForm.quantity}
                      onChange={(e) => setStockForm({...stockForm, quantity: e.target.value})}
                      placeholder="e.g. 10"
                      className="glass-input text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Bales</label>
                    <input
                      type="number"
                      required
                      value={stockForm.bales}
                      onChange={(e) => setStockForm({...stockForm, bales: e.target.value})}
                      placeholder="e.g. 10"
                      className="glass-input text-xs"
                    />
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Weight (kg)</label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={stockForm.weight}
                      onChange={(e) => setStockForm({...stockForm, weight: e.target.value})}
                      placeholder="e.g. 500.0"
                      className="glass-input text-xs"
                    />
                  </div>
                </div>

                {stockOpType === 'IN' ? (
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Supplier</label>
                    <select
                      value={stockForm.supplierId}
                      onChange={(e) => setStockForm({...stockForm, supplierId: e.target.value})}
                      className="glass-input text-xs py-2.5"
                    >
                      {suppliers.map((s) => <option key={s.id} value={s.id}>{s.name}</option>)}
                    </select>
                  </div>
                ) : (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Customer</label>
                      <input
                        type="text"
                        required
                        value={stockForm.customer}
                        onChange={(e) => setStockForm({...stockForm, customer: e.target.value})}
                        placeholder="Global Imports"
                        className="glass-input text-xs"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Price (₹/Unit)</label>
                      <input
                        type="number"
                        step="0.01"
                        required
                        value={stockForm.price}
                        onChange={(e) => setStockForm({...stockForm, price: e.target.value})}
                        className="glass-input text-xs"
                      />
                    </div>
                  </div>
                )}

                <div className="flex flex-col gap-1">
                  <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Transaction Notes</label>
                  <textarea
                    rows={2}
                    value={stockForm.notes}
                    onChange={(e) => setStockForm({...stockForm, notes: e.target.value})}
                    placeholder="Enter context, shipping invoice IDs..."
                    className="glass-input text-xs"
                  />
                </div>

                <button
                  type="submit"
                  className={`w-full py-3 rounded-xl border text-white font-semibold text-sm transition-all shadow-md mt-4
                    ${stockOpType === 'IN' 
                      ? 'bg-teal-600 hover:bg-teal-500 border-teal-400/20 hover:shadow-[0_4px_15px_rgba(20,184,166,0.25)]' 
                      : 'bg-rose-600 hover:bg-rose-500 border-rose-400/20 hover:shadow-[0_4px_15px_rgba(244,63,94,0.25)]'
                    }
                  `}
                >
                  <span>Submit Transaction</span>
                </button>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* 3. User Balance Edit Request Modal (OTP Verification Flow) */}
      <AnimatePresence>
        {isRequestModalOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md glass-panel p-6 relative"
            >
              <button 
                onClick={() => setIsRequestModalOpen(false)}
                className="absolute top-4 right-4 text-gray-400 hover:text-white"
              >
                <X size={18} />
              </button>

              <h2 className="text-base font-bold text-white uppercase tracking-wider font-display mb-2 flex items-center gap-2">
                <GitPullRequest size={18} className="text-indigo-400" />
                <span>Propose Stock Modification</span>
              </h2>
              <p className="text-xs text-gray-400 mb-4">Requesting edits for: <strong className="text-white">{selectedProduct?.name}</strong></p>

              {requestStep === 1 ? (
                /* Step 1: Submission Form */
                <form onSubmit={handleRequestSubmit} className="space-y-4">
                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Adjustment Field</label>
                    <select
                      value={requestForm.targetField}
                      onChange={(e) => setRequestForm({...requestForm, targetField: e.target.value})}
                      className="glass-input text-xs py-2.5"
                    >
                      <option value="all">All stock settings (Stock / Bales / Weight)</option>
                      <option value="stock">Current Stock count only</option>
                      <option value="bales">Bales count only</option>
                      <option value="weight">Total weight only</option>
                    </select>
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">New Stock Qty</label>
                      <input
                        type="number"
                        disabled={requestForm.targetField === 'bales' || requestForm.targetField === 'weight'}
                        value={requestForm.newStock}
                        onChange={(e) => setRequestForm({...requestForm, newStock: e.target.value})}
                        className="glass-input text-xs disabled:opacity-30"
                      />
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">New Bales</label>
                      <input
                        type="number"
                        disabled={requestForm.targetField === 'stock' || requestForm.targetField === 'weight'}
                        value={requestForm.newBales}
                        onChange={(e) => setRequestForm({...requestForm, newBales: e.target.value})}
                        className="glass-input text-xs disabled:opacity-30"
                      />
                    </div>

                    <div className="flex flex-col gap-1">
                      <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">New Weight (kg)</label>
                      <input
                        type="number"
                        step="0.1"
                        disabled={requestForm.targetField === 'stock' || requestForm.targetField === 'bales'}
                        value={requestForm.newWeight}
                        onChange={(e) => setRequestForm({...requestForm, newWeight: e.target.value})}
                        className="glass-input text-xs disabled:opacity-30"
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider">Adjustment Reason (Audit Requirement)</label>
                    <textarea
                      rows={3}
                      required
                      value={requestForm.reason}
                      onChange={(e) => setRequestForm({...requestForm, reason: e.target.value})}
                      placeholder="e.g. Discrepancy correction. Found extra raw rolls in aisle 4, updating records to align with manual counts."
                      className="glass-input text-xs"
                    />
                  </div>

                  <button
                    type="submit"
                    className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-sm transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)] mt-4"
                  >
                    <span>Request OTP Authorization</span>
                  </button>
                </form>
              ) : (
                /* Step 2: OTP Entry */
                <form onSubmit={handleVerifyRequestOtp} className="space-y-5">
                  <div className="bg-indigo-500/10 border border-indigo-500/20 rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-indigo-300 leading-relaxed">
                    <Lock size={16} className="shrink-0 mt-0.5" />
                    <div>
                      <strong>OTP Security Code Dispatched:</strong> An authorization code was sent to your account email to verify your identity. Enter it below to submit.
                    </div>
                  </div>

                  {simulatedOtp && (
                    <div className="bg-amber-500/10 border border-amber-500/20 rounded-xl p-3 text-xs text-amber-300">
                      <strong>[Developer Simulator] Simulated Email OTP:</strong>
                      <span className="block font-mono bg-white/5 px-2 py-1 rounded text-center mt-1.5 text-sm font-bold text-white tracking-widest">{simulatedOtp}</span>
                    </div>
                  )}

                  <div className="flex flex-col gap-1.5">
                    <label className="text-[10px] text-gray-400 font-semibold uppercase tracking-wider text-center">Enter 6-Digit OTP Code</label>
                    <input
                      type="text"
                      required
                      maxLength={6}
                      value={otpCode}
                      onChange={(e) => setOtpCode(e.target.value)}
                      placeholder="123456"
                      className="glass-input text-center text-lg font-mono tracking-widest py-3 max-w-[200px] mx-auto w-full"
                    />
                  </div>

                  <div className="flex gap-3">
                    <button
                      type="button"
                      onClick={() => setRequestStep(1)}
                      className="flex-1 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300 font-semibold text-xs transition-all"
                    >
                      Back to edit
                    </button>
                    <button
                      type="submit"
                      className="flex-1 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-500 border border-indigo-400/20 text-white font-semibold text-xs transition-all shadow-[0_4px_15px_rgba(99,102,241,0.25)]"
                    >
                      Verify & Submit
                    </button>
                  </div>
                </form>
              )}
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
