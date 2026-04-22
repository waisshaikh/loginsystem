const nodemailer = require("nodemailer");

/**
 * Creates and returns a configured Nodemailer transporter.
 * Uses credentials from environment variables.
 */
const createTransporter = () => {
  return nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: Number(process.env.EMAIL_PORT) || 587,
    secure: process.env.EMAIL_SECURE === "true", // true for port 465, false for 587
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS,
    },
  });
};

/**
 * Sends a verification email to a newly registered user.
 *
 * @param {string} toEmail   - Recipient email address
 * @param {string} username  - Recipient's display name
 * @param {string} token     - JWT email verification token
 */
const sendVerificationEmail = async (toEmail, username, token) => {
  const transporter = createTransporter();

  // Build the verification URL that the user will click
  const verificationUrl = `${process.env.APP_URL}/api/auth/verify-email?token=${token}`;

  const mailOptions = {
    from: process.env.EMAIL_FROM,
    to: toEmail,
    subject: "Verify Your Email Address",
    // Plain text fallback for email clients that don't render HTML
    text: `Hi ${username},\n\nPlease verify your email by visiting:\n${verificationUrl}\n\nThis link expires in 10 minutes.\n\nIf you didn't create an account, please ignore this email.`,
    // Rich HTML email
    html: `
      <!DOCTYPE html>
      <html>
        <head>
          <meta charset="UTF-8" />
          <style>
            body { font-family: Arial, sans-serif; background: #f4f4f4; margin: 0; padding: 0; }
            .container { max-width: 600px; margin: 40px auto; background: #fff; border-radius: 8px; overflow: hidden; box-shadow: 0 2px 8px rgba(0,0,0,0.1); }
            .header { background: #4F46E5; padding: 32px; text-align: center; }
            .header h1 { color: #fff; margin: 0; font-size: 24px; }
            .body { padding: 32px; color: #333; line-height: 1.6; }
            .button { display: inline-block; margin: 24px 0; padding: 14px 32px; background: #4F46E5; color: #fff; text-decoration: none; border-radius: 6px; font-weight: bold; font-size: 16px; }
            .footer { padding: 16px 32px; background: #f9f9f9; color: #999; font-size: 12px; text-align: center; }
            .url-text { word-break: break-all; color: #4F46E5; font-size: 13px; }
          </style>
        </head>
        <body>
          <div class="container">
            <div class="header">
              <h1>🔐 Verify Your Email</h1>
            </div>
            <div class="body">
              <p>Hi <strong>${username}</strong>,</p>
              <p>Thanks for signing up! Please confirm your email address by clicking the button below.</p>
              <p><strong>⚠️ This link will expire in 10 minutes.</strong></p>
              <a href="${verificationUrl}" class="button">Verify Email Address</a>
              <p>If the button doesn't work, copy and paste this URL into your browser:</p>
              <p class="url-text">${verificationUrl}</p>
            </div>
            <div class="footer">
              If you didn't create an account, you can safely ignore this email.
            </div>
          </div>
        </body>
      </html>
    `,
  };

  // Send the email and return info (message ID etc.)
  const info = await transporter.sendMail(mailOptions);
  console.log(`📧 Verification email sent to ${toEmail} — Message ID: ${info.messageId}`);
  return info;
};

module.exports = { sendVerificationEmail };
