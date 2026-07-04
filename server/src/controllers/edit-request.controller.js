const prisma = require('../prisma');
const { sendEmail } = require('../utils/email');

const createRequest = async (req, res) => {
  const { productId, targetField, newStock, newWeight, newBales, reason } = req.body;

  if (!productId || !targetField || !reason) {
    return res.status(400).json({ error: 'productId, targetField, and reason are required' });
  }

  try {
    const product = await prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      return res.status(404).json({ error: 'Product not found' });
    }

    // Generate 6-digit OTP code for authorization
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes expiry

    // Save OTP to the requester profile
    await prisma.user.update({
      where: { id: req.user.id },
      data: {
        otpCode: otp,
        otpExpires: expiry,
      },
    });

    // Create draft request (otpVerified: false)
    const request = await prisma.editRequest.create({
      data: {
        productId,
        userId: req.user.id,
        targetField,
        oldStock: product.currentStock,
        newStock: newStock !== undefined ? parseInt(newStock) : product.currentStock,
        oldWeight: product.weight,
        newWeight: newWeight !== undefined ? parseFloat(newWeight) : product.weight,
        oldBales: product.bales,
        newBales: newBales !== undefined ? parseInt(newBales) : product.bales,
        reason,
        otpVerified: false,
        status: 'PENDING',
      },
    });

    // Dispatch OTP verification email
    const emailResult = await sendEmail({
      to: req.user.email,
      subject: 'IMS - Verification OTP for Inventory Edit Request',
      text: `Hello ${req.user.name},\n\nYour OTP security verification code to authorize inventory edit request #${request.id.slice(0, 8)} is: ${otp}\n\nEnter this code in the app to submit your request for Admin review.\n\nBest Regards,\nEnterprise IMS Team`,
      html: `<h3>Hello ${req.user.name},</h3><p>Your OTP security verification code to authorize inventory edit request <strong>#${request.id.slice(0, 8)}</strong> is: <strong>${otp}</strong></p><p>Enter this code in the app to submit your request for Admin review.</p><br><p>Best Regards,<br>Enterprise IMS Team</p>`,
    });

    res.status(201).json({
      message: 'Draft request created. OTP sent to email.',
      requestId: request.id,
      simulated: emailResult.simulated,
      otpCode: emailResult.simulated ? otp : undefined, // expose code in local dev simulation
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error creating request' });
  }
};

const verifyRequestOtp = async (req, res) => {
  const { id } = req.params; // request ID
  const { otp } = req.body;

  if (!otp) {
    return res.status(400).json({ error: 'Verification OTP is required' });
  }

  try {
    const request = await prisma.editRequest.findUnique({
      where: { id },
      include: { user: true, product: true },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.userId !== req.user.id) {
      return res.status(403).json({ error: 'Unauthorized to verify this request' });
    }

    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user.otpCode || user.otpCode !== otp) {
      return res.status(400).json({ error: 'Invalid verification OTP' });
    }

    if (new Date() > new Date(user.otpExpires)) {
      return res.status(400).json({ error: 'OTP code has expired. Please request a new one.' });
    }

    // Update request state to verified
    await prisma.$transaction([
      prisma.editRequest.update({
        where: { id },
        data: { otpVerified: true },
      }),
      // Clear OTP on user record
      prisma.user.update({
        where: { id: req.user.id },
        data: { otpCode: null, otpExpires: null },
      }),
      // Trigger notification for admins
      prisma.notification.create({
        data: {
          title: 'New Modification Request',
          message: `${user.name} submitted an edit request for ${request.product.name} (SKU: ${request.product.sku}) pending review.`,
          type: 'REQUEST',
        },
      }),
      // Audit log entry
      prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'REQUEST_CREATE',
          details: `Submitted inventory edit request for ${request.product.name} (ID: ${request.id.slice(0, 8)}) verified with OTP.`,
        },
      }),
    ]);

    res.json({ message: 'Request verified successfully. Sent to Admin Review.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error verifying request' });
  }
};

const getRequests = async (req, res) => {
  try {
    let requests;
    if (req.user.role === 'ADMIN') {
      requests = await prisma.editRequest.findMany({
        include: {
          product: true,
          user: { select: { name: true, email: true } },
          admin: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    } else {
      requests = await prisma.editRequest.findMany({
        where: { userId: req.user.id },
        include: {
          product: true,
          user: { select: { name: true, email: true } },
          admin: { select: { name: true } },
        },
        orderBy: { createdAt: 'desc' },
      });
    }

    res.json(requests);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching requests' });
  }
};

const getRequestById = async (req, res) => {
  const { id } = req.params;

  try {
    const request = await prisma.editRequest.findUnique({
      where: { id },
      include: {
        product: true,
        user: { select: { name: true, email: true } },
        admin: { select: { name: true } },
      },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (req.user.role !== 'ADMIN' && request.userId !== req.user.id) {
      return res.status(403).json({ error: 'Access denied' });
    }

    res.json(request);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error fetching request details' });
  }
};

const approveRequest = async (req, res) => {
  const { id } = req.params;
  const { decisionNotes } = req.body;

  try {
    const request = await prisma.editRequest.findUnique({
      where: { id },
      include: { product: true, user: true },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: `Request has already been processed: ${request.status}` });
    }

    if (!request.otpVerified) {
      return res.status(400).json({ error: 'Cannot approve request: user OTP verification is pending.' });
    }

    // Execute approval transaction
    await prisma.$transaction(async (tx) => {
      // 1. Update status
      await tx.editRequest.update({
        where: { id },
        data: {
          status: 'APPROVED',
          adminId: req.user.id,
          decisionNotes,
        },
      });

      // 2. Calculate stock differences to log a correction movement
      const stockDelta = request.newStock - request.oldStock;
      const weightDelta = request.newWeight - request.oldWeight;
      const baleDelta = request.newBales - request.oldBales;

      if (stockDelta !== 0 || weightDelta !== 0 || baleDelta !== 0) {
        // Log movement
        await tx.stockMovement.create({
          data: {
            productId: request.productId,
            type: stockDelta >= 0 ? 'STOCK_IN' : 'STOCK_OUT',
            quantity: Math.abs(stockDelta),
            weight: Math.abs(weightDelta),
            bales: Math.abs(baleDelta),
            notes: `Inventory Correction Approval. Request ID: #${request.id.slice(0, 8)}. Reason: ${request.reason}`,
            userId: request.userId, // recorded under the original requester's action
          },
        });

        // 3. Apply changes directly to product stock counts
        await tx.product.update({
          where: { id: request.productId },
          data: {
            currentStock: request.newStock,
            weight: request.newWeight,
            bales: request.newBales,
          },
        });
      }

      // 4. Create user notification
      await tx.notification.create({
        data: {
          title: 'Modification Approved',
          message: `Your edit request for ${request.product.name} (ID: #${request.id.slice(0, 8)}) was approved. Inventory updated.`,
          type: 'INFO',
        },
      });

      // 5. Create Audit log
      await tx.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'REQUEST_APPROVE',
          details: `Approved edit request #${request.id.slice(0, 8)} for product ${request.product.name} (Stock change: ${request.oldStock} -> ${request.newStock})`,
        },
      });
    });

    res.json({ message: 'Request approved and inventory successfully updated.' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error during request approval transaction' });
  }
};

const rejectRequest = async (req, res) => {
  const { id } = req.params;
  const { decisionNotes } = req.body;

  try {
    const request = await prisma.editRequest.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!request) {
      return res.status(404).json({ error: 'Request not found' });
    }

    if (request.status !== 'PENDING') {
      return res.status(400).json({ error: `Request has already been processed: ${request.status}` });
    }

    await prisma.$transaction([
      prisma.editRequest.update({
        where: { id },
        data: {
          status: 'REJECTED',
          adminId: req.user.id,
          decisionNotes,
        },
      }),
      prisma.notification.create({
        data: {
          title: 'Modification Rejected',
          message: `Your edit request for ${request.product.name} (ID: #${request.id.slice(0, 8)}) was rejected. Notes: ${decisionNotes || 'None'}`,
          type: 'INFO',
        },
      }),
      prisma.auditLog.create({
        data: {
          userId: req.user.id,
          action: 'REQUEST_REJECT',
          details: `Rejected edit request #${request.id.slice(0, 8)} for product ${request.product.name}`,
        },
      }),
    ]);

    res.json({ message: 'Request rejected successfully' });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error rejecting request' });
  }
};

module.exports = {
  createRequest,
  verifyRequestOtp,
  getRequests,
  getRequestById,
  approveRequest,
  rejectRequest,
};
