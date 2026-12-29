const PDFDocument=require('pdfkit'); const fs=require('fs'); const path=require('path');
function credTitle(t){let s=String(t||'').trim(); s=s.replace(/^(learn|master|complete|study|introduction to|intro to)\s+/i,''); s=s.replace(/\s+(basics|fundamentals|essentials|skills)$/i,''); return s||'Course';}
function fmt(d){return d?new Date(d).toLocaleDateString('en-US',{day:'numeric',month:'long',year:'numeric'}):'';}
async function generateCertificatePdfBuffer(o){
 let tpl=null;
 try{ const CertificateTemplate=require('../models/CertificateTemplate'); tpl=await CertificateTemplate.findOne().lean(); }catch(e){ console.error('[CERT PDF] template load',e.message); }
 const pos=(tpl&&tpl.positions)||{}; const sty=(tpl&&tpl.styles)||{};
 let imgPath=null;
 if(tpl&&tpl.templateImage){ const p=path.join(__dirname,'../../frontend',tpl.templateImage.replace(/^\//,'')); if(fs.existsSync(p))imgPath=p; }
 return new Promise((resolve,reject)=>{
  const doc=new PDFDocument({size:'A4',layout:'landscape',margin:0}); const chunks=[];
  doc.on('data',c=>chunks.push(c)); doc.on('end',()=>resolve(Buffer.concat(chunks))); doc.on('error',reject);
  const W=842,H=595,sx=W/1600,sy=H/1132;
  if(imgPath)doc.image(imgPath,0,0,{width:W,height:H}); else doc.rect(0,0,W,H).fill('#ffffff');
  function addText(text,x,y,size,color,bold){
    if(!text)return; const fs2=(size||32)*sx;
    doc.font(bold?'Times-Bold':'Times-Roman').fontSize(fs2).fillColor(color||'#1a1a1a');
    const w=doc.widthOfString(String(text));
    doc.text(String(text),x*sx-w/2,y*sy-fs2/2,{lineBreak:false});
  }
  addText(o.name,pos.nameX||800,pos.nameY||455,sty.nameFontSize||52,sty.nameFontColor,true);
  addText(credTitle(o.courseName),pos.courseX||800,pos.courseY||620,sty.courseFontSize||36,sty.courseFontColor,false);
  addText(fmt(o.issueDate)||fmt(new Date()),pos.dateX||470,pos.dateY||885,sty.dateFontSize||28,sty.dateFontColor,false);
  if(o.expiryDate)addText(fmt(o.expiryDate),pos.expiryDateX||470,pos.expiryDateY||920,sty.expiryDateFontSize||24,sty.expiryDateFontColor,false);
  addText(o.certificateId,pos.certIdX||1180,pos.certIdY||885,sty.certIdFontSize||28,sty.certIdFontColor,false);
  const verify=String(o.verifyUrl||('udecca.com/verify/'+o.certificateId)).replace(/^https?:\/\//,'');
  addText(verify,pos.verifyUrlX||1180,pos.verifyUrlY||920,sty.verifyUrlFontSize||20,sty.verifyUrlFontColor,false);
  if(tpl&&Array.isArray(tpl.customTexts))tpl.customTexts.forEach(ct=>{if(ct.text)addText(ct.text,ct.x,ct.y,ct.fontSize||24,ct.fontColor,false);});
  doc.end();
 });
}
module.exports={generateCertificatePdfBuffer,credTitle};
