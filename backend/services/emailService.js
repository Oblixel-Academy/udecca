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
  var formattedDate = date ? new Date(date).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric" }) : new Date().toLocaleString();
  var safeTitle = bookTitle || "Your book";
  var safeAuthor = bookAuthor || "Oblixel Faculty";
  var safeName = name || "there";

  var html = "";
  html += "<!DOCTYPE html><html><head><meta charset=\"utf-8\"></head>";
  html += "<body style=\"margin:0;padding:0;background:#f5f5f5;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif;\">";
  html += "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background:#f5f5f5;padding:40px 20px;\">";
  html += "<tr><td align=\"center\">";
  html += "<table role=\"presentation\" width=\"600\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background:#ffffff;border-radius:8px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);max-width:600px;width:100%;\">";

  // Header with logo
  html += "<tr><td style=\"padding:40px 40px 24px;text-align:center;border-bottom:1px solid #f0f0f0;\">";
  html += "<table role=\"presentation\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" align=\"center\" style=\"margin:0 auto;\"><tr><td align=\"center\" valign=\"middle\" width=\"56\" height=\"56\" style=\"width:56px;height:56px;border-radius:12px;background:linear-gradient(135deg,#8B5CF6,#06B6D4);color:#ffffff;font-weight:900;font-size:26px;line-height:56px;text-align:center;letter-spacing:-1px;font-family:Arial,sans-serif;\">O</td></tr></table>"; // __logoCentered
  html += "<div style=\"font-size:20px;font-weight:900;color:#111111;margin-top:14px;letter-spacing:-0.3px;\">Oblixel Academy</div>";
  html += "<div style=\"font-size:12px;color:#9ca3af;margin-top:2px;\">oblixelacademy.com</div>";
  html += "</td></tr>";

  // Confirmation banner
  html += "<tr><td style=\"padding:32px 40px 8px;text-align:center;\">";
  html += "<div style=\"display:inline-block;width:48px;height:48px;border-radius:50%;background:#dcfce7;color:#16a34a;font-size:24px;line-height:48px;\">✓</div>";
  html += "<h1 style=\"font-size:22px;font-weight:800;color:#111111;margin:16px 0 6px;letter-spacing:-0.3px;\">Your book is ready</h1>";
  html += "<p style=\"font-size:14px;color:#6b7280;margin:0;\">Your library purchase is confirmed. The book is attached to this email as a PDF.</p>";
  html += "</td></tr>";

  // Greeting
  html += "<tr><td style=\"padding:24px 40px 0;\">";
  html += "<p style=\"font-size:15px;color:#374151;margin:0 0 16px;\">Hi " + safeName + ",</p>";
  html += "<p style=\"font-size:14px;color:#6b7280;line-height:1.6;margin:0;\">Thanks for your purchase. Below are the details of your order and the book file is attached — you can download it to any device.</p>";
  html += "</td></tr>";

  // Book card
  html += "<tr><td style=\"padding:24px 40px;\">";
  html += "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background:#f9fafb;border:1px solid #e5e7eb;border-radius:10px;padding:20px;\">";
  html += "<tr><td style=\"padding:20px;\">";
  html += "<div style=\"font-size:10.5px;font-weight:700;color:#8B5CF6;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:6px;\">Your Book</div>";
  html += "<div style=\"font-size:18px;font-weight:800;color:#111111;line-height:1.3;margin-bottom:4px;\">" + safeTitle + "</div>";
  html += "<div style=\"font-size:13px;color:#6b7280;\">by " + safeAuthor + "</div>";
  html += "</td></tr></table>";
  html += "</td></tr>";

  // Order details
  html += "<tr><td style=\"padding:0 40px 24px;\">";
  html += "<div style=\"font-size:11px;font-weight:800;color:#374151;text-transform:uppercase;letter-spacing:1.5px;margin-bottom:14px;padding-bottom:10px;border-bottom:2px solid #111111;\">Order Details</div>";
  html += "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"font-size:13px;\">";
  html += "<tr><td style=\"padding:8px 0;color:#6b7280;width:50%;\">Amount paid</td><td style=\"padding:8px 0;color:#111111;font-weight:700;text-align:right;\">" + formattedAmount + "</td></tr>";
  html += "<tr><td style=\"padding:8px 0;color:#6b7280;\">Reference</td><td style=\"padding:8px 0;color:#6b7280;font-family:monospace;font-size:11px;text-align:right;\">" + (purchaseRef || "-") + "</td></tr>";
  html += "<tr><td style=\"padding:8px 0;color:#6b7280;\">Date</td><td style=\"padding:8px 0;color:#111111;text-align:right;\">" + formattedDate + "</td></tr>";
  html += "<tr><td style=\"padding:8px 0;color:#6b7280;\">Payment method</td><td style=\"padding:8px 0;color:#111111;text-align:right;\">Linkwa</td></tr>";
  html += "<tr><td style=\"padding:12px 0 0;color:#111111;font-weight:700;border-top:2px solid #111111;\">Total paid</td><td style=\"padding:12px 0 0;color:#111111;font-weight:900;font-size:15px;text-align:right;border-top:2px solid #111111;\">" + formattedAmount + "</td></tr>";
  html += "</table>";
  html += "</td></tr>";

  // Attachment notice
  html += "<tr><td style=\"padding:0 40px 24px;\">";
  html += "<table role=\"presentation\" width=\"100%\" cellpadding=\"0\" cellspacing=\"0\" border=\"0\" style=\"background:#eff6ff;border:1px solid #bfdbfe;border-radius:10px;\">";
  html += "<tr><td style=\"padding:16px 20px;\">";
  html += "<div style=\"font-size:13px;color:#1e40af;font-weight:600;\">📎 PDF attached to this email</div>";
  html += "<div style=\"font-size:12px;color:#3b82f6;margin-top:4px;\">" + (fileName || (safeTitle + ".pdf")) + "</div>";
  html += "</td></tr></table>";
  html += "</td></tr>";

  // Help section
  html += "<tr><td style=\"padding:0 40px 32px;\">";
  html += "<p style=\"font-size:13px;color:#6b7280;margin:0 0 6px;\">Need help?</p>";
  html += "<p style=\"font-size:13px;color:#374151;line-height:1.6;margin:0;\">Just reply to this email and our team will get back to you. Or visit <a href=\"https://www.oblixelacademy.com\" style=\"color:#8B5CF6;text-decoration:none;font-weight:600;\">oblixelacademy.com</a>.</p>";
  html += "</td></tr>";

  // Footer
  html += "<tr><td style=\"padding:24px 40px;background:#f9fafb;border-top:1px solid #e5e7eb;\">";
  html += "<p style=\"font-size:11.5px;color:#9ca3af;text-align:center;margin:0 0 6px;line-height:1.6;\">Oblixel Academy · The future of professional certification</p>";
  html += "<p style=\"font-size:11px;color:#c0c0c0;text-align:center;margin:0;\">support@oblixelacademy.com</p>";
  html += "</td></tr>";

  html += "</table>";
  html += "</td></tr></table>";
  html += "</body></html>";

  var text = "Oblixel Academy — Your book is here\n\nHi " + safeName + ",\n\nThank you for purchasing \"" + safeTitle + "\" by " + safeAuthor + ".\nYour book is attached to this email as a PDF.\n\nAmount: " + formattedAmount + "\nReference: " + (purchaseRef || "-") + "\nDate: " + formattedDate + "\n\nEnjoy the read!\n— Oblixel Academy";

  var attachments = pdfBuffer ? [{ filename: fileName || (safeTitle.replace(/[^a-z0-9.\-_]/gi, "_") + ".pdf"), content: pdfBuffer }] : undefined;

  return sendEmail({
    to: to,
    subject: "Your book: " + safeTitle + " — Oblixel Academy",
    html: html,
    text: text,
    attachments: attachments
  });
}

