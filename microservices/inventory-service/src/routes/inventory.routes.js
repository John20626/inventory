const express = require('express');
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  stockIn,
  stockOut,
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
  getSuppliers,
  createSupplier,
  updateSupplier,
  deleteSupplier,
} = require('../controllers/inventory.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

const router = express.Router();

// Products
router.get('/products', protect, getProducts);
router.get('/products/:id', protect, getProductById);
router.post('/products', protect, adminOnly, createProduct);
router.put('/products/:id', protect, adminOnly, updateProduct);
router.delete('/products/:id', protect, adminOnly, deleteProduct);

// Stocking
router.post('/products/:id/stock-in', protect, stockIn);
router.post('/products/:id/stock-out', protect, stockOut);

// Categories
router.get('/categories', protect, getCategories);
router.post('/categories', protect, adminOnly, createCategory);
router.put('/categories/:id', protect, adminOnly, updateCategory);
router.delete('/categories/:id', protect, adminOnly, deleteCategory);

// Suppliers
router.get('/suppliers', protect, getSuppliers);
router.post('/suppliers', protect, adminOnly, createSupplier);
router.put('/suppliers/:id', protect, adminOnly, updateSupplier);
router.delete('/suppliers/:id', protect, adminOnly, deleteSupplier);

module.exports = router;
