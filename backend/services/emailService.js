const { sendEmail } = require('../utils/resendClient');

/**
 * Send a 6-digit password reset code.
 */
async function sendPasswordResetCode({ to, name, code, expiresMinutes = 15 }) {
  const safeName = String(name || 'there').replace(/[<>&"]/g,'');
  const html = '<!DOCTYPE html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head>'
    + '<body style="margin:0;padding:0;background:#f3f6fb;font-family:Inter,-apple-system,BlinkMacSystemFont,Segoe UI,Roboto,Arial,sans-serif;">'
    + '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f3f6fb;padding:36px 16px;"><tr><td align="center">'
    + '<table role="presentation" width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;background:#ffffff;border:1px solid #e5e7eb;border-radius:20px;overflow:hidden;">'
    + '<tr><td style="padding:28px 36px 20px;border-bottom:1px solid #eef2f7;"><table role="presentation" cellpadding="0" cellspacing="0"><tr>'
    + '<td valign="middle"><img src="https://udecca.com/images/udecca-logo.jpg" width="44" height="44" alt="Udecca" style="display:block;border-radius:10px;"></td>'
    + '<td valign="middle" style="padding-left:12px;"><div style="font-size:21px;font-weight:900;color:#111827;letter-spacing:-.3px;">Udecca</div>'
    + '<div style="font-size:12px;color:#6b7280;">Online University &middot; udecca.com</div></td></tr></table></td></tr>'
    + '<tr><td style="padding:32px 36px 8px;"><div style="font-size:11px;font-weight:800;letter-spacing:2px;color:#2563eb;text-transform:uppercase;">Account Security</div>'
    + '<h1 style="margin:10px 0 10px;font-size:26px;line-height:1.2;color:#111827;letter-spacing:-.4px;">Reset your password</h1>'
    + '<p style="margin:0;font-size:15px;line-height:1.65;color:#4b5563;">Hi ' + safeName + ', use the verification code below to set a new password for your Udecca account.</p></td></tr>'
    + '<tr><td style="padding:24px 36px;"><table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#eff6ff;border:1px solid #bfdbfe;border-radius:16px;"><tr><td align="center" style="padding:26px 16px;">'
    + '<div style="font-size:11px;font-weight:800;letter-spacing:2px;color:#2563eb;text-transform:uppercase;margin-bottom:10px;">Your Code</div>'
    + '<div style="font-size:40px;font-weight:900;letter-spacing:12px;color:#111827;font-family:Consolas,Menlo,monospace;">' + code + '</div>'
    + '<div style="font-size:13px;color:#6b7280;margin-top:12px;">Expires in <strong style="color:#111827;">' + expiresMinutes + ' minutes</strong></div>'
    + '</td></tr></table></td></tr>'
    + '<tr><td style="padding:0 36px 30px;"><p style="margin:0;font-size:13px;line-height:1.65;color:#6b7280;">Never share this code with anyone. Udecca staff will never ask for it. If you did not request a password reset, ignore this email and your password will not change.</p></td></tr>'
    + '<tr><td style="padding:22px 36px;background:#f9fafb;border-top:1px solid #e5e7eb;text-align:center;">'
    + '<div style="font-size:13px;font-weight:800;color:#111827;">Learn a skill. Get certified. Build your future.</div>'
    + '<div style="font-size:12px;color:#9ca3af;margin-top:6px;">Udecca &middot; Global Online University &middot; <a href="https://udecca.com" style="color:#2563eb;text-decoration:none;font-weight:700;">udecca.com</a></div>'
    + '<div style="font-size:12px;color:#9ca3af;margin-top:4px;">Support: udecca.com@gmail.com</div>'
    + '</td></tr></table></td></tr></table></body></html>';
  const text = 'Udecca - Password Reset\n\nHi ' + safeName + ',\n\nYour reset code is: ' + code + '\n\nExpires in ' + expiresMinutes + ' minutes.\n\nNever share this code. If you did not request this, ignore this email.';
  return sendEmail({ to, subject: code + ' is your Udecca password reset code', html, text });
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
  var safeAuthor = bookAuthor || "Udecca Faculty";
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
  html += "<div style=\"font-size:20px;font-weight:900;color:#111111;margin-top:14px;letter-spacing:-0.3px;\">Udecca</div>";
  html += "<div style=\"font-size:12px;color:#9ca3af;margin-top:2px;\">udecca.com</div>";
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
  html += "<p style=\"font-size:13px;color:#374151;line-height:1.6;margin:0;\">Just reply to this email and our team will get back to you. Or visit <a href=\"https://udecca.com\" style=\"color:#8B5CF6;text-decoration:none;font-weight:600;\">udecca.com</a>.</p>";
  html += "</td></tr>";

  // Footer
  html += "<tr><td style=\"padding:24px 40px;background:#f9fafb;border-top:1px solid #e5e7eb;\">";
  html += "<p style=\"font-size:11.5px;color:#9ca3af;text-align:center;margin:0 0 6px;line-height:1.6;\">Udecca · The future of professional certification</p>";
  html += "<p style=\"font-size:11px;color:#c0c0c0;text-align:center;margin:0;\">support@udecca.com</p>";
  html += "</td></tr>";

  html += "</table>";
  html += "</td></tr></table>";
  html += "</body></html>";

  var text = "Udecca — Your book is here\n\nHi " + safeName + ",\n\nThank you for purchasing \"" + safeTitle + "\" by " + safeAuthor + ".\nYour book is attached to this email as a PDF.\n\nAmount: " + formattedAmount + "\nReference: " + (purchaseRef || "-") + "\nDate: " + formattedDate + "\n\nEnjoy the read!\n— Udecca";

  var attachments = pdfBuffer ? [{ filename: fileName || (safeTitle.replace(/[^a-z0-9.\-_]/gi, "_") + ".pdf"), content: pdfBuffer }] : undefined;

  return sendEmail({
    to: to,
    subject: "Your book: " + safeTitle + " — Udecca",
    html: html,
    text: text,
    attachments: attachments
  });
}

