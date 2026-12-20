const express=require('express');const router=express.Router();
const User=require('../models/User'),Course=require('../models/Course'),Payment=require('../models/Payment');
const SystemSetting=require('../models/SystemSetting');
async function getData(){const d=await SystemSetting.findOne({key:'investorRelations'});
 return d&&d.value?d.value:{expenses:0,documents:[],requests:[]};}
async function saveData(v){await SystemSetting.set('investorRelations',v);}
router.get('/',async(req,res)=>{try{
 if(require('mongoose').connection.readyState!==1)return res.status(503).json({error:'DB not connected'});
 const [students,courses,pay,lib,gen,data]=await Promise.all([
  User.countDocuments({role:'student'}),Course.countDocuments({isActive:true}),
  Payment.aggregate([{$match:{status:{$in:['completed','paid']}}},{$group:{_id:null,total:{$sum:'$amount'}}}]),
  require('../models/LibraryPurchase').aggregate([{$match:{status:'paid',createdAt:{$gte:new Date('2026-12-06T00:00:00Z')}}},{$group:{_id:null,total:{$sum:'$amountPaid'}}}]),
  require('../models/GeneralPayment').aggregate([{$match:{status:'completed',completedAt:{$gte:new Date('2026-12-06T00:00:00Z')}}},{$group:{_id:null,total:{$sum:'$amount'}}}]),
  getData()]);
 let revenue=Math.round(((pay[0]?.total||0)+(lib[0]?.total||0)+(gen[0]?.total||0))*100)/100;
 let studentsOut=students,coursesOut=courses,updatedAt=new Date().toISOString();
 const frozen=data.frozenNumbers===true&&data.frozenSnapshot;
 if(frozen){revenue=data.frozenSnapshot.revenue;studentsOut=data.frozenSnapshot.students;coursesOut=data.frozenSnapshot.courses;updatedAt=data.frozenSnapshot.at;}
 const expenses=Number(data.expenses)||0;const expensesPublished=data.expensesPublished===true;
 const revenuePending=data.revenuePending===true;
 res.json({students:studentsOut,courses:coursesOut,revenue:revenuePending?null:revenue,revenuePending,frozen:!!frozen,expenses,expensesPublished,expensesLabel:data.expensesLabel||'',profit:Math.round((revenue-expenses)*100)/100,
  updatedAt,
  documents:(data.documents||[]).filter(d=>d.published).map(d=>({id:d.id,title:d.title,desc:d.desc,
   visibility:d.visibility,url:d.visibility==='public'?d.url:''}))});
}catch(e){res.status(500).json({error:e.message});}});
router.post('/request',async(req,res)=>{try{
 const {name,email,amount,message,docTitle}=req.body||{};
 if(!name||!email)return res.status(400).json({error:'Name and email required'});
 const data=await getData();data.requests=data.requests||[];
 data.requests.unshift({id:Date.now().toString(),name:String(name).slice(0,120),email:String(email).slice(0,160),
  amount:String(amount||'').slice(0,60),message:String(message||'').slice(0,1000),
  docTitle:String(docTitle||'Investor interest').slice(0,160),status:'new',createdAt:new Date().toISOString()});
 data.requests=data.requests.slice(0,200);await saveData(data);
 res.json({success:true});
}catch(e){res.status(500).json({error:e.message});}});

const bcrypt=require('bcryptjs'), jwt=require('jsonwebtoken');
const JWT_SECRET=process.env.JWT_SECRET||'oblixel_super_secret_key_2026';
router.post('/login',async(req,res)=>{try{
 const email=String(req.body.email||'').toLowerCase().trim();
 const password=String(req.body.password||'');
 if(!email||!password)return res.status(400).json({error:'Email and password required'});
 const user=await User.findOne({email,role:'investor'}).select('+password');
 if(!user||user.investorProfile.active===false)return res.status(401).json({error:'Invalid investor login'});
 if(!(await bcrypt.compare(password,user.password)))return res.status(401).json({error:'Invalid investor login'});
 user.lastLogin=new Date(); await user.save();
 const token=jwt.sign({id:user._id,email:user.email,role:'investor'},JWT_SECRET,{expiresIn:'7d'});
 res.json({token,investor:{name:user.name,email:user.email,title:user.investorProfile.title,
  ownershipPercent:user.investorProfile.ownershipPercent,amountInvested:user.investorProfile.amountInvested}});
}catch(e){res.status(500).json({error:e.message});}});
router.get('/me',async(req,res)=>{try{
 const h=req.headers.authorization||'';
 if(!h.startsWith('Bearer '))return res.status(401).json({error:'Login required'});
 const d=jwt.verify(h.split(' ')[1],JWT_SECRET);
 const user=await User.findOne({_id:d.id,role:'investor'});
 if(!user||user.investorProfile.active===false)return res.status(401).json({error:'Login required'});
 const data=await getData();
 const quarters=(data.quarters||[]).map(q=>q.published?q:{id:q.id,label:q.label,publishDate:q.publishDate,published:false});
 res.json({investor:{name:user.name,email:user.email,title:user.investorProfile.title,
  ownershipPercent:user.investorProfile.ownershipPercent,amountInvested:user.investorProfile.amountInvested},
  quarters,documents:(data.documents||[]).filter(x=>x.published)});
}catch(e){res.status(401).json({error:'Login required'});}});
module.exports=router;
