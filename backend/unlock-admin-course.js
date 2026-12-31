require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const courseId=(process.argv[2]||'').toLowerCase();
if(!courseId){ console.log('Usage: node backend/unlock-admin-course.js <courseId>'); process.exit(1); }
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI); const db=mongoose.connection.db;
 const course=await db.collection('courses').findOne({courseId});
 if(!course) throw new Error('Course not found: '+courseId);
 const total=course.totalModules||course.modules.length;
 const admins=await db.collection('users').find({$or:[{role:'admin'},{isMainAdmin:true}]}).toArray();
 console.log('course=',courseId,'lessons=',total,'admins=',admins.map(a=>a.email).join(', '));
 for(const a of admins){
  for(let i=1;i<=total;i++){
   await db.collection('moduleprogresses').updateOne(
    {userId:a._id,courseId,moduleId:i},
    {$set:{completed:true,lessonRead:true,completedAt:new Date(),updatedAt:new Date()},$setOnInsert:{createdAt:new Date(),attempts:0,timeSpent:0,xpEarned:0,bookmarked:false,notes:''}},
    {upsert:true}
   );
  }
  await db.collection('enrollments').updateOne(
   {userId:a._id,courseId},
   {$set:{courseName:course.name,courseIcon:course.icon||'fa-certificate',type:'full',status:'enrolled',examFeePaid:true,examFeeGrantedBy:'admin-script',updatedAt:new Date()},$setOnInsert:{progress:0,moduleProgress:{completedCount:0,totalModules:total,nextModuleName:'Lesson 1'},examAttempts:0,amountPaid:0,createdAt:new Date()}},
   {upsert:true}
  );
  console.log('enrolled',a.email,'in',course.name);
  console.log('unlocked all',total,'lessons for',a.email);
 }
 await mongoose.disconnect();
})().catch(e=>{console.error(e.message);process.exit(1)});
