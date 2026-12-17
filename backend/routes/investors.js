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
module.exports=router;
