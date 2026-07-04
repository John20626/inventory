require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const inventoryRoutes = require('./routes/inventory.routes');

const app = express();
const PORT = process.env.PORT || 5002;

// Middleware
app.use(cors({
  origin: '*',
  methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS', 'PATCH'],
  allowedHeaders: ['Content-Type', 'Authorization'],
}));
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/', inventoryRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Inventory Service API is running...' });
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Route not found in Inventory Service' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[INVENTORY SERVICE ERROR]', err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong on Inventory Service' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`INVENTORY SERVICE RUNNING ON PORT: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
