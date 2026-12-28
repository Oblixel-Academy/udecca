const fs=require('fs');
// model: add name etc after courseId line
let m=fs.readFileSync('backend/models/Course.js','utf8');
if(!m.includes("name:")){
  m=m.replace(/courseId:.*\n/, s=>s+"  name: { type: String, required: true, trim: true },\n  abbreviation: { type: String, default: '' },\n  longDescription: { type: String, default: '' },\n  rating: { type: Number, default: 4.7 },\n  instructor: { type: String, default: 'Udecca Faculty' },\n");
  fs.writeFileSync('backend/models/Course.js',m);
}
// app.js: replace getSeedCourses function
let a=fs.readFileSync('backend/app.js','utf8');
const start=a.indexOf('function getSeedCourses()');
const end=a.indexOf('function getSeedQuestions()');
if(start<0||end<0) throw new Error('seed markers not found');
a=a.slice(0,start)+"function getSeedCourses(){ return require('./udeccaCourses').getSeedCourses(); }\n\n"+a.slice(end);
// seed: upsert all + delete old not in list
const oldStart=a.indexOf('    const existingCourseIds');
const oldEnd=a.indexOf('    const questionCount');
if(oldStart<0||oldEnd<0) throw new Error('seed block markers not found');
const block=`    const seedCoursesList = getSeedCourses();
    console.log('🌱 Udecca courses: ' + seedCoursesList.length);
    for (const c of seedCoursesList) {
      await Course.updateOne({ courseId: c.courseId }, { $set: c }, { upsert: true });
    }
    const keepIds = seedCoursesList.map(c => c.courseId);
    const del = await Course.deleteMany({ courseId: { $nin: keepIds } });
    console.log('🗑️ Removed old courses: ' + del.deletedCount);
    console.log('📚 Courses in database: ' + await Course.countDocuments());

`;
a=a.slice(0,oldStart)+block+a.slice(oldEnd);
fs.writeFileSync('backend/app.js',a);
console.log('patched ok');
