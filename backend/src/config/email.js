const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  host:   process.env.EMAIL_HOST   || 'smtp.gmail.com',
  port:   Number(process.env.EMAIL_PORT) || 587,
  secure: process.env.EMAIL_PORT === '465',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS,
  },
});

// ─── Template builders ───────────────────────────────────────────────────────

const templates = {
  welcome: ({ name }) => ({
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#354B3C">Welcome to Kotravai Hamper, ${name}!</h2>
        <p>Your account has been created successfully. Explore 500+ sustainable corporate gifts, build custom hampers, and get AI-powered recommendations.</p>
        <a href="${process.env.FRONTEND_URL}/user/dashboard"
           style="display:inline-block;background:#354B3C;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0;">
          Go to Dashboard
        </a>
      </div>
    `,
  }),

  passwordReset: ({ name, resetUrl, expiryMinutes = 60 }) => ({
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#354B3C">Reset your password</h2>
        <p>Hi ${name},</p>
        <p>We received a request to reset your Kotravai Hamper password. Click below — this link expires in ${expiryMinutes} minutes.</p>
        <a href="${resetUrl}"
           style="display:inline-block;background:#354B3C;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin:16px 0;">
          Reset Password
        </a>
        <p style="color:#74776F;font-size:13px;">If you didn't request this, you can safely ignore it.</p>
      </div>
    `,
  }),

  quotation: ({ customerName, quotationNumber, pricing, validUntil }) => ({
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#354B3C">Quotation ${quotationNumber}</h2>
        <p>Hi ${customerName},</p>
        <p>Please find your quotation attached. It is valid until <strong>${new Date(validUntil).toLocaleDateString('en-IN')}</strong>.</p>
        <table style="width:100%;border-collapse:collapse;margin:16px 0;">
          <tr><td style="padding:8px 0;color:#74776F;">Subtotal</td><td style="text-align:right;">₹${pricing.subtotal.toLocaleString('en-IN')}</td></tr>
          ${pricing.bulkDiscount > 0 ? `<tr><td style="padding:8px 0;color:#74776F;">Bulk Discount</td><td style="text-align:right;color:#16a34a;">-₹${pricing.bulkDiscount.toLocaleString('en-IN')}</td></tr>` : ''}
          <tr><td style="padding:8px 0;color:#74776F;">Shipping</td><td style="text-align:right;">₹${pricing.shipping.toLocaleString('en-IN')}</td></tr>
          <tr><td style="padding:8px 0;color:#74776F;">GST (18%)</td><td style="text-align:right;">₹${pricing.gst.toLocaleString('en-IN')}</td></tr>
          <tr style="font-weight:700;border-top:2px solid #DCE7D7;">
            <td style="padding:12px 0;">Total</td>
            <td style="text-align:right;color:#354B3C;">₹${pricing.total.toLocaleString('en-IN')}</td>
          </tr>
        </table>
        <a href="${process.env.FRONTEND_URL}/user/quotations"
           style="display:inline-block;background:#354B3C;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;">
          View &amp; Accept
        </a>
      </div>
    `,
  }),

  orderConfirmation: ({ customerName, orderNumber, pricing, deliveryDate }) => ({
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#354B3C">Order Confirmed 🎉</h2>
        <p>Hi ${customerName}, your order <strong>${orderNumber}</strong> has been confirmed.</p>
        <p><strong>Order Total:</strong> ₹${pricing.total.toLocaleString('en-IN')}</p>
        ${deliveryDate ? `<p><strong>Expected Delivery:</strong> ${new Date(deliveryDate).toLocaleDateString('en-IN')}</p>` : ''}
        <a href="${process.env.FRONTEND_URL}/user/orders"
           style="display:inline-block;background:#354B3C;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
          Track Order
        </a>
      </div>
    `,
  }),

  orderStatus: ({ customerName, orderNumber, status, message, notes }) => ({
    html: `
      <div style="font-family:Inter,sans-serif;max-width:560px;margin:0 auto;padding:32px;">
        <h2 style="color:#354B3C">Order Update — ${orderNumber}</h2>
        <p>Hi ${customerName},</p>
        <p>${message}</p>
        ${notes ? `<p style="color:#74776F;font-style:italic;">${notes}</p>` : ''}
        <a href="${process.env.FRONTEND_URL}/user/orders"
           style="display:inline-block;background:#354B3C;color:white;padding:12px 24px;border-radius:8px;text-decoration:none;margin-top:16px;">
          View Order
        </a>
      </div>
    `,
  }),
};

/**
 * Send an email using a named template or raw html.
 * @param {object} opts
 * @param {string} opts.to
 * @param {string} opts.subject
 * @param {string} [opts.template]   - key in `templates`
 * @param {object} [opts.data]       - data passed to the template
 * @param {string} [opts.html]       - raw HTML (overrides template)
 */
const sendEmail = async ({ to, subject, template, data, html }) => {
  let body = html;

  if (!body && template && templates[template]) {
    body = templates[template](data || {}).html;
  }

  if (!body) {
    throw new Error(`No HTML body or unknown template: "${template}"`);
  }

  const info = await transporter.sendMail({
    from: process.env.EMAIL_FROM || 'Kotravai Hamper <noreply@kotravaihamper.in>',
    to,
    subject,
    html: body,
  });

  return info;
};

module.exports = { sendEmail, transporter };
