/* VS-SIMPLE-0 - delete old, simple only */
(function(){
if(window.__vsSimple0) return; window.__vsSimple0 = true;
window.__adaEBVSReal = true; window.__adaEBVSImage = true; window.__adaEBVSExact = true; window.__adaEBVSExact2026 = true; window.__adaVSRestart = true; window.__adaVSRestart2 = true; window.__vsMinFix = true; window.__vsMinFix2 = true;
var WALL = 'https://images.unsplash.com/photo-1506905925346-21bda4d32df4?w=1920&q=80';
function build(win){
  if(win.getAttribute('data-vs-simple')) return;
  win.setAttribute('data-vs-simple','1'); win.setAttribute('data-vs-restart','1'); win.setAttribute('data-vs-real','1');
  win.style.cssText='position:relative;display:flex;flex-direction:column;height:100%;background:#1e1e1e;color:#d4d4d4;font-family:Segoe UI,Arial;overflow:hidden;';
  win.innerHTML = ''
    + '<div style="display:flex;align-items:center;gap:10px;background:#323233;padding:8px 12px;font-size:13px;"><b style="color:#fff;">Visual Studio Code</b><span style="color:#999;">File</span><span style="color:#999;">Edit</span><span style="color:#999;">View</span><span style="color:#999;">Run</span><span style="color:#999;">Terminal</span><span style="margin-left:auto;cursor:pointer;" data-s="min">_</span><span style="cursor:pointer;" data-s="max">[]</span><span style="cursor:pointer;" data-s="close">X</span></div>'
    + '<div style="display:flex;flex:1;min-height:0;">'
    + '<div style="width:180px;background:#252526;padding:10px;font-size:12px;"><b style="color:#fff;">EXPLORER</b><div style="margin-top:10px;color:#999;">No folder opened</div><button data-s="new" style="width:100%;background:#0e639c;color:#fff;border:0;border-radius:4px;padding:8px;margin-top:10px;cursor:pointer;">+ New File</button><div id="vsSimpleList" style="margin-top:10px;"></div></div>'
    + '<div style="flex:1;display:flex;flex-direction:column;min-width:0;"><div style="padding:8px 12px;background:#1e1e1e;border-bottom:1px solid #333;font-size:12px;color:#fff;"><span id="vsSimpleTab">Welcome</span></div><textarea id="vsSimpleCode" style="flex:1;background:#1e1e1e;color:#d4d4d4;border:0;padding:14px;font-family:Consolas,monospace;font-size:14px;outline:none;resize:none;" placeholder="# Type your Python code here\nprint(&quot;Hello, Joel&quot;)"></textarea><div style="display:flex;gap:8px;padding:8px 12px;background:#252526;"><button data-s="run" style="background:#0e639c;color:#fff;border:0;border-radius:4px;padding:7px 16px;cursor:pointer;">Run</button><button data-s="save" style="background:#333;color:#fff;border:1px solid #444;border-radius:4px;padding:7px 16px;cursor:pointer;">Save</button></div><div id="vsSimpleOut" style="background:#000;color:#4ec9b0;padding:10px 12px;font-family:Consolas,monospace;font-size:12px;min-height:60px;">Terminal - Click Run</div></div>'
    + '</div>'
    + '<div style="background:#007acc;color:#fff;padding:4px 10px;font-size:11px;">Python 3.12 - UTF-8 - Ln 1, Col 1</div>';
  var files = [];
  function wire(){
    win.querySelectorAll('[data-s]').forEach(function(b){ if(b.getAttribute('data-w')) return; b.setAttribute('data-w','1'); b.onclick=function(){
      var a=b.getAttribute('data-s');
      if(a==='close' || a==='min'){ win.style.display='none'; showDesktop(); }
      if(a==='max'){ win.style.height = (win.style.height==='100%'?'':'100%'); }
      if(a==='new'){ var n = prompt('File name:', 'hello.py'); if(!n) return; files.push(n); var l=win.querySelector('#vsSimpleList'); l.innerHTML = files.map(function(f){ return '<div data-f="'+f+'" style="padding:6px;cursor:pointer;color:#ccc;">'+f+'</div>'; }).join(''); win.querySelector('#vsSimpleTab').textContent=n; win.querySelector('#vsSimpleCode').value=''; wire2(); }
      if(a==='run'){ var code=win.querySelector('#vsSimpleCode').value; var out=win.querySelector('#vsSimpleOut'); var m=code.match(/print\(['\"](.*)['\"]\)/); out.textContent='> python '+(win.querySelector('#vsSimpleTab').textContent||'hello.py')+'\n'+(m?m[1]:'Hello, Joel'); }
      if(a==='save'){ win.querySelector('#vsSimpleOut').textContent='Saved.'; }
    }; });
  }
  function wire2(){ win.querySelectorAll('[data-f]').forEach(function(b){ b.onclick=function(){ win.querySelector('#vsSimpleTab').textContent=b.getAttribute('data-f'); }; }); }
  function showDesktop(){
    var board = win.parentElement; if(board){ board.style.background='#000 url('+WALL+') center/cover no-repeat'; }
    var bar=document.getElementById('vsSimpleBar'); if(!bar){ bar=document.createElement('div'); bar.id='vsSimpleBar'; bar.style.cssText='position:fixed;bottom:0;left:0;right:0;height:48px;background:#141414;display:flex;align-items:center;justify-content:center;gap:12px;z-index:6000;'; bar.innerHTML='<button id="vsSimpleBack" style="background:#0e639c;color:#fff;border:0;border-radius:6px;padding:8px 18px;cursor:pointer;">Open VS Code</button><span style="color:#fff;font-size:12px;">Virtual PC - Minimised</span>'; document.body.appendChild(bar); bar.querySelector('#vsSimpleBack').onclick=function(){ win.style.display='flex'; bar.style.display='none'; }; } bar.style.display='flex';
  }
  wire();
}
setInterval(function(){
  var all=document.querySelectorAll('div');
  for(var i=0;i<all.length;i++){
    var el=all[i]; var t=el.textContent||'';
    if(t.indexOf('Visual Studio Code')!==-1 && t.indexOf('Editing evolved')!==-1 && el.innerHTML && el.innerHTML.length>800){
      var cur=el; for(var d=0;d<6 && cur.parentElement; d++){ cur=cur.parentElement; if(cur.textContent.indexOf('File')!==-1) break; }
      if(cur && cur.innerHTML.length>1200){ build(cur); }
      break;
    }
  }
}, 300);
})();
