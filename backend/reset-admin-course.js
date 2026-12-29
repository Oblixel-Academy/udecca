require('dotenv').config({path:'backend/.env'}); require('dotenv').config({path:'.env'});
const mongoose=require('mongoose');
const courseId=(process.argv[2]||'').toLowerCase();
if(!courseId){console.log('Usage: node backend/reset-admin-course.js <courseId>');process.exit(1);}
(async()=>{
 await mongoose.connect(process.env.MONGODB_URI);const db=mongoose.connection.db;
 const course=await db.collection('courses').findOne({courseId});
 if(!course)throw new Error('Course not found: '+courseId);
 const total=course.totalModules||(course.modules||[]).length||8;
 const admins=await db.collection('users').find({$or:[{role:'admin'},{isMainAdmin:true}]}).toArray();
 console.log('course=',courseId,'lessons=',total,'admins=',admins.map(a=>a.email).join(', '));
 for(const a of admins){
  const old=await db.collection('enrollments').findOne({userId:a._id,courseId});
  for(const col of ['enrollments','examattempts','examsessions','certificates','moduleprogresses','cheatlogs']){
   const r=await db.collection(col).deleteMany({userId:a._id,courseId});
   console.log(a.email,col,'deleted',r.deletedCount);
  }
  await db.collection('enrollments').insertOne({
   userId:a._id,courseId,courseName:course.name||course.title||courseId,courseIcon:course.icon||'fa-certificate',
   type:'full',status:'enrolled',progress:100,
   moduleProgress:{completedCount:total,totalModules:total,nextModuleName:'Final Exam'},
   certificateFirstName:(old&&old.certificateFirstName)||'',certificateLastName:(old&&old.certificateLastName)||'',
   certificateFullName:(old&&old.certificateFullName)||'',certificateIdNumber:(old&&old.certificateIdNumber)||'',
   certificatePhone:(old&&old.certificatePhone)||'',certificateCountry:(old&&old.certificateCountry)||'',
   examAttempts:0,score:null,cooldownUntil:null,voucherCode:null,amountPaid:0,originalPrice:0,certificateId:null,
   retakeFeeRequired:false,examFeePaid:true,examFeePaidAt:new Date(),examFeePaymentId:null,
   examFeeGrantedBy:'admin-reset',examFeeGrantReason:'Admin test reset',retakeFeePaid:false,retakeFeeAmount:0,
   totalRetakeFeesPaid:0,lastRetakePaymentId:null,createdAt:new Date(),updatedAt:new Date(),__v:0
  });
  for(let i=1;i<=total;i++){
   await db.collection('moduleprogresses').insertOne({
    userId:a._id,courseId,moduleId:i,completed:true,lessonRead:true,quizScore:100,bestScore:100,
    attempts:0,moduleExamAttempts:0,practiceAttempts:0,timeSpent:0,xpEarned:0,bookmarked:false,notes:'',
    moduleCooldownUntil:null,completedAt:new Date(),lastAccessed:new Date(),createdAt:new Date(),updatedAt:new Date(),__v:0
   });
  }
  console.log('RE-ENROLLED + unlocked all',total,'lessons + exam ready for',a.email);
 }
 await mongoose.disconnect();
})().catch(e=>{console.error(e);process.exit(1)});
