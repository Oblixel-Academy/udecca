const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');

// Only fix inside showEditCourseModal
let start = t.indexOf('window.showEditCourseModal');
let end = t.indexOf('window.saveEditCourse', start);
if (start === -1) { console.log('MODAL NOT FOUND'); process.exit(1); }
let part = t.slice(start, end);
let orig = part;

// 1. Modal container -> force white text
part = part.replace('id="editCourseModal"', 'id="editCourseModal" style="color:#fff"');

// 2. All labels -> white
part = part.replaceAll('<label class="block text-sm font-medium mb-1">', '<label class="block text-sm font-medium mb-1" style="color:#fff">');
part = part.replaceAll('<label class="block text-sm font-medium mb-1 mt-2">', '<label class="block text-sm font-medium mb-1 mt-2" style="color:#fff">');
part = part.replaceAll('<label class="block text-xs font-medium mb-1">', '<label class="block text-xs font-medium mb-1" style="color:#fff">');

// 3. Helper texts grey-500 / grey-400 -> light slate, visible on black
part = part.replaceAll('text- text-gray-500', 'text- text-slate-300');
part = part.replaceAll('text- text-gray-400', 'text- text-slate-300');
part = part.replaceAll('text-gray-500 mt-1', 'text-slate-300 mt-1');
part = part.replaceAll('text-gray-400 mt-3', 'text-slate-300 mt-3');

// 4. Pricing title -> brighter purple, visible
part = part.replaceAll('text-purple-400 mb-3', 'text-purple-300 mb-3');

// 5. Inputs + textarea -> white text
part = part.replaceAll('class="w-full bg-transparent border border-white/20', 'class="w-full bg-transparent border border-white/20 text-white');
part = part.replaceAll('id="editCourseName"', 'id="editCourseName" style="color:#fff"');
part = part.replaceAll('id="editCourseDuration"', 'id="editCourseDuration" style="color:#fff"');
part = part.replaceAll('id="editCourseImage"', 'id="editCourseImage" style="color:#fff"');
part = part.replaceAll('id="editCourseDesc"', 'id="editCourseDesc" style="color:#fff"');
part = part.replaceAll('id="editCourseEnrollPrice"', 'id="editCourseEnrollPrice" style="color:#fff"');
part = part.replaceAll('id="editCourseExamPrice"', 'id="editCourseExamPrice" style="color:#fff"');

// 6. Buttons -> white text
part = part.replace('class="flex-1 bg-cyan-600 py-3 rounded-xl font-bold"', 'class="flex-1 bg-cyan-600 py-3 rounded-xl font-bold text-white"');
part = part.replace('class="flex-1 glass py-3 rounded-xl font-bold"', 'class="flex-1 glass py-3 rounded-xl font-bold text-white"');

// 7. Header title -> white (already white/80 close btn, keep)
part = part.replace('<h2 class="text-xl font-bold">', '<h2 class="text-xl font-bold text-white">');

t = t.slice(0, start) + part + t.slice(end);
fs.writeFileSync('js/app.js', t, 'utf8');
console.log(part !== orig ? 'PATCHED: edit modal all text now white/light' : 'NO CHANGE - pattern missed');
console.log('white labels:', (part.match(/style="color:#fff"/g) || []).length);
console.log('slate helpers:', (part.match(/text-slate-300/g) || []).length);
