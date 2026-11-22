const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');
let fixes = [];

// 1. EXAM FEE WALL - 454/455 - glass dark, title must be white
let before = t;
t = t.replace(
  `<h2 style="font-size:24px;font-weight:800;color:#111827;margin:0 0 8px 0;">Ready for the final exam?</h2>`,
  `<h2 style="font-size:24px;font-weight:800;color:#FFFFFF;margin:0 0 8px 0;">Ready for the final exam?</h2>`
);
t = t.replace(
  `<p style="font-size:14px;color:#6B7280;margin:0;">Complete the payment to unlock your certification exam.</p>`,
  `<p style="font-size:14px;color:#CBD5E1;margin:0;">Complete the payment to unlock your certification exam.</p>`
);
if (t !== before) fixes.push('Exam Fee Wall: title white, subtitle light grey');

// 2. RETAKE FEE - same wall, line 563 - same pattern
before = t;
t = t.replace(
  `<h2 style="font-size:24px;font-weight:800;color:#111827;margin:0 0 8px 0;">Retake Fee Required</h2>`,
  `<h2 style="font-size:24px;font-weight:800;color:#FFFFFF;margin:0 0 8px 0;">Retake Fee Required</h2>`
);
if (t !== before) fixes.push('Retake Fee Wall: title white');

// 3. ALL DARK GLASS MODALS - force labels + helper text to white/light
// Add Course, Create Voucher, Batch Voucher, Edit Privileges, Make Admin
// These use <label class="block ...> with NO colour inside glass -> force via CSS, not per-label
if (!t.includes('__DARK_MODAL_TEXT_FIX__')) {
  t += `
/* __DARK_MODAL_TEXT_FIX__ - dark glass modals: all text must be visible on black */
(function(){
  if (document.getElementById('dark-modal-text-style')) return;
  var s = document.createElement('style');
  s.id = 'dark-modal-text-style';
  s.textContent = \`
    /* Only inside dark glass modals (bg-black/90 + glass), NOT white cards */
    #addCourseModal .glass label,
    #editCourseModal .glass label,
    #createVoucherModal .glass label,
    #batchVoucherModal .glass label,
    #editPrivilegesModal .glass label,
    #makeAdminPrivModal .glass label,
    #addAdminModal .glass label {
      color: #fff !important;
    }
    #addCourseModal .glass input,
    #addCourseModal .glass textarea,
    #addCourseModal .glass select,
    #createVoucherModal .glass input,
    #createVoucherModal .glass select,
    #batchVoucherModal .glass input,
    #editPrivilegesModal .glass p,
    #makeAdminPrivModal .glass p {
      color: #fff !important;
    }
    #addCourseModal .glass .text-gray-500,
    #addCourseModal .glass .text-gray-400,
    #createVoucherModal .glass .text-gray-500,
    #createVoucherModal .glass .text-gray-400,
    #batchVoucherModal .glass .text-gray-500 {
      color: #cbd5e1 !important;
    }
  \`;
  document.head.appendChild(s);
})();
`;
  fixes.push('Dark glass modals: labels + inputs forced white via CSS (white cards untouched)');
}

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('PATCHED:');
fixes.forEach(f => console.log(' - ' + f));
console.log('NOT TOUCHED (correct): Library white card, Checkout white card, Signature amber header');
