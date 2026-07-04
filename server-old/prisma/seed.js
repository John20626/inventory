const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('Seeding SQLite database...');

  // 1. Clear database
  await prisma.auditLog.deleteMany();
  await prisma.notification.deleteMany();
  await prisma.oTP.deleteMany();
  await prisma.editRequest.deleteMany();
  await prisma.stockIn.deleteMany();
  await prisma.stockOut.deleteMany();
  await prisma.sale.deleteMany();
  await prisma.inventory.deleteMany();
  await prisma.product.deleteMany();
  await prisma.supplier.deleteMany();
  await prisma.category.deleteMany();
  await prisma.user.deleteMany();
  await prisma.role.deleteMany();

  // 2. Seed Roles
  const adminRole = await prisma.role.create({
    data: { name: 'ADMIN', description: 'System Administrator - Full Access' },
  });
  const managerRole = await prisma.role.create({
    data: { name: 'MANAGER', description: 'Warehouse Manager - Reports and Approvals' },
  });
  const staffRole = await prisma.role.create({
    data: { name: 'STAFF', description: 'Warehouse Staff - Operations and Intake/Sales' },
  });
  console.log('Roles seeded.');

  // 3. Seed Users
  const adminPassword = await bcrypt.hash('Admin@123', 10);
  const userPassword = await bcrypt.hash('User@123', 10);

  const adminUser = await prisma.user.create({
    data: {
      name: 'Nithin Joshva',
      email: 'admin@enterprise.com',
      password: adminPassword,
      roleId: adminRole.id,
      status: 'ACTIVE',
    },
  });

  const staffUser = await prisma.user.create({
    data: {
      name: 'Staff Operator',
      email: 'user@enterprise.com',
      password: userPassword,
      roleId: staffRole.id,
      status: 'ACTIVE',
    },
  });
  console.log('Users seeded.');

  // 4. Seed Categories
  const cottonCat = await prisma.category.create({
    data: { name: 'Cotton Yarn', description: 'Natural cotton fibres and yarn products' },
  });
  const syntheticCat = await prisma.category.create({
    data: { name: 'Synthetic Fiber', description: 'Polyester, nylon, and synthetic textile blends' },
  });
  console.log('Categories seeded.');

  // 5. Seed Suppliers
  const rawSupplier = await prisma.supplier.create({
    data: {
      name: 'TexGlobal Logistics',
      email: 'logistics@texglobal.com',
      phone: '+1-555-9010',
      address: '789 Logistics Way, Charlotte, NC',
    },
  });
  console.log('Suppliers seeded.');

  // 6. Seed Products and Inventory
  const yarnProduct = await prisma.product.create({
    data: {
      sku: 'SKU-COT-001',
      name: 'Cotton Yarn Fine',
      description: 'Ne 30/1 combed ring-spun fine weaving yarn',
      categoryId: cottonCat.id,
      supplierId: rawSupplier.id,
      price: 15.5,
    },
  });

  const syntheticProduct = await prisma.product.create({
    data: {
      sku: 'SKU-SYN-002',
      name: 'Polyester Filament 150D',
      description: 'High tenacity texturized filament yarn',
      categoryId: syntheticCat.id,
      supplierId: rawSupplier.id,
      price: 12.0,
    },
  });

  // Seed inventories (One-to-One relations)
  await prisma.inventory.create({
    data: {
      productId: yarnProduct.id,
      currentStock: 150,
      weight: 7500.0,
      bales: 150,
      minStock: 10,
    },
  });

  await prisma.inventory.create({
    data: {
      productId: syntheticProduct.id,
      currentStock: 80,
      weight: 4000.0,
      bales: 80,
      minStock: 15,
    },
  });

  console.log('Products & Inventory seeded successfully.');
  console.log('Seed Complete. Operator logins:');
  console.log('Admin: admin@enterprise.com / Admin@123');
  console.log('Staff: user@enterprise.com / User@123');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
