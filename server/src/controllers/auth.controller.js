const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const prisma = require('../prisma');
const { sendEmail } = require('../utils/email');

const generateToken = (id) => {
  return jwt.sign(
    { id },
    process.env.JWT_SECRET || 'enterprise_ims_jwt_secret_key_2026_super_secure',
    { expiresIn: '30d' }
  );
};

const login = async (req, res) => {
  const { email, password } = req.body;

  if (!email || !password) {
    return res.status(400).json({ error: 'Please provide email and password' });
  }

  try {
    const user = await prisma.user.findUnique({
      where: { email },
    });

    if (!user) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    if (user.status !== 'ACTIVE') {
      return res.status(403).json({ error: 'Your account is deactivated' });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(401).json({ error: 'Invalid email or password' });
    }

    // Log the successful login in AuditLog
    await prisma.auditLog.create({
      data: {
        userId: user.id,
        action: 'LOGIN',
        details: `User ${user.name} (${user.email}) logged in successfully`,
      },
    });

    res.json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const register = async (req, res) => {
  const { email, password, name, role } = req.body;

  if (!email || !password || !name) {
    return res.status(400).json({ error: 'Please fill in all fields (name, email, password)' });
  }

  try {
    const userExists = await prisma.user.findUnique({
      where: { email },
    });

    if (userExists) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        name,
        role: role || 'USER',
        status: 'ACTIVE',
      },
    });

    res.status(201).json({
      id: user.id,
      name: user.name,
      email: user.email,
      role: user.role,
      token: generateToken(user.id),
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const getMe = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
      select: {
        id: true,
        email: true,
        name: true,
        role: true,
        status: true,
        createdAt: true,
      },
    });
    res.json(user);
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

const requestOtp = async (req, res) => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: req.user.id },
    });

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    // Generate 6 digit code
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const expiry = new Date(Date.now() + 10 * 60 * 1000); // 10 mins

    await prisma.user.update({
      where: { id: user.id },
      data: {
        otpCode: otp,
        otpExpires: expiry,
      },
    });

    // Send/Simulate email
    const emailResult = await sendEmail({
      to: user.email,
      subject: 'IMS - Inventory Modification OTP Code',
      text: `Hello ${user.name},\n\nYour OTP security verification code to request an inventory modification is: ${otp}\n\nThis code expires in 10 minutes. If you did not request this, please secure your account.\n\nBest Regards,\nEnterprise IMS Team`,
      html: `<h3>Hello ${user.name},</h3><p>Your OTP security verification code to request an inventory modification is: <strong>${otp}</strong></p><p>This code expires in 10 minutes. If you did not request this, please secure your account.</p><br><p>Best Regards,<br>Enterprise IMS Team</p>`,
    });

    res.json({
      message: 'OTP verification code dispatched successfully',
      simulated: emailResult.simulated,
      // For local development testing, we can expose the OTP in the response,
      // which is incredibly useful for developers to verify the workflow without looking at the backend logs!
      otpCode: emailResult.simulated ? otp : undefined,
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ error: 'Server error' });
  }
};

module.exports = {
  login,
  register,
  getMe,
  requestOtp,
};
