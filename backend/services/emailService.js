const { sendEmail } = require('../utils/resendClient');

/**
 * Send a 6-digit password reset code.
 */
async function sendPasswordResetCode({ to, name, code, expiresMinutes = 15 }) {
  const html = `
    <div style="font-family: system-ui, -apple-system, sans-serif; background: #0a0a1a; padding: 40px 20px;">
      <div style="max-width: 520px; margin: 0 auto; background: linear-gradient(160deg, #1a1035, #0f0f23); border: 1px solid rgba(168,85,247,0.25); border-radius: 24px; padding: 40px 32px; color: #fff;">
        <h1 style="margin: 0 0 8px; font-size: 22px; font-weight: 900; background: linear-gradient(90deg,#a855f7,#06b6d4); -webkit-background-clip: text; background-clip: text; color: transparent;">obliXel Academy</h1>
        <p style="color: #9ca3af; font-size: 13px; margin: 0 0 24px;">Password Reset Code</p>

        <p style="font-size: 15px; margin: 0 0 16px;">Hi ${name || 'there'},</p>
        <p style="font-size: 14px; color: #d1d5db; margin: 0 0 24px;">
          You requested a password reset. Use the code below to set a new password.
        </p>

        <div style="background: rgba(168,85,247,0.12); border: 1px solid rgba(168,85,247,0.4); border-radius: 16px; padding: 24px; text-align: center; margin: 0 0 24px;">
          <p style="margin: 0 0 8px; font-size: 11px; color: #9ca3af; letter-spacing: 2px; text-transform: uppercase;">Your Code</p>
          <p style="margin: 0; font-size: 38px; font-weight: 900; letter-spacing: 12px; color: #06b6d4; font-family: monospace;">${code}</p>
        </div>

        <p style="font-size: 13px; color: #9ca3af; margin: 0 0 24px;">
          ⏱ This code expires in <strong style="color: #fff;">${expiresMinutes} minutes</strong>.
        </p>

        <p style="font-size: 12px; color: #6b7280; margin: 24px 0 0; border-top: 1px solid rgba(255,255,255,0.08); padding-top: 16px;">
          If you didn't request this, ignore this email. Your password won't change.
        </p>
      </div>
    </div>
  `;

  const text = `obliXel Academy — Password Reset\n\nHi ${name || 'there'},\n\nYour reset code is: ${code}\n\nExpires in ${expiresMinutes} minutes.\n\nIf you didn't request this, ignore this email.`;

  return sendEmail({
    to,
    subject: `${code} is your obliXel password reset code`,
    html,
    text
  });
}

module.exports = { sendPasswordResetCode, sendLibraryBook };
/**
 * Send a library book PDF as email attachment.
 * __sendLibraryBook
 */
async function sendLibraryBook(opts) {
  var to = opts.to, name = opts.name, bookTitle = opts.bookTitle, bookAuthor = opts.bookAuthor;
  var pdfBuffer = opts.pdfBuffer, fileName = opts.fileName, amount = opts.amount, purchaseRef = opts.purchaseRef, date = opts.date;
  var formattedAmount = String.fromCharCode(36) + Number(amount || 0).toFixed(2);
  var formattedDate = date ? new Date(date).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric' }) : new Date().toLocaleString();
  var safeTitle = bookTitle || 'Your book';
  var safeAuthor = bookAuthor || 'obliXel Faculty';
  var safeName = name || 'there';
  var htmlTemplate = "<div style=\"font-family:system-ui,-apple-system,sans-serif;background:#0a0a1a;padding:40px 20px;\">  <div style=\"max-width:560px;margin:0 auto;background:linear-gradient(160deg,#1a1035,#0f0f23);border:1px solid rgba(168,85,247,0.25);border-radius:24px;padding:40px 32px;color:#fff;\">    <h1 style=\"margin:0 0 8px;font-size:22px;font-weight:900;background:linear-gradient(90deg,#a855f7,#06b6d4);-webkit-background-clip:text;background-clip:text;color:transparent;\">obliXel Academy</h1>    <p style=\"color:#9ca3af;font-size:13px;margin:0 0 24px;\">Your library purchase is confirmed</p>    <p style=\"font-size:15px;margin:0 0 16px;\">Hi NAME_PLACEHOLDER,</p>    <p style=\"font-size:14px;color:#d1d5db;margin:0 0 24px;\">Thank you for your purchase! Your book is attached to this email as a PDF.</p>    <div style=\"background:rgba(168,85,247,0.12);border:1px solid rgba(168,85,247,0.4);border-radius:16px;padding:24px;margin:0 0 24px;\">      <p style=\"margin:0 0 4px;font-size:11px;color:#9ca3af;letter-spacing:2px;text-transform:uppercase;\">Your Book</p>      <p style=\"margin:0 0 4px;font-size:18px;font-weight:800;color:#fff;\">TITLE_PLACEHOLDER</p>      <p style=\"margin:0;font-size:13px;color:#a1a1aa;\">by AUTHOR_PLACEHOLDER</p>    </div>    <table style=\"width:100%;margin:0 0 24px;font-size:13px;\">      <tr><td style=\"padding:8px 0;color:#9ca3af;\">Amount paid</td><td style=\"padding:8px 0;text-align:right;color:#fff;font-weight:700;\">AMOUNT_PLACEHOLDER</td></tr>      <tr><td style=\"padding:8px 0;color:#9ca3af;\">Reference</td><td style=\"padding:8px 0;text-align:right;color:#a1a1aa;font-family:monospace;font-size:11px;\">REF_PLACEHOLDER</td></tr>      <tr><td style=\"padding:8px 0;color:#9ca3af;\">Date</td><td style=\"padding:8px 0;text-align:right;color:#fff;\">DATE_PLACEHOLDER</td></tr>    </table>    <p style=\"font-size:14px;color:#d1d5db;margin:24px 0 0;\">Enjoy the read!</p>    <p style=\"font-size:12px;color:#6b7280;margin:24px 0 0;border-top:1px solid rgba(255,255,255,0.08);padding-top:16px;\">obliXel Academy · oblixelacademy.com<br>Questions? Just reply to this email.</p>  </div></div>";
  var html = htmlTemplate
    .replace(/NAME_PLACEHOLDER/g, safeName)
    .replace(/TITLE_PLACEHOLDER/g, safeTitle)
    .replace(/AUTHOR_PLACEHOLDER/g, safeAuthor)
    .replace(/AMOUNT_PLACEHOLDER/g, formattedAmount)
    .replace(/REF_PLACEHOLDER/g, purchaseRef || '—')
    .replace(/DATE_PLACEHOLDER/g, formattedDate);
  var text = 'obliXel Academy — Your book is here\n\nHi ' + safeName + ',\n\nThank you for purchasing "' + safeTitle + '" by ' + safeAuthor + '.\nYour book is attached to this email as a PDF.\n\nAmount: ' + formattedAmount + '\nReference: ' + (purchaseRef || '—') + '\nDate: ' + formattedDate + '\n\nEnjoy the read!\n— obliXel Academy';
  var attachments = pdfBuffer ? [{ filename: fileName || (safeTitle.replace(/[^a-z0-9.\-_]/gi, '_') + '.pdf'), content: pdfBuffer }] : undefined;
  return sendEmail({
    to: to,
    subject: 'Your book: ' + safeTitle,
    html: html,
    text: text,
    attachments: attachments
  });
}

