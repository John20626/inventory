const prisma = require('../prisma');

const getReportData = async (req, res) => {
  const { period } = req.query; // daily, weekly, monthly, yearly
  
  try {
    let dateFilter = new Date();
    if (period === 'daily') {
      dateFilter.setHours(0, 0, 0, 0); // start of today
    } else if (period === 'weekly') {
      dateFilter.setDate(dateFilter.getDate() - 7); // last 7 days
    } else if (period === 'monthly') {
      dateFilter.setMonth(dateFilter.getMonth() - 1); // last 30 days
    } else {
      dateFilter.setFullYear(dateFilter.getFullYear() - 1); // last 365 days (yearly / all-time)
    }

    // Get stock movements in date range
    const movements = await prisma.stockMovement.findMany({
      where: {
        createdAt: { gte: dateFilter },
      },
      include: {
        product: {
          include: { category: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });

    // 1. Calculate general stats
    let totalStockInQty = 0;
    let totalStockInWeight = 0;
    let totalStockInBales = 0;

    let totalStockOutQty = 0;
    let totalStockOutWeight = 0;
    let totalStockOutBales = 0;
    let totalSalesVal = 0.0;

    movements.forEach((m) => {
      if (m.type === 'STOCK_IN') {
        totalStockInQty += m.quantity;
        totalStockInWeight += m.weight;
        totalStockInBales += m.bales;
      } else {
        totalStockOutQty += m.quantity;
        totalStockOutWeight += m.weight;
        totalStockOutBales += m.bales;
        totalSalesVal += m.quantity * (m.price || 0);
      }
    });

    // 2. Product-wise breakdown
    const productStats = {};
    movements.forEach((m) => {
      const prodId = m.productId;
      if (!productStats[prodId]) {
        productStats[prodId] = {
          name: m.product.name,
          sku: m.product.sku,
          stockIn: 0,
          stockOut: 0,
          salesVal: 0.0,
        };
      }

      if (m.type === 'STOCK_IN') {
        productStats[prodId].stockIn += m.quantity;
      } else {
        productStats[prodId].stockOut += m.quantity;
        productStats[prodId].salesVal += m.quantity * (m.price || 0);
      }
    });

    // 3. Category-wise breakdown
    const categoryStats = {};
    movements.forEach((m) => {
      const catName = m.product.category.name;
      if (!categoryStats[catName]) {
        categoryStats[catName] = {
          name: catName,
          stockIn: 0,
          stockOut: 0,
          salesVal: 0.0,
        };
      }

      if (m.type === 'STOCK_IN') {
        categoryStats[catName].stockIn += m.quantity;
      } else {
        categoryStats[catName].stockOut += m.quantity;
        categoryStats[catName].salesVal += m.quantity * (m.price || 0);
      }
    });

    // 4. Activity Logs (Recent 5 movements)
    const recentActivities = movements.slice(0, 5).map((m) => ({
      id: m.id,
      productName: m.product.name,
      type: m.type,
      quantity: m.quantity,
      bales: m.bales,
      weight: m.weight,
      createdAt: m.createdAt,
    }));

    res.json({
      period,
      summary: {
        stockIn: {
          quantity: totalStockInQty,
          weight: totalStockInWeight,
          bales: totalStockInBales,
        },
        stockOut: {
          quantity: totalStockOutQty,
          weight: totalStockOutWeight,
          bales: totalStockOutBales,
        },
        totalSales: totalSalesVal,
      },
      productWise: Object.values(productStats),
      categoryWise: Object.values(categoryStats),
      recentActivities,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error generating report data' });
  }
};

const exportReportCsv = async (req, res) => {
  try {
    const movements = await prisma.stockMovement.findMany({
      include: {
        product: { select: { sku: true, name: true } },
        user: { select: { name: true } },
      },
      orderBy: { createdAt: 'desc' },
    });

    // Log the CSV export in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'REPORT_EXPORT',
        details: `Exported transaction report CSV (${movements.length} records)`,
      },
    });

    // Build CSV Headers & Rows
    let csvContent = 'ID,Date,Product,SKU,Type,Quantity,Weight (kg),Bales,Price ($),Total Value ($),Operator,Notes\r\n';
    
    movements.forEach((m) => {
      const dateStr = m.createdAt.toISOString().replace(/T/, ' ').replace(/\..+/, '');
      const notesClean = (m.notes || '').replace(/"/g, '""');
      const val = m.type === 'STOCK_OUT' ? (m.quantity * (m.price || 0)).toFixed(2) : 'N/A';
      const priceStr = m.price !== null ? m.price.toFixed(2) : 'N/A';

      csvContent += `"${m.id}","${dateStr}","${m.product.name}","${m.product.sku}","${m.type}",${m.quantity},${m.weight},${m.bales},"${priceStr}","${val}","${m.user.name}","${notesClean}"\r\n`;
    });

    res.setHeader('Content-Type', 'text/csv');
    res.setHeader('Content-Disposition', 'attachment; filename="inventory-report.csv"');
    res.status(200).send(csvContent);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error exporting CSV' });
  }
};

const getNotifications = async (req, res) => {
  try {
    const notifications = await prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
      take: 20,
    });
    res.json(notifications);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching notifications' });
  }
};

const markNotificationRead = async (req, res) => {
  const { id } = req.params;
  try {
    const updated = await prisma.notification.update({
      where: { id },
      data: { read: true },
    });
    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating notification' });
  }
};

const getAuditLogs = async (req, res) => {
  try {
    const logs = await prisma.auditLog.findMany({
      include: {
        user: { select: { name: true, email: true, role: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 50, // limit to 50 logs
    });
    res.json(logs);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching audit logs' });
  }
};

module.exports = {
  getReportData,
  exportReportCsv,
  getNotifications,
  markNotificationRead,
  getAuditLogs,
};
