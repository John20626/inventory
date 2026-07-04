require('dotenv').config();
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const reportRoutes = require('./routes/report.routes');

const app = express();
const PORT = process.env.PORT || 5004;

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
app.use('/', reportRoutes);

// Base route
app.get('/', (req, res) => {
  res.json({ message: 'Report Service API is running...' });
});

// 404 Route handler
app.use((req, res, next) => {
  res.status(404).json({ error: 'Route not found in Report Service' });
});

// Global Error Handler
app.use((err, req, res, next) => {
  console.error('[REPORT SERVICE ERROR]', err.stack);
  res.status(500).json({ error: err.message || 'Something went wrong on Report Service' });
});

// Start Server
app.listen(PORT, () => {
  console.log(`==================================================`);
  console.log(`REPORT SERVICE RUNNING ON PORT: http://localhost:${PORT}`);
  console.log(`==================================================`);
});
