const WebSocket=require('ws');
function attachMetaVoice(server){
 const wss=new WebSocket.Server({noServer:true});
 server.on('upgrade',function(req,socket,head){
  if(!req.url||req.url.indexOf('/api/ai/meta-voice')!==0)return;
  wss.handleUpgrade(req,socket,head,function(ws){wss.emit('connection',ws,req);});
 });
 wss.on('connection',function(client){
  let meta=null,started=false,greeted=false;
  const kill=function(){try{if(meta)meta.close();}catch(e){}try{client.close();}catch(e){}};
  const timer=setTimeout(function(){if(!started)kill();},15000);
  client.on('message',function(raw){
   let msg;try{msg=JSON.parse(raw.toString());}catch(e){return;}
   if(!started){
    if(msg.type!=='start')return;
    started=true;clearTimeout(timer);
    const name=String(msg.studentName||'').slice(0,40);
    const course=String(msg.courseName||'this course').slice(0,120);
    const lesson=String(msg.lessonTitle||'').slice(0,160);
    const syllabus=String(msg.syllabus||'').slice(0,6000);
     const resume=String(msg.resume||'').slice(0,800);
    const instructions=[
     'You are a warm human professor at Udecca teaching a live one-to-one class.',
     name?('Student name is '+name+'. Use the name naturally many times.'):'You do not know the student name yet. First ask their name, wait, then use it naturally many times.',
     'Course: '+course+'. Lesson: '+lesson+'.',
     syllabus?('Syllabus in order: '+syllabus):'',
     resume?('RETURNING STUDENT. You last taught this, transcript tail: '+resume+' Continue teaching exactly from that point. Do not restart the lesson. Do not repeat covered points.'):'Teach syllabus points in order, one concept at a time, with everyday examples.',
     'After each concept ask if understood. Ask checkpoint questions and wait. If interrupted, answer, then resume the exact point you left.',
     'If a question belongs to a future lesson, park it warmly: say you will find out in that lesson, for now know this much.',
     'Sound human: laugh, sigh, cough or whisper only when truly natural. Short spoken sentences. No markdown.'
    ].join(' ');
    meta=new WebSocket('wss://api.meta.ai/v1/voice/realtime');
    meta.on('open',function(){
     meta.send(JSON.stringify({
      model:process.env.META_VOICE_MODEL||'muse-realtime-voice-1.0',
      authorization:{access_token:process.env.META_API_KEY},
      session:{instructions:instructions,audio:{
       input:{format:{type:'audio/pcm',rate:24000},turn_detection:{create_response:true,vad_settings:{type:'native_vad',endpointing_delay_ms:600}}},
       output:{format:{type:'audio/pcm',rate:24000},voice:process.env.META_VOICE||'almanac'}
      }}
     }));
    });
    meta.on('message',function(data){
 if(client.readyState===1)client.send(data.toString());
 try{const d=JSON.parse(data.toString());
 if(d.type==='session.created'&&!greeted){greeted=true;
  const ev=function(type,msg){meta.send(JSON.stringify({event_id:'evt_'+Date.now()+Math.random(),type:type,message:Object.assign({type:type},msg||{})}));};
  ev('conversation.item.create', {item:{type:'instruction',role:'developer',content:[{type:'input_text',text:''+((name&&resume)?'Start now. Say hello again '+name+', remind them in one short sentence where you left off, then continue teaching exactly from there.':name?'Start the live class now. Greet '+name+', then begin teaching the first syllabus point.':'Start the live class now. Greet warmly, introduce yourself as the professor, ask what you should call the student, then wait for their answer. Do not teach yet.')+''}]}});
  ev('response.create');
 }}catch(e){}
});
    meta.on('close',kill);
    meta.on('error',function(e){console.error('[meta-voice]',e.message);kill();});
    return;
   }
   const type=msg.type||(msg.message&&msg.message.type);
   if(type!=='input_audio_buffer.append'&&type!=='response.cancel')return;
   if(meta&&meta.readyState===1)meta.send(JSON.stringify(msg));
  });
  client.on('close',kill);
  client.on('error',kill);
 });
 console.log('[meta-voice] relay ready');
}
module.exports={attachMetaVoice};
