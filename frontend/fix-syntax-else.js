const fs = require('fs');
let t = fs.readFileSync('js/app.js', 'utf8');

// Show broken area first
let idx = t.indexOf('featuredCourses.length === 0');
console.log('--- BROKEN AREA ---');
console.log(t.slice(idx-50, idx+400));

// Fix: remove duplicate closing brace before else
// Broken looks like:
//   if (...) { coursesHtml = ''; }
//   } else {
// Correct is:
//   if (...) { coursesHtml = ''; } else {
t = t.replace(
  `if (featuredCourses.length === 0) {
    coursesHtml = ''; // No skeleton - real cards only, no fake boxes
  }
  } else {`,
  `if (featuredCourses.length === 0) {
    coursesHtml = ''; // No skeleton - real cards only, no fake boxes
  } else {`
);

// Fallback: if pattern slightly different (spaces), fix any "}  } else"
t = t.replace(/coursesHtml = '';[^\n]*\n\s*\}\s*\n\s*\} else \{/, `coursesHtml = ''; // No skeleton - real cards only, no fake boxes\n  } else {`);

fs.writeFileSync('js/app.js', t, 'utf8');
console.log('FIXED, re-checking...');
