const express = require('express');
const {
  getReportData,
  exportReportCsv,
  getNotifications,
  markNotificationRead,
  getAuditLogs,
} = require('../controllers/report.controller');
const { protect, adminOnly } = require('../middleware/auth.middleware');

const router = express.Router();

router.get('/data', protect, getReportData);
router.get('/export-csv', protect, exportReportCsv);
router.get('/notifications', protect, getNotifications);
router.put('/notifications/:id/read', protect, markNotificationRead);
router.get('/audit-logs', protect, adminOnly, getAuditLogs);

module.exports = router;
