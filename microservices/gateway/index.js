require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const { createProxyMiddleware } = require('http-proxy-middleware');

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(morgan('dev'));

// Define target ports for each service
const SERVICES = {
  auth: process.env.AUTH_SERVICE_URL || 'http://localhost:5001',
  inventory: process.env.INVENTORY_SERVICE_URL || 'http://localhost:5002',
  editRequests: process.env.EDIT_REQUEST_SERVICE_URL || 'http://localhost:5003',
  reports: process.env.REPORT_SERVICE_URL || 'http://localhost:5004'
};

// Route proxies
app.use('/api/auth', createProxyMiddleware({
  target: SERVICES.auth,
  changeOrigin: true,
}));

app.use('/api/inventory', createProxyMiddleware({
  target: SERVICES.inventory,
  changeOrigin: true,
}));

app.use('/api/edit-requests', createProxyMiddleware({
  target: SERVICES.editRequests,
  changeOrigin: true,
}));

app.use('/api/reports', createProxyMiddleware({
  target: SERVICES.reports,
  changeOrigin: true,
}));

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Enterprise Inventory Management System API Gateway is running...' });
});

// Start Gateway
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`API GATEWAY RUNNING ON PORT: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
