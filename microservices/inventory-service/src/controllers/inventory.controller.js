const prisma = require('../prisma');

// ==========================================
// PRODUCTS CRUD
// ==========================================

const getProducts = async (req, res) => {
  const { search, categoryId, status } = req.query;

  try {
    let whereClause = {};

    if (search) {
      whereClause.OR = [
        { name: { contains: search } },
        { sku: { contains: search } },
      ];
    }

    if (categoryId) {
      whereClause.categoryId = categoryId;
    }

    let products = await prisma.product.findMany({
      where: whereClause,
      include: {
        category: true,
        supplier: true,
      },
      orderBy: { name: 'asc' },
    });

    if (status) {
      if (status === 'LOW_STOCK') {
        products = products.filter((p) => p.currentStock > 0 && p.currentStock <= p.minStock);
      } else if (status === 'OUT_OF_STOCK') {
        products = products.filter((p) => p.currentStock === 0);
      } else if (status === 'IN_STOCK') {
        products = products.filter((p) => p.currentStock > p.minStock);
      }
    }

    res.json(products);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching products' });
  }
};

const getProductById = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({
      where: { id },
      include: {
        category: true,
        supplier: true,
        movements: {
          include: {
            user: { select: { name: true } },
          },
          orderBy: { createdAt: 'desc' },
          take: 10, // Only take the last 10 movements for preview
        },
      },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    res.json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching product' });
  }
};

const createProduct = async (req, res) => {
  const { sku, name, description, categoryId, supplierId, minStock, price, currentStock, weight, bales } = req.body;

  if (!sku || !name || !categoryId || !supplierId) {
    return res.status(400).json({ error: 'sku, name, categoryId, and supplierId are required' });
  }

  try {
    const skuExists = await prisma.product.findUnique({
      where: { sku },
    });

    if (skuExists) {
      return res.status(400).json({ error: 'Product SKU already exists' });
    }

    const product = await prisma.product.create({
      data: {
        sku,
        name,
        description,
        categoryId,
        supplierId,
        minStock: minStock ? parseInt(minStock) : 5,
        price: price ? parseFloat(price) : 0.0,
        currentStock: currentStock ? parseInt(currentStock) : 0,
        weight: weight ? parseFloat(weight) : 0.0,
        bales: bales ? parseInt(bales) : 0,
      },
    });

    // Record initial stock movement if currentStock > 0
    if (product.currentStock > 0) {
      await prisma.stockMovement.create({
        data: {
          productId: product.id,
          type: 'STOCK_IN',
          quantity: product.currentStock,
          weight: product.weight,
          bales: product.bales,
          supplierId: product.supplierId,
          notes: 'Initial stock setup on product creation',
          userId: req.user.id,
        },
      });
    }

    // Log in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'PRODUCT_CREATE',
        details: `Created product: ${product.name} (${product.sku}), initial stock: ${product.currentStock}`,
      },
    });

    res.status(201).json(product);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating product' });
  }
};

const updateProduct = async (req, res) => {
  const { id } = req.params;
  const { name, description, categoryId, supplierId, minStock, price } = req.body;

  try {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const updatedProduct = await prisma.product.update({
      where: { id },
      data: {
        name: name || product.name,
        description: description !== undefined ? description : product.description,
        categoryId: categoryId || product.categoryId,
        supplierId: supplierId || product.supplierId,
        minStock: minStock !== undefined ? parseInt(minStock) : product.minStock,
        price: price !== undefined ? parseFloat(price) : product.price,
      },
    });

    // Log in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'PRODUCT_UPDATE',
        details: `Updated product details: ${updatedProduct.name} (${updatedProduct.sku})`,
      },
    });

    res.json(updatedProduct);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating product' });
  }
};

const deleteProduct = async (req, res) => {
  const { id } = req.params;

  try {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    await prisma.product.delete({
      where: { id },
    });

    // Log in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'PRODUCT_DELETE',
        details: `Deleted product: ${product.name} (${product.sku})`,
      },
    });

    res.json({ message: 'Product deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error deleting product. Product might have dependent transactions.' });
  }
};

// ==========================================
// STOCK OPERATIONS (IN/OUT)
// ==========================================

const stockIn = async (req, res) => {
  const { id } = req.params; // product ID
  const { quantity, weight, bales, supplierId, notes } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer' });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    const finalWeight = weight ? parseFloat(weight) : 0;
    const finalBales = bales ? parseInt(bales) : 0;

    // Use transaction to ensure both movement log and product table update
    const result = await prisma.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: {
          productId: product.id,
          type: 'STOCK_IN',
          quantity: parseInt(quantity),
          weight: finalWeight,
          bales: finalBales,
          supplierId: supplierId || product.supplierId,
          notes,
          userId: req.user.id,
        },
      });

      const updatedProduct = await tx.product.update({
        where: { id: product.id },
        data: {
          currentStock: { increment: parseInt(quantity) },
          weight: { increment: finalWeight },
          bales: { increment: finalBales },
        },
      });

      return { movement, updatedProduct };
    });

    // Log in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'STOCK_IN',
        details: `Stock In: Added ${quantity} units (${finalBales} bales, ${finalWeight} kg) to product ${product.name} (${product.sku})`,
      },
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during stock in' });
  }
};

const stockOut = async (req, res) => {
  const { id } = req.params; // product ID
  const { quantity, weight, bales, customer, price, notes } = req.body;

  if (!quantity || quantity <= 0) {
    return res.status(400).json({ error: 'Quantity must be a positive integer' });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    if (product.currentStock < quantity) {
      return res.status(400).json({
        error: `Insufficient stock. Requested: ${quantity}, Available: ${product.currentStock}`,
      });
    }

    const finalWeight = weight ? parseFloat(weight) : 0;
    const finalBales = bales ? parseInt(bales) : 0;
    const salesPrice = price ? parseFloat(price) : product.price;

    if (product.weight < finalWeight) {
      return res.status(400).json({
        error: `Insufficient stock weight. Requested: ${finalWeight} kg, Available: ${product.weight} kg`,
      });
    }

    if (product.bales < finalBales) {
      return res.status(400).json({
        error: `Insufficient stock bales. Requested: ${finalBales} bales, Available: ${product.bales} bales`,
      });
    }

    // Use transaction
    const result = await prisma.$transaction(async (tx) => {
      const movement = await tx.stockMovement.create({
        data: {
          productId: product.id,
          type: 'STOCK_OUT',
          quantity: parseInt(quantity),
          weight: finalWeight,
          bales: finalBales,
          customer,
          price: salesPrice,
          notes,
          userId: req.user.id,
        },
      });

      const updatedProduct = await tx.product.update({
        where: { id: product.id },
        data: {
          currentStock: { decrement: parseInt(quantity) },
          weight: { decrement: finalWeight },
          bales: { decrement: finalBales },
        },
      });

      return { movement, updatedProduct };
    });

    // Check for Low Stock trigger
    if (result.updatedProduct.currentStock <= result.updatedProduct.minStock) {
      await prisma.notification.create({
        data: {
          title: 'Low Stock Alert',
          message: `Product "${product.name}" (${product.sku}) is running low: ${result.updatedProduct.currentStock} remaining (threshold: ${product.minStock}).`,
          type: 'WARNING',
        },
      });
    }

    // Log in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'STOCK_OUT',
        details: `Stock Out / Sale: Dispatched ${quantity} units (${finalBales} bales, ${finalWeight} kg) for product ${product.name} (${product.sku}), Customer: ${customer || 'Unknown'}`,
      },
    });

    res.json(result);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during stock out' });
  }
};

// ==========================================
// CATEGORIES CRUD
// ==========================================

const getCategories = async (req, res) => {
  try {
    const categories = await prisma.category.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });
    res.json(categories);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching categories' });
  }
};

const createCategory = async (req, res) => {
  const { name, description } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Category name is required' });
  }

  try {
    const exists = await prisma.category.findUnique({ where: { name } });
    if (exists) {
      return res.status(400).json({ error: 'Category name already exists' });
    }

    const category = await prisma.category.create({
      data: { name, description },
    });

    res.status(201).json(category);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating category' });
  }
};

const updateCategory = async (req, res) => {
  const { id } = req.params;
  const { name, description } = req.body;

  try {
    const category = await prisma.category.findUnique({ where: { id } });
    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    const updated = await prisma.category.update({
      where: { id },
      data: {
        name: name || category.name,
        description: description !== undefined ? description : category.description,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating category' });
  }
};

const deleteCategory = async (req, res) => {
  const { id } = req.params;

  try {
    const category = await prisma.category.findUnique({
      where: { id },
      include: { products: true },
    });

    if (!category) {
      return res.status(404).json({ error: 'Category not found' });
    }

    if (category.products.length > 0) {
      return res.status(400).json({
        error: `Cannot delete category because it contains ${category.products.length} products. Reassign these products first.`,
      });
    }

    await prisma.category.delete({ where: { id } });
    res.json({ message: 'Category deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error deleting category' });
  }
};

// ==========================================
// SUPPLIERS CRUD
// ==========================================

const getSuppliers = async (req, res) => {
  try {
    const suppliers = await prisma.supplier.findMany({
      include: {
        _count: { select: { products: true } },
      },
      orderBy: { name: 'asc' },
    });
    res.json(suppliers);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching suppliers' });
  }
};

const createSupplier = async (req, res) => {
  const { name, email, phone, address } = req.body;

  if (!name) {
    return res.status(400).json({ error: 'Supplier name is required' });
  }

  try {
    const exists = await prisma.supplier.findUnique({ where: { name } });
    if (exists) {
      return res.status(400).json({ error: 'Supplier name already exists' });
    }

    const supplier = await prisma.supplier.create({
      data: { name, email, phone, address },
    });

    res.status(201).json(supplier);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating supplier' });
  }
};

const updateSupplier = async (req, res) => {
  const { id } = req.params;
  const { name, email, phone, address } = req.body;

  try {
    const supplier = await prisma.supplier.findUnique({ where: { id } });
    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    const updated = await prisma.supplier.update({
      where: { id },
      data: {
        name: name || supplier.name,
        email: email !== undefined ? email : supplier.email,
        phone: phone !== undefined ? phone : supplier.phone,
        address: address !== undefined ? address : supplier.address,
      },
    });

    res.json(updated);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error updating supplier' });
  }
};

const deleteSupplier = async (req, res) => {
  const { id } = req.params;

  try {
    const supplier = await prisma.supplier.findUnique({
      where: { id },
      include: { products: true },
    });

    if (!supplier) {
      return res.status(404).json({ error: 'Supplier not found' });
    }

    if (supplier.products.length > 0) {
      return res.status(400).json({
        error: `Cannot delete supplier because they supply ${supplier.products.length} products. Reassign these products first.`,
      });
    }

    await prisma.supplier.delete({ where: { id } });
    res.json({ message: 'Supplier deleted successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error deleting supplier' });
  }
};

module.exports = {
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
};
