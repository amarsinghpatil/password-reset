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
  const fromEmail = process.env.EMAIL_FROM || 'Password Reset Portal <no-reply@authportal.dev>';

  // Render Free blocks outbound SMTP (ports 25/465/587); use HTTPS email APIs when configured
  if (process.env.BREVO_API_KEY) {
    const senderMatch = fromEmail.match(/^(?:"?([^"<]+)"?\s*)?<([^>]+)>$/);
    const senderName = senderMatch && senderMatch[1] ? senderMatch[1].trim() : 'Password Reset Portal';
    const senderEmail = senderMatch && senderMatch[2] ? senderMatch[2].trim() : fromEmail;

    const response = await fetch('https://api.brevo.com/v3/smtp/email', {
      method: 'POST',
      headers: {
        'accept': 'application/json',
        'api-key': process.env.BREVO_API_KEY,
        'content-type': 'application/json'
      },
      body: JSON.stringify({
        sender: { name: senderName, email: senderEmail },
        to: [{ email: options.email }],
        subject: options.subject,
        textContent: options.message,
        htmlContent: options.html || options.message
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error('Brevo API error (' + response.status + '): ' + errText);
    }

    return await response.json();
  }

  if (process.env.RESEND_API_KEY) {
    const response = await fetch('https://api.resend.com/emails', {
      method: 'POST',
      headers: {
        'Authorization': 'Bearer ' + process.env.RESEND_API_KEY,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        from: fromEmail,
        to: [options.email],
        subject: options.subject,
        text: options.message,
        html: options.html || options.message
      })
    });

    if (!response.ok) {
      const errText = await response.text();
      throw new Error('Resend API error (' + response.status + '): ' + errText);
    }

    return await response.json();
  }

  let transporter;

  // Use configured SMTP server if credentials exist; otherwise use Ethereal test SMTP
  if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {

    transporter = createTransport({
      host: process.env.EMAIL_HOST || 'smtp.gmail.com',
      port: Number(process.env.EMAIL_PORT) || 587,
      secure: false,
      connectionTimeout: 8000,
      greetingTimeout: 8000,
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
      connectionTimeout: 8000,
      greetingTimeout: 8000,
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
