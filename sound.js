(()=>{
const $=id=>document.getElementById(id),A=window.radioAssets||{},key='dunkerque23';
const hasRadio=location.hostname==='127.0.0.1'&&!!document.querySelector('meta[name="port-radio"][content="local-v23"]');
const builtins=(A.builtins||[]).map((t,i)=>({...t,kind:'builtin',key:'b'+i}));
const gameTracks=(A.tracks||[]).map((t,i)=>({...t,kind:'game',key:'g'+t.id,title:'港口原声 · '+String(i+1).padStart(2,'0')}));
const modes=['顺序循环','单曲循环','随机播放'];

const prefs={group:'builtin',index:0,mode:0,names:{},score:55,portFX:22,scoreOn:true,portFXOn:false};
try{Object.assign(prefs,JSON.parse(localStorage.getItem(key)))}catch{}
if(prefs.group==='game'&&!hasRadio){prefs.group='builtin';prefs.index=0}
const save=()=>{try{localStorage.setItem(key,JSON.stringify(prefs))}catch{}};
const fmt=s=>{s=Math.max(0,Number(s)||0);return Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0')};
const b64Blob=(str,mime)=>{const bin=atob(str),arr=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)arr[i]=bin.charCodeAt(i);return URL.createObjectURL(new Blob([arr],{type:mime}))};

const activeList=()=>prefs.group==='game'&&hasRadio&&gameTracks.length?gameTracks:builtins;
const curTrack=()=>{const ls=activeList();if(!ls.length)return null;if(prefs.index<0||prefs.index>=ls.length)prefs.index=0;return ls[prefs.index]};
const trackLabel=t=>t?(prefs.names[t.key]||t.title):'无曲目';

const scoreEl=new Audio();scoreEl.preload='auto';scoreEl.playsInline=true;
const fxEl=new Audio();fxEl.preload='auto';fxEl.loop=true;fxEl.playsInline=true;
if(A.seaUrl)fxEl.src=A.seaUrl;else if(A.sea)fxEl.src=b64Blob(A.sea,'audio/mpeg');
const blobCache=new Map();

let scoreWanted=!!prefs.scoreOn,fxWanted=!!prefs.portFXOn;
let blockedScore=false,blockedFX=false,busy=false,error='',drag=false,epoch=0,worker=null,workerURL=null,wasmBytes=null,tabHidden=false,everActed=false;
const panel=$('mixer'),hint=$('startSound'),status=$('info18');

if(hasRadio)setInterval(()=>{fetch('alive',{cache:'no-store'}).catch(()=>{})},30000);

function applyVolumes(){
 scoreEl.volume=scoreWanted?Math.max(0,Math.min(1,prefs.score/100)):0;
 fxEl.volume=fxWanted?Math.max(0,Math.min(1,prefs.portFX/100)):0;
}

function updateList(){
 const col=$('collection');
 col.options[0].text='内置原声  ·  '+builtins.length;
 col.options[1].text=hasRadio?'游戏港口曲库  ·  '+gameTracks.length:'游戏港口曲库（需电台）';
 col.options[1].disabled=!hasRadio||!gameTracks.length;
 col.value=(prefs.group==='game'&&hasRadio)?'game':'builtin';
 const ls=activeList();
 $('list18').replaceChildren(...ls.map((t,i)=>new Option(trackLabel(t)+'    '+fmt(t.duration),i)));
 if(ls.length)$('list18').value=prefs.index;
 $('title18').textContent=trackLabel(curTrack());
 $('link18').hidden=true;col.options[1].hidden=!hasRadio;
}

function display(){
 applyVolumes();
 const scorePlaying=scoreWanted&&!scoreEl.paused&&!scoreEl.ended&&!busy;
 const fxPlaying=fxWanted&&!fxEl.paused;
 const waitScore=scoreWanted&&blockedScore&&!tabHidden;
 const waitFX=fxWanted&&blockedFX&&!tabHidden;

 $('musicBtn').classList.toggle('playing',scoreWanted);
 $('musicBtn').setAttribute('aria-pressed',String(scoreWanted));
 $('musicBtn').toggleAttribute('data-wait',waitScore);
 $('musicBtn').title=(scoreWanted?'暂停':'播放')+'港口配乐 · '+trackLabel(curTrack());

 $('fxBtn').classList.toggle('playing',fxWanted);
 $('fxBtn').setAttribute('aria-pressed',String(fxWanted));
 $('fxBtn').toggleAttribute('data-wait',waitFX);
 $('fxBtn').title=(fxWanted?'关闭':'开启')+'海港环境声';
 $('fxWave').style.display=fxWanted?'':'none';
 $('fxMute').style.display=fxWanted?'none':'';

 $('listen').classList.toggle('playing',scorePlaying||fxPlaying||!panel.hidden);
 $('mode18').textContent=modes[prefs.mode];
 $('play').textContent=busy?'···':scoreWanted?'Ⅱ':'▶';
 $('play').setAttribute('aria-label',scoreWanted?'暂停':'播放');

 hint.hidden=tabHidden||!panel.hidden||everActed||!(waitScore||waitFX);
 if(!hint.hidden)hint.textContent='轻触播放'+(waitScore&&waitFX?'配乐与环境声':waitScore?'马赛港配乐':'海港环境声');

 const t=curTrack();
 status.textContent=error||(busy?'正在解码曲目…':scorePlaying?(t?.sub||'World of Warships 原声')+' · 播放中':waitScore?'轻触画面或点 ▶ 开始播放':scoreWanted?'准备播放…':'已暂停');

 $('score').value=prefs.score;$('scoreLevel').value=prefs.score+'%';
 $('scoreSwitch').setAttribute('aria-pressed',String(scoreWanted));
 $('portFX').value=prefs.portFX;$('portFXLevel').value=prefs.portFX+'%';
 $('portFXSwitch').setAttribute('aria-pressed',String(fxWanted));
 save();tick();
}

function tick(){
 const t=curTrack();
 const dur=Number.isFinite(scoreEl.duration)&&scoreEl.duration>0?scoreEl.duration:(t?.duration||0);
 const cur=drag?(+$('timeline').value/1000*dur):(scoreEl.currentTime||0);
 $('elapsed').value=fmt(cur);
 $('duration').value=fmt(dur);
 if(!drag&&dur>0)$('timeline').value=Math.round(Math.min(1,cur/dur)*1000);
}
setInterval(tick,250);

function cancelDecode(){
 epoch++;
 if(worker){try{worker.terminate()}catch{}worker=null}
 busy=false;
}

async function ensureGameTrackURL(t){
 if(blobCache.has(t.key))return blobCache.get(t.key);
 if(!hasRadio)throw Error('请双击「敦刻尔克号 · 港口电台」以加载游戏曲库');
 const res=await fetch(String(t.id),{cache:'no-store',signal:AbortSignal.timeout(15000)});
 if(!res.ok)throw Error('无法从游戏包读取 WEM '+t.id);
 const data=await res.arrayBuffer();
 if(!wasmBytes){
  const [wr,jr,wk]=await Promise.all([
   fetch('vgmstream-cli.wasm',{cache:'force-cache'}).then(r=>r.arrayBuffer()),
   fetch('vgmstream-cli.js',{cache:'force-cache'}).then(r=>r.text()),
   fetch('worker.txt',{cache:'force-cache'}).then(r=>r.text())
  ]);
  wasmBytes=new Uint8Array(wr);
  workerURL=URL.createObjectURL(new Blob([wk.replace('/*CLI*/',jr)],{type:'text/javascript'}));
 }
 const wavBuf=await new Promise((yes,no)=>{
  const w=new Worker(workerURL);worker=w;
  const done=()=>{try{w.terminate()}catch{}if(worker===w)worker=null};
  w.onerror=e=>{done();no(Error(e.message||'解码器启动失败'))};
  w.onmessage=e=>{done();if(typeof e.data==='string')no(Error('音频解码失败'));else yes(e.data)};
  w.postMessage({binary:wasmBytes.slice(),bytes:data},[data]);
 });
 const url=URL.createObjectURL(new Blob([wavBuf],{type:'audio/wav'}));
 blobCache.set(t.key,url);
 return url;
}

async function loadTrack(autoPlay){
 cancelDecode();
 error='';
 const t=curTrack();
 if(!t){display();return}
 const token=epoch;
 let url=blobCache.get(t.key);
 if(!url){
  if(t.kind==='builtin'&&t.url){
   url=t.url;
   blobCache.set(t.key,url);
  }else if(t.kind==='builtin'&&t.mp3){
   url=b64Blob(t.mp3,'audio/mpeg');
   blobCache.set(t.key,url);
  }else{
   busy=true;display();
   try{url=await ensureGameTrackURL(t)}
   catch(e){if(token!==epoch)return;busy=false;scoreWanted=false;prefs.scoreOn=false;error=e.message;display();return}
   if(token!==epoch)return;
   busy=false;
  }
 }
 if(scoreEl.dataset.key!==t.key){
  scoreEl.pause();
  scoreEl.src=url;
  scoreEl.dataset.key=t.key;
  scoreEl.currentTime=0;
 }
 if(autoPlay&&scoreWanted&&!tabHidden){
  applyVolumes();
  try{
   await scoreEl.play();
   if(token!==epoch)return;
   blockedScore=false;
  }catch(e){
   if(token!==epoch)return;
   if(e?.name==='NotAllowedError'||e?.name==='AbortError'){blockedScore=true}
   else{error='无法播放当前音频';scoreWanted=false;prefs.scoreOn=false}
  }
 }
 display();
}

function startFX(){
 if(!fxWanted||tabHidden||!fxEl.src)return;
 applyVolumes();
 fxEl.play().then(()=>{blockedFX=false;display()}).catch(e=>{
  if(e?.name==='NotAllowedError'||e?.name==='AbortError')blockedFX=true;
  display();
 });
}

function pauseScore(){
 cancelDecode();
 scoreWanted=false;prefs.scoreOn=false;blockedScore=false;
 scoreEl.pause();
 display();
}

function stopFX(){
 fxWanted=false;prefs.portFXOn=false;blockedFX=false;
 fxEl.pause();
 display();
}

function stopEverything(){
 everActed=true;
 cancelDecode();
 scoreWanted=false;prefs.scoreOn=false;blockedScore=false;
 fxWanted=false;prefs.portFXOn=false;blockedFX=false;
 scoreEl.pause();
 try{scoreEl.currentTime=0}catch{}
 fxEl.pause();
 error='';
 display();
}

function toggleScore(){
 everActed=true;
 if(scoreWanted)pauseScore();
 else{
  scoreWanted=true;prefs.scoreOn=true;if(!prefs.score)prefs.score=55;
  loadTrack(true);
 }
}

function toggleFX(){
 everActed=true;
 if(fxWanted)stopFX();
 else{
  fxWanted=true;prefs.portFXOn=true;if(!prefs.portFX)prefs.portFX=22;
  startFX();display();
 }
}

function choose(i,autoPlay=true){
 const ls=activeList();if(!ls.length)return;
 prefs.index=(i%ls.length+ls.length)%ls.length;
 updateList();
 if(autoPlay){everActed=true;scoreWanted=true;prefs.scoreOn=true}
 loadTrack(autoPlay);
}

function stepTrack(dir){
 const ls=activeList();if(!ls.length)return;
 if(prefs.mode===2&&ls.length>1){
  let n=prefs.index;while(n===prefs.index)n=Math.floor(Math.random()*ls.length);
  choose(n,true);
 }else choose(prefs.index+dir,true);
}

scoreEl.addEventListener('ended',()=>{
 if(!scoreWanted)return;
 if(prefs.mode===1){scoreEl.currentTime=0;scoreEl.play().catch(()=>{});}
 else stepTrack(1);
});
scoreEl.addEventListener('playing',()=>{blockedScore=false;display()});
scoreEl.addEventListener('pause',()=>{display()});
fxEl.addEventListener('playing',()=>{blockedFX=false;display()});
fxEl.addEventListener('pause',()=>{display()});

function show(v){panel.hidden=!v;$('listen').setAttribute('aria-expanded',String(v));display()}

$('musicBtn').onclick=toggleScore;
$('fxBtn').onclick=toggleFX;
$('listen').onclick=()=>show(panel.hidden);
$('mixClose').onclick=()=>show(false);
$('play').onclick=toggleScore;
$('stopAll').onclick=stopEverything;
$('prev').onclick=()=>stepTrack(-1);
$('next').onclick=()=>stepTrack(1);
$('mode18').onclick=()=>{prefs.mode=(prefs.mode+1)%3;display()};
$('collection').onchange=e=>{
 const g=e.target.value;
 if(g==='game'&&!hasRadio){e.target.value='builtin';return}
 prefs.group=g;prefs.index=0;updateList();loadTrack(scoreWanted);
};
$('list18').onchange=e=>choose(+e.target.value,true);
$('rename').onclick=()=>{
 const t=curTrack();if(!t)return;
 const v=prompt('自定义曲名，留空恢复默认',trackLabel(t));
 if(v!==null){const s=v.trim().slice(0,40);if(s)prefs.names[t.key]=s;else delete prefs.names[t.key];updateList();display()}
};
$('timeline').oninput=()=>{drag=true;tick()};
$('timeline').onchange=e=>{
 drag=false;
 const t=curTrack(),dur=Number.isFinite(scoreEl.duration)&&scoreEl.duration>0?scoreEl.duration:(t?.duration||0);
 if(dur>0)try{scoreEl.currentTime=+e.target.value/1000*dur}catch{}
 tick();
};
$('scoreSwitch').onclick=toggleScore;
$('score').oninput=e=>{
 everActed=true;prefs.score=+e.target.value;
 if(prefs.score===0&&scoreWanted)pauseScore();
 else if(prefs.score>0&&!scoreWanted){scoreWanted=true;prefs.scoreOn=true;loadTrack(true)}
 else display();
};
$('portFXSwitch').onclick=toggleFX;
$('portFX').oninput=e=>{
 everActed=true;prefs.portFX=+e.target.value;
 if(prefs.portFX===0&&fxWanted)stopFX();
 else if(prefs.portFX>0&&!fxWanted){fxWanted=true;prefs.portFXOn=true;startFX();display()}
 else display();
};

hint.onclick=()=>{
 everActed=true;
 if(scoreWanted)loadTrack(true);
 if(fxWanted)startFX();
 display();
};

// First-gesture auto-unlock ONLY if the user hasn't interacted yet and still wants audio enabled
function firstGesture(e){
 if(everActed||tabHidden||e?.button>0||e?.target?.closest?.('#mixer,#musicBtn,#fxBtn,#listen,#startSound'))return;
 everActed=true;
 if(scoreWanted&&scoreEl.paused)loadTrack(true);
 if(fxWanted&&fxEl.paused)startFX();
 display();
}
document.addEventListener('pointerdown',e=>{if(!panel.hidden&&!e.target.closest('#mixer,#listen,#musicBtn,#fxBtn'))show(false)});
document.addEventListener('click',firstGesture);
document.addEventListener('keydown',e=>{if(e.key==='Escape'||e.code==='KeyH')show(false)});
document.addEventListener('visibilitychange',()=>{
 tabHidden=document.hidden;
 if(tabHidden){scoreEl.pause();fxEl.pause()}
 else{
  if(scoreWanted&&scoreEl.src)scoreEl.play().catch(()=>{});
  if(fxWanted&&fxEl.src)fxEl.play().catch(()=>{});
 }
 display();
});

updateList();
if(scoreWanted)loadTrack(true);
else display();
if(fxWanted)startFX();
})();
