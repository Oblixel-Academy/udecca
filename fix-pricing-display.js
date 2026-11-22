const fs = require("fs");

// 1) enroll-modal.js
let t = fs.readFileSync("frontend/js/enroll-modal.js","utf8");
if (!t.includes("function fmtPrice")) {
  t = t.replace("  var currentCourse = null;", "  function fmtPrice(n){ n = Number(n||0); return '$' + (Number.isInteger(n) ? n.toString() : n.toFixed(2)); }\n  var currentCourse = null;");
}
t = t.replace("priceEl.textContent = '$' + currentPrice.toFixed(0);", "priceEl.textContent = fmtPrice(currentPrice);");
t = t.replace("if (el) el.textContent = '$' + price.toFixed(2);", "if (el) el.textContent = fmtPrice(price);");
fs.writeFileSync("frontend/js/enroll-modal.js", t);
console.log("✅ enroll-modal.js - fmtPrice");

// 2) app.js
let a = fs.readFileSync("frontend/js/app.js","utf8");
if (!a.includes("function fmtPrice")) {
  const lines = a.split("\n");
  lines.splice(1,0,"function fmtPrice(n){ n = Number(n||0); return '$' + (Number.isInteger(n) ? n.toString() : n.toFixed(2)); }");
  a = lines.join("\n");
}
a = a.replace('<span class="rc-price">$${enrollPrice}</span>', '<span class="rc-price">${fmtPrice(enrollPrice)}</span>');
a = a.replace('`<span class="rc-price-old">$${oldPrice}', '`<span class="rc-price-old">${fmtPrice(oldPrice)}');
// admin inputs - add step="0.01" min="0" if missing
a = a.replace(/<input([^>]*id="(editCourseEnrollPrice|editCourseExamPrice|editCoursePrice|coursePrice)"[^>]*?)>/g, (m) => {
  if (m.includes("step=")) return m;
  return m.replace('type="number"', 'type="number" step="0.01" min="0"');
});
fs.writeFileSync("frontend/js/app.js", a);
console.log("✅ app.js - card fmtPrice + admin cents");

// 3) backend/app.js - delete OCP Core seed line
let b = fs.readFileSync("backend/app.js","utf8");
let lines = b.split("\n");
let before = lines.length;
lines = lines.filter(l => !(l.includes("ocp-core") && l.includes("Oblixel Certified Professional")));
fs.writeFileSync("backend/app.js", lines.join("\n"));
console.log("✅ backend/app.js - removed OCP Core seed lines: " + (before - lines.length));
console.log("DONE");
