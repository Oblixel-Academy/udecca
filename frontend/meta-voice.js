var __mv=null;
function mvSend(type,fields){
 if(!__mv||__mv.ws.readyState!==1)return;
 var m={type:type}; for(var k in fields)m[k]=fields[k];
 __mv.ws.send(JSON.stringify({event_id:'evt_'+Date.now()+'_'+Math.random().toString(36).slice(2),type:type,message:m}));
}
function mvStop(){
 if(!__mv)return;
 try{__mv.stream.getTracks().forEach(function(t){t.stop();});}catch(e){}
 try{__mv.proc.disconnect();}catch(e){}
 try{__mv.ws.close();}catch(e){}
 try{__mv.ctx.close();}catch(e){}
 __mv=null; micActive=false;
 var b=document.getElementById('micBtn'); if(b)b.classList.remove('recording');
 setOrbState('idle');
}
async function startMetaVoice(){
 if(__mv){mvStop();return;}
 stopSpeaking(); showLessonBoard(); mvRestoreVisuals();
 var stream=await navigator.mediaDevices.getUserMedia({audio:{echoCancellation:true,noiseSuppression:true}});
 var ctx=new (window.AudioContext||window.webkitAudioContext)({sampleRate:24000});
 await ctx.resume();
 var proto=location.protocol==='https:'?'wss:':'ws:';
 var host=location.hostname==='localhost'?'localhost:5002':location.host;
 var ws=new WebSocket(proto+'//'+host+'/api/ai/meta-voice');
 __mv={ws:ws,ctx:ctx,stream:stream,nextTime:0,sources:[],transcript:''};
 micActive=true;
 var btn=document.getElementById('micBtn'); if(btn)btn.classList.add('recording');
 setOrbState('thinking');
 ws.onopen=function(){
  ws.send(JSON.stringify({type:'start',studentName:window.__studentName||'',courseName:moduleContext.courseName||'',lessonTitle:moduleContext.title||'',resume:mvLoadProgress(),syllabus:(window.__syllabus||[]).map(function(s,i){return (i+1)+'. '+s;}).join(' ')}));
 };
 ws.onmessage=function(ev){
  var d; try{d=JSON.parse(ev.data);}catch(e){return;}
  var m=d.message||{};
  if(d.type==='session.created'){console.log('[muse voice] live',m.session&&m.session.audio.output.voice);setOrbState('speaking');}
  else if(d.type==='response.created'){__mv.transcript='';__mv.interrupted=false;__mv.drewAt=0;__subQ=[];__subSeen=0;__subStart=Date.now();setOrbState('speaking');}
  else if(d.type==='response.output_audio.delta'&&m.delta&&!__mv.interrupted){mvPlay(m.delta);}
  else if(d.type==='response.output_audio_transcript.delta'&&m.delta){
   __mv.transcript+=m.delta; if(__mv.transcript.length-__mv.drewAt>220){__mv.drewAt=__mv.transcript.length;mvVisual(__mv.transcript.slice(-500));}
   __mv.allText=(__mv.allText||'')+m.delta; mvSaveProgress(); mvSubtitle(__mv.transcript); var box=null;var txt=null;
   if(box&&txt){box.style.display='block';var t=__mv.transcript; if(t.length>100){t=t.slice(-100); t=t.slice(t.indexOf(String.fromCharCode(32))+1);} var w=t.split(String.fromCharCode(32)); txt.innerHTML=w.map(function(word,i){var esc=word.replace(/&/g,String.fromCharCode(38)+String.fromCharCode(97)+String.fromCharCode(109)+String.fromCharCode(112)+String.fromCharCode(59)).replace(/</g,String.fromCharCode(38)+String.fromCharCode(108)+String.fromCharCode(116)+String.fromCharCode(59)); return String.fromCharCode(60)+String.fromCharCode(115)+String.fromCharCode(112)+String.fromCharCode(97)+String.fromCharCode(110)+String.fromCharCode(32)+String.fromCharCode(115)+String.fromCharCode(116)+String.fromCharCode(121)+String.fromCharCode(108)+String.fromCharCode(101)+String.fromCharCode(61)+String.fromCharCode(34)+String.fromCharCode(99)+String.fromCharCode(111)+String.fromCharCode(108)+String.fromCharCode(111)+String.fromCharCode(114)+String.fromCharCode(58)+(i>=w.length-3?String.fromCharCode(35)+String.fromCharCode(102)+String.fromCharCode(102)+String.fromCharCode(102):String.fromCharCode(35)+String.fromCharCode(56)+String.fromCharCode(98)+String.fromCharCode(56)+String.fromCharCode(98)+String.fromCharCode(57)+String.fromCharCode(54))+String.fromCharCode(34)+String.fromCharCode(62)+esc+String.fromCharCode(60)+String.fromCharCode(47)+String.fromCharCode(115)+String.fromCharCode(112)+String.fromCharCode(97)+String.fromCharCode(110)+String.fromCharCode(62);}).join(String.fromCharCode(32));}
  }
  else if(d.type==='input_audio_buffer.speech_started'){__mv.interrupted=true;mvFlush();setOrbState('listening');}
  else if(d.type==='conversation.item.input_audio_transcription.completed'&&m.transcript){mvLearnName(m.transcript);} else if(d.type==='response.done'){setOrbState('listening');}
  else if(d.type==='error'){console.log('[muse voice] error',m);}
 };
 ws.onclose=function(){if(__mv)mvStop();};
 ws.onerror=function(){console.log('[muse voice] ws error');};
 var src=ctx.createMediaStreamSource(stream);
 var proc=ctx.createScriptProcessor(4096,1,1);
 __mv.proc=proc;
 proc.onaudioprocess=function(e){
  if(!__mv||__mv.muted||ws.readyState!==1)return;
  var input=e.inputBuffer.getChannelData(0);
  var ratio=ctx.sampleRate/24000;
  var len=Math.floor(input.length/ratio);
  var pcm=new Int16Array(len);
  for(var i=0;i<len;i++){var v=input[Math.floor(i*ratio)];v=Math.max(-1,Math.min(1,v));pcm[i]=v*32767;}
  var bytes=new Uint8Array(pcm.buffer);var bin='';
  for(var j=0;j<bytes.length;j+=8192){bin+=String.fromCharCode.apply(null,bytes.subarray(j,j+8192));}
  mvSend('input_audio_buffer.append',{audio:btoa(bin)});
 };
 src.connect(proc); proc.connect(ctx.destination);
}
function mvPlay(b64){
 var bin=atob(b64);var bytes=new Uint8Array(bin.length);
 for(var i=0;i<bin.length;i++)bytes[i]=bin.charCodeAt(i);
 var pcm=new Int16Array(bytes.buffer);
 var buf=__mv.ctx.createBuffer(1,pcm.length,24000);
 var ch=buf.getChannelData(0);
 for(var j=0;j<pcm.length;j++)ch[j]=pcm[j]/32768;
 var src=__mv.ctx.createBufferSource();src.buffer=buf;src.connect(__mv.ctx.destination);
 var t=Math.max(__mv.ctx.currentTime,__mv.nextTime);
 src.start(t);__mv.nextTime=t+buf.duration;__mv.sources.push(src);
}
function mvFlush(){
 if(!__mv)return;
 __mv.sources.forEach(function(s){try{s.stop();}catch(e){}});
 __mv.sources=[];__mv.nextTime=0;
}
window.toggleMic=function(){ if(!__mv){startMetaVoice().catch(function(e){console.log(e);alert(String.fromCharCode(65)+String.fromCharCode(108)+String.fromCharCode(108)+String.fromCharCode(111)+String.fromCharCode(119)+String.fromCharCode(32)+String.fromCharCode(109)+String.fromCharCode(105)+String.fromCharCode(99)+String.fromCharCode(114)+String.fromCharCode(111)+String.fromCharCode(112)+String.fromCharCode(104)+String.fromCharCode(111)+String.fromCharCode(110)+String.fromCharCode(101));});return;} __mv.muted=!__mv.muted; __mv.stream.getAudioTracks().forEach(function(t){t.enabled=!__mv.muted;}); var b=document.getElementById(String.fromCharCode(109)+String.fromCharCode(105)+String.fromCharCode(99)+String.fromCharCode(66)+String.fromCharCode(116)+String.fromCharCode(110)); if(b)b.classList.toggle(String.fromCharCode(114)+String.fromCharCode(101)+String.fromCharCode(99)+String.fromCharCode(111)+String.fromCharCode(114)+String.fromCharCode(100)+String.fromCharCode(105)+String.fromCharCode(110)+String.fromCharCode(103),!__mv.muted); console.log(String.fromCharCode(91)+String.fromCharCode(109)+String.fromCharCode(117)+String.fromCharCode(115)+String.fromCharCode(101)+String.fromCharCode(32)+String.fromCharCode(118)+String.fromCharCode(111)+String.fromCharCode(105)+String.fromCharCode(99)+String.fromCharCode(101)+String.fromCharCode(93),__mv.muted?String.fromCharCode(109)+String.fromCharCode(117)+String.fromCharCode(116)+String.fromCharCode(101)+String.fromCharCode(100):String.fromCharCode(117)+String.fromCharCode(110)+String.fromCharCode(109)+String.fromCharCode(117)+String.fromCharCode(116)+String.fromCharCode(101)+String.fromCharCode(100)); };
window.startLesson=function(){var c=document.getElementById('consentBar');if(c)c.style.display='none';window.toggleMic();};
function mvVisual(speech){
 console.log('[muse voice] drawing visual');
 fetch(API_BASE+'/ai/visual',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({speech:speech,courseName:moduleContext.courseName||'',lessonTitle:moduleContext.title||''})})
  .then(function(r){return r.json();})
  .then(function(d){if(d.visual){mvSaveVisual(d.visual);renderVisual(d.visual);console.log('[muse voice] visual drawn');}})
  .catch(function(e){console.log('[muse voice] visual fail',e);});
}
function mvLearnName(text){
 if(window.__studentName||!text)return;
 var t=String(text).trim();
 var m=t.match(/(?:my name is|call me|i am|i'm|its|it's)\s+([A-Za-z]{2,20})/i);
 var n=m?m[1]:(t.split(/\s+/).length<=2?t.replace(/[^A-Za-z]/g,''):'');
 if(n&&n.length>=2){n=n.charAt(0).toUpperCase()+n.slice(1).toLowerCase();window.__studentName=n;try{localStorage.setItem('udecca_student_name',n);}catch(e){}console.log('[muse voice] student name',n);}
}

function mvKey(){try{return 'udecca_progress_'+(moduleContext.courseName||'')+'_'+(moduleContext.title||'');}catch(e){return 'udecca_progress';}}
function mvLoadProgress(){try{var p=JSON.parse(localStorage.getItem(mvKey())||'null');return p&&p.tail?p.tail:'';}catch(e){return '';}}
var __mvSaveT=0;
function mvSaveProgress(){var now=Date.now();if(now-__mvSaveT<3000)return;__mvSaveT=now;try{localStorage.setItem(mvKey(),JSON.stringify({name:window.__studentName||'',tail:(__mv.allText||'').slice(-700),at:now}));}catch(e){}}
var __subQ=[],__subSeen=0,__subStart=0,__subTimer=null;
function mvSubtitle(full){
 var parts=full.match(/[^.!?]+[.!?]+|[^.!?]+$/g)||[];
 parts.forEach(function(p,i){p=p.trim();if(!p)return;
  if(i<__subQ.length+__subSeen){ if(__subQ[i-__subSeen]!==undefined)__subQ[i-__subSeen]=p; }
  else __subQ.push(p);
 });
 if(!__subTimer){__subStart=Date.now();__subTimer=setInterval(mvSubTick,90);mvSubTick();}
}
function mvSubTick(){
 var box=document.getElementById('subtitleBox'),txt=document.getElementById('subtitleText');
 if(!box||!txt||!__subQ.length)return;
 var sent=__subQ[0],words=sent.split(' ');
 var spoken=Math.floor((Date.now()-__subStart)/230);
 if(spoken>words.length+1&&__subQ.length>1){__subQ.shift();__subSeen++;__subStart=Date.now();sent=__subQ[0];words=sent.split(' ');spoken=0;}
 box.style.display='block';
 txt.innerHTML=words.map(function(w,i){
  var esc=w.replace(/&/g,'&amp;').replace(/</g,'&lt;');
  var c=i<spoken?'#8b8b96':(i===spoken?'#c4b5fd':'#ffffff');
  return '<span style="color:'+c+'">'+esc+'</span>';
 }).join(' ');
}
document.addEventListener('pointerdown',function(){try{if(__mv&&__mv.ctx&&__mv.ctx.state==='suspended')__mv.ctx.resume();}catch(e){}},{once:false});

function mvSaveVisual(v){try{var k=mvKey()+'_visuals';var a=JSON.parse(localStorage.getItem(k)||'[]');a.push(v);if(a.length>12)a=a.slice(-12);localStorage.setItem(k,JSON.stringify(a));}catch(e){}}
var __mvRestored=false;
function mvRestoreVisuals(){if(__mvRestored)return;__mvRestored=true;try{var a=JSON.parse(localStorage.getItem(mvKey()+'_visuals')||'[]');a.forEach(function(v){renderVisual(v);});if(a.length)console.log('[muse voice] restored',a.length,'diagrams');}catch(e){}}
