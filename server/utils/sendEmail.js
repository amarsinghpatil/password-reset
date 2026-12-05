const { createTransport, createTestAccount, getTestMessageUrl } = require('nodemailer');

/**
 * Send an email using configured SMTP credentials, or fall back to an
 * ephemeral Ethereal test account in development when credentials are unset.
 * @param {Object} options
 * @param {string} options.email - Recipient email address
 * @param {string} options.subject - Email subject line
 * @param {string} options.message - Plain-text email body
 * @param {string} [options.html] - Optional HTML email body
 * @returns {Promise<Object>} Nodemailer sendMail info object
 */
async function sendEmail(options) {

  let transporter;

  // Use configured SMTP server if credentials exist; otherwise use Ethereal test SMTP
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {

    transporter = createTransport({
      
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS
      }
    });

  } else {

    const testAccount = await createTestAccount();
    transporter = createTransport({
      host: 'smtp.ethereal.email',
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass
      }
    });
  }

  const mailOptions = {

    from: process.env.EMAIL_FROM || '"Password Reset Portal" <no-reply@authportal.dev>',
    to: options.email,
    subject: options.subject,
    text: options.message,
    html: options.html
  };

  const info = await transporter.sendMail(mailOptions);
  const previewUrl = getTestMessageUrl(info);

  // Log Ethereal preview URL so developers can inspect reset emails locally
  if (previewUrl) {
    console.log('Ethereal Email Preview URL:', previewUrl);
  }

  return info;
}

module.exports = sendEmail;
