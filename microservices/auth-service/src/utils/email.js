const nodemailer = require('nodemailer');

const sendEmail = async ({ to, subject, text, html }) => {
  // If SMTP variables are missing, fallback to console log simulation
  const hasSmtpConfig = process.env.SMTP_HOST && process.env.SMTP_USER && process.env.SMTP_PASS;

  console.log('==================================================');
  console.log(`[EMAIL SIMULATOR] Dispatching email to: ${to}`);
  console.log(`[EMAIL SIMULATOR] Subject: ${subject}`);
  console.log(`[EMAIL SIMULATOR] Content: ${text}`);
  console.log('==================================================');

  if (!hasSmtpConfig) {
    console.log('[EMAIL SIMULATOR] Skipping actual mail delivery. (SMTP credentials not configured)');
    return { simulated: true, success: true };
  }

  try {
    const transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT || '587'),
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    });

    const info = await transporter.sendMail({
      from: process.env.SMTP_FROM || 'no-reply@enterprise-ims.com',
      to,
      subject,
      text,
      html,
    });

    console.log(`[EMAIL DISPATCH] Email sent successfully: ${info.messageId}`);
    return { simulated: false, success: true, messageId: info.messageId };
  } catch (error) {
    console.error('[EMAIL ERROR] Failed to send email via SMTP, fallback to simulator:', error.message);
    return { simulated: true, success: false, error: error.message };
  }
};

module.exports = {
  sendEmail,
};
