const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding database...');

  // Clean database
  await prisma.notification.deleteMany();
  await prisma.auditLog.deleteMany();
  await prisma.editRequest.deleteMany();
  await prisma.stockMovement.deleteMany();
  await prisma.product.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();

  // Create Users
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  const admin = await prisma.user.create({
    data: {
      email: 'admin@enterprise.com',
      password: adminPassword,
      name: 'Nithin Joshva (Admin)',
      role: 'ADMIN',
      status: 'ACTIVE',
    },
  });

  const user = await prisma.user.create({
    data: {
      email: 'user@enterprise.com',
      password: userPassword,
      name: 'Staff Member',
      role: 'USER',
      status: 'ACTIVE',
    },
  });

  console.log('Users created:');
  console.log(`- Admin: admin@enterprise.com / Admin@123`);
  console.log(`- User: user@enterprise.com / User@123`);

  // Create Categories
  const catTextiles = await prisma.category.create({
    data: { name: 'Textiles', description: 'Woven and knitted fabrics' },
  });

  const catYarn = await prisma.category.create({
    data: { name: 'Raw Yarn', description: 'Spinning yarn and fiber materials' },
  });

  const catPackaging = await prisma.category.create({
    data: { name: 'Packaging', description: 'Bags, boxes, and shipping materials' },
  });

  // Create Suppliers
  const supAlpha = await prisma.supplier.create({
    data: {
      name: 'Alpha Fabrics Ltd',
      email: 'sales@alphafabrics.com',
      phone: '+1-555-0199',
      address: '100 Industrial Parkway, Zone A',
    },
  });

  const supGlobal = await prisma.supplier.create({
    data: {
      name: 'Global Yarn Distributors',
      email: 'info@globalyarn.com',
      phone: '+1-555-0244',
      address: '45 Spinning Lane, Textile Hub',
    },
  });

  // Create Products
  const prodCotton = await prisma.product.create({
    data: {
      sku: 'PROD-COT-001',
      name: 'Cotton Yarn Fine',
      description: '100% organic cotton combed yarn, 30s count',
      categoryId: catYarn.id,
      supplierId: supGlobal.id,
      currentStock: 150,
      weight: 7500.0, // 7500 kg total
      bales: 150,     // 150 bales (50kg each)
      minStock: 20,
      price: 12.5,
    },
  });

  const prodPoly = await prisma.product.create({
    data: {
      sku: 'PROD-POLY-002',
      name: 'Polyester Fabric Blue',
      description: 'Heavy duty blue polyester fabric rolls, water-resistant',
      categoryId: catTextiles.id,
      supplierId: supAlpha.id,
      currentStock: 80,
      weight: 4000.0, // 4000 kg total
      bales: 80,      // 80 rolls/bales
      minStock: 15,
      price: 18.2,
    },
  });

  const prodSilk = await prisma.product.create({
    data: {
      sku: 'PROD-SILK-003',
      name: 'Silk Bales Premium',
      description: 'Raw premium mulberry silk bales, raw grade A',
      categoryId: catTextiles.id,
      supplierId: supAlpha.id,
      currentStock: 3,
      weight: 150.0,
      bales: 3,
      minStock: 5, // Under min stock trigger!
      price: 145.0,
    },
  });

  console.log('Products created.');

  // Create Stock Movements
  await prisma.stockMovement.create({
    data: {
      productId: prodCotton.id,
      type: 'STOCK_IN',
      quantity: 150,
      weight: 7500.0,
      bales: 150,
      supplierId: supGlobal.id,
      notes: 'Initial stock intake from Global Yarn',
      userId: admin.id,
    },
  });

  await prisma.stockMovement.create({
    data: {
      productId: prodPoly.id,
      type: 'STOCK_IN',
      quantity: 80,
      weight: 4000.0,
      bales: 80,
      supplierId: supAlpha.id,
      notes: 'Initial stock intake from Alpha Fabrics',
      userId: admin.id,
    },
  });

  await prisma.stockMovement.create({
    data: {
      productId: prodSilk.id,
      type: 'STOCK_IN',
      quantity: 3,
      weight: 150.0,
      supplierId: supAlpha.id,
      notes: 'Emergency purchase of raw silk',
      userId: admin.id,
      bales: 3,
    },
  });

  // Create Notifications
  await prisma.notification.create({
    data: {
      title: 'Low Stock Alert',
      message: 'Product "Silk Bales Premium" is running low (3 bales remaining, minimum threshold: 5).',
      type: 'WARNING',
      read: false,
    },
  });

  // Create Audit Logs
  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'LOGIN',
      details: 'Administrator logged in successfully',
    },
  });

  await prisma.auditLog.create({
    data: {
      userId: admin.id,
      action: 'PRODUCT_CREATE',
      details: 'Created products: Cotton Yarn, Polyester Fabric, Silk Bales',
    },
  });

  console.log('Database seeded successfully.');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
