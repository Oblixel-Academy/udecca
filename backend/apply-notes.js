require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const courseId=process.argv[2], file=process.argv[3];
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const notes=require('./notes/'+file+'.js');
 const course=await db.collection('courses').findOne({courseId});
 if(!course) throw new Error('Course not found '+courseId);
 course.modules.forEach((m,i)=>{ if(notes[i]) m.lessonContent=notes[i]; });
 await db.collection('courses').updateOne({courseId},{$set:{modules:course.modules}});
 console.log(course.name,'notes applied:',notes.length,'lessons, chars',notes.map(n=>n.length).join(','));
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
