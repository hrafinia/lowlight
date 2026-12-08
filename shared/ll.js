/* Lowlight system layer: trophies, screenshots, clips. Shared by the home screen and every game. */
(function(){
/* ---- per-user storage: every key is filed under the signed-in user, except system keys ---- */
const SP=Storage.prototype,rawGet=SP.getItem,rawSet=SP.setItem,rawRem=SP.removeItem;
const SYSTEM=new Set(['ll-users','ll-active','ll-system','ll-installed']);
let LS=null;try{LS=window.localStorage;}catch(e){}
function uid(){try{return LS?rawGet.call(LS,'ll-active')||'':'';}catch(e){return '';}}
function ns(k){k=String(k);const u=uid();return (u&&!SYSTEM.has(k)&&!k.startsWith('u:'))?`u:${u}:${k}`:k;}
if(LS){SP.getItem=function(k){return rawGet.call(this,this===LS?ns(k):k);};SP.setItem=function(k,v){return rawSet.call(this,this===LS?ns(k):k,v);};SP.removeItem=function(k){return rawRem.call(this,this===LS?ns(k):k);};}
const RAW={get:k=>{try{return rawGet.call(LS,k);}catch(e){return null;}},set:(k,v)=>{try{rawSet.call(LS,k,v);}catch(e){}},rem:k=>{try{rawRem.call(LS,k);}catch(e){}},keys:()=>{try{return Object.keys(LS);}catch(e){return [];}}};
function sys(){try{return JSON.parse(RAW.get('ll-system')||'{}');}catch(e){return {};}}
const DEF={
  fire:{name:'Firebreak',list:[['first','First blood','Get your first kill.','b'],['head','Clean shot','Finish someone with a headshot.','b'],['streak5','Five in a row','Five kills without dying.','s'],['streak10','Untouchable','Ten kills without dying.','g'],['win','Last one standing','Win a match.','g']]},
  dead:{name:'Dead Hours',list:[['w1','Sundown','Clear the first wave.','b'],['w3','Still breathing','Clear wave 3.','b'],['w6','Long night','Clear wave 6.','s'],['w10','Dawn','Clear wave 10.','g'],['k50','Body count','Put down 50 infected in one run.','s']]},
  breath:{name:'Last Breath',list:[['power','Lights on','Bring the power back.','b'],['door','Four digits','Open the locked door.','b'],['heads','The table is set','Place all three heads.','s'],['escape','Out','Get out of the house.','g']]},
  red:{name:'Redline',list:[['finish','Checkered','Finish a race.','b'],['drift','Sideways','Fill the boost bar by drifting.','b'],['podium','Podium','Finish in the top three.','s'],['win','Redline','Win a race.','g']]},
  static:{name:'Static',list:[['w5','Signal strength','Reach wave 5.','b'],['x8','Full multiplier','Hit an x8 multiplier.','s'],['s50k','Interference','Score 50,000.','g']]},
  tower:{name:'Tower',list:[['f10','Ten floors','Stack 10.','b'],['clean5','Steady hands','Five clean drops in a row.','s'],['f30','Skyline','Stack 30.','g']]},
  bloodrite:{name:'Bloodrite',list:[['win','Blood spilled','Win a match.','b'],['combo5','Five-hit string','Land a five-hit combo.','b'],['flawless','Untouched','Win a round without taking damage.','s'],['merciless','Merciless','Perform a finisher.','s'],['champion','Pit champion','Win a match on Brutal.','g']]},
  ronin:{name:'Ronin',list:[['duel','First duel','Win a match.','b'],['parry','Turned aside','Parry an attack.','b'],['flow','Flowing water','Chain five cuts.','s'],['clean','Not a scratch','Win a round without taking damage.','s'],['final','The last cut','Perform a finishing cut.','s'],['master','Sword saint','Win a match on Brutal.','g']]},
  kickoff:{name:'Kickoff',list:[['goal','On the board','Score a goal.','b'],['aerial','Airborne','Score while the ball is above the crossbar height.','s'],['win','Final whistle','Win a match.','b'],['shutout','Clean sheet','Win without conceding.','g']]},
  rush:{name:'Temple Rush',list:[['m500','Five hundred','Run 500 m.','b'],['m2000','Long run','Run 2,000 m.','s'],['gems100','Pockets full','Collect 100 gems in one run.','s'],['m5000','Untouchable','Run 5,000 m.','g']]},
  getaway:{name:'Getaway',list:[['heat','Heat','Get the police on you.','b'],['cash10k','Payday','Carry $10,000 at once.','s'],['stars5','Most wanted','Reach five stars.','g'],['lose','Ghost','Lose the police after three stars.','s'],['survive','Clean getaway','Stay free for three minutes.','g']]},
  sky:{name:'Sky Ace',list:[['first','Splash one','Shoot down your first jet.','b'],['w5','Squadron','Reach wave 5.','s'],['k25','Ace of aces','Shoot down 25 jets in one sortie.','g']]},
  breaker:{name:'Breaker',list:[['l1','Clean sweep','Clear the first board.','b'],['combo','Chain','Break 12 bricks without touching the paddle.','s'],['l5','Deep','Reach board 5.','g']]},
  golf:{name:'Fairway',list:[['ace','Hole in one','Sink a hole in one shot.','s'],['par','Card','Finish all nine holes.','b'],['under','Under par','Finish the course under par.','g']]},
  gems:{name:'Gemfall',list:[['c5','Five in a row','Match five gems at once.','b'],['cas','Cascade','Get a four-step cascade.','s'],['k50','Fifty thousand','Score 50,000 in one round.','g']]}
};
const PTS={b:15,s:30,g:90};
const TIER={b:'Bronze',s:'Silver',g:'Gold'};
function getT(){try{return JSON.parse(localStorage.getItem('ll-trophies')||'{}');}catch(e){return {};}}
function setT(o){try{localStorage.setItem('ll-trophies',JSON.stringify(o));}catch(e){}}
/* ---- IndexedDB ---- */
let dbp=null;
function db(){if(dbp)return dbp;dbp=new Promise((res,rej)=>{let r;try{r=indexedDB.open('lowlight',1);}catch(e){rej(e);return;}r.onupgradeneeded=()=>{const d=r.result;if(!d.objectStoreNames.contains('media'))d.createObjectStore('media',{keyPath:'id',autoIncrement:true});};r.onsuccess=()=>res(r.result);r.onerror=()=>rej(r.error);});return dbp;}
async function put(rec){rec.user=uid();const d=await db();return new Promise((res,rej)=>{const tx=d.transaction('media','readwrite');tx.objectStore('media').add(rec);tx.oncomplete=()=>res();tx.onerror=()=>rej(tx.error);});}
async function all(){const d=await db();return new Promise((res,rej)=>{const q=d.transaction('media').objectStore('media').getAll();q.onsuccess=()=>{const u=uid(),first=sys().firstUser;res(q.result.filter(r=>!u||r.user===u||(!r.user&&u===first)).sort((a,b)=>b.t-a.t));};q.onerror=()=>rej(q.error);});}
async function del(id){const d=await db();return new Promise((res)=>{const tx=d.transaction('media','readwrite');tx.objectStore('media').delete(id);tx.oncomplete=()=>res();});}
/* ---- UI ---- */
let ui=null;
function mkUI(){if(ui)return ui;const st=document.createElement('style');st.textContent=`
.ll-wrap{position:fixed;top:18px;right:18px;z-index:9999;display:flex;flex-direction:column;gap:8px;pointer-events:none;font:500 14px Archivo,system-ui,sans-serif;color:#f2f0ec}
.ll-t{display:flex;align-items:center;gap:12px;min-width:280px;max-width:360px;padding:10px 14px 10px 10px;background:rgba(18,18,20,.92);border-radius:12px;box-shadow:0 10px 30px rgba(0,0,0,.5);animation:llin .45s cubic-bezier(.2,.8,.2,1),llout .5s 4.2s forwards}
.ll-t .ic{flex:none;width:40px;height:40px;border-radius:10px;display:grid;place-items:center;background:#2a2a2e}
.ll-t .ic i{width:18px;height:22px;clip-path:polygon(15% 0,85% 0,85% 35%,62% 55%,62% 75%,82% 85%,82% 100%,18% 100%,18% 85%,38% 75%,38% 55%,15% 35%)}
.ll-t small{display:block;opacity:.6;font-size:12px;letter-spacing:.5px}.ll-t b{font-weight:700}
.ll-rec{position:fixed;top:18px;left:50%;transform:translateX(-50%);z-index:9999;display:none;align-items:center;gap:8px;padding:6px 14px;border-radius:999px;background:rgba(18,18,20,.85);font:600 13px Archivo,system-ui,sans-serif;color:#f2f0ec;pointer-events:none}
.ll-rec.on{display:flex}.ll-rec i{width:10px;height:10px;border-radius:50%;background:#ff3b30;animation:llb 1s infinite}
.ll-flash{position:fixed;inset:0;z-index:9998;background:#fff;opacity:0;pointer-events:none;transition:opacity .35s}
@keyframes llin{from{opacity:0;transform:translateX(40px)}to{opacity:1;transform:none}}@keyframes llout{to{opacity:0;transform:translateX(30px)}}@keyframes llb{50%{opacity:.2}}`;
  document.head.appendChild(st);const w=document.createElement('div');w.className='ll-wrap';const r=document.createElement('div');r.className='ll-rec';r.innerHTML='<i></i><span>REC 0:00</span>';const f=document.createElement('div');f.className='ll-flash';
  document.body.append(w,r,f);ui={w,r,f};return ui;}
const TC={b:'#c98a55',s:'#c9ccd2',g:'#e6c25a'};
function toast(title,sub,col='#f2f0ec',icon=true){const u=mkUI();const d=document.createElement('div');d.className='ll-t';d.innerHTML=`<div class="ic">${icon?`<i style="background:${col}"></i>`:'<span style="font-size:18px">◉</span>'}</div><div><small></small><b></b></div>`;d.querySelector('small').textContent=sub;d.querySelector('b').textContent=title;u.w.appendChild(d);setTimeout(()=>d.remove(),4800);}
let AC=null;function chime(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime;[784,1046.5,1318.5].forEach((f,i)=>{const o=AC.createOscillator(),g=AC.createGain();o.type='sine';o.frequency.value=f;g.gain.setValueAtTime(.0001,t+i*.07);g.gain.linearRampToValueAtTime(.07,t+i*.07+.01);g.gain.exponentialRampToValueAtTime(.0001,t+i*.07+.9);o.connect(g).connect(AC.destination);o.start(t+i*.07);o.stop(t+i*.07+1);});}catch(e){}}
function shutter(){try{AC=AC||new (window.AudioContext||window.webkitAudioContext)();const t=AC.currentTime,b=AC.createBuffer(1,AC.sampleRate*.08,AC.sampleRate),c=b.getChannelData(0);for(let i=0;i<c.length;i++)c[i]=(Math.random()*2-1)*(1-i/c.length);const s=AC.createBufferSource(),g=AC.createGain();s.buffer=b;g.gain.value=.25;s.connect(g).connect(AC.destination);s.start(t);}catch(e){}}
/* ---- wallet & notifications ---- */
const TROPHY_PAY={b:1,s:3,g:10};
function getW(){try{const w=JSON.parse(localStorage.getItem('ll-wallet')||'null');if(w&&typeof w.bal==='number')return w;}catch(e){}return {bal:0,tx:[]};}
function setW(w){try{localStorage.setItem('ll-wallet',JSON.stringify(w));}catch(e){}}
function addTx(amount,label){const w=getW();w.bal=Math.round((w.bal+amount)*100)/100;w.tx.unshift({a:amount,l:label,t:Date.now()});w.tx=w.tx.slice(0,80);setW(w);return w;}
function getN(){try{return JSON.parse(localStorage.getItem('ll-notes')||'[]');}catch(e){return [];}}
function note(title,sub,kind){const n=getN();n.unshift({title,sub,kind,t:Date.now(),read:false});try{localStorage.setItem('ll-notes',JSON.stringify(n.slice(0,60)));}catch(e){}}
/* ---- daily activity ---- */
const today=()=>{const d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();};
function getD(){let d=null;try{d=JSON.parse(localStorage.getItem('ll-daily')||'null');}catch(e){}if(!d||d.date!==today())d={date:today(),c:{},games:[],claimed:{}};return d;}
function setD(d){try{localStorage.setItem('ll-daily',JSON.stringify(d));}catch(e){}}
function bump(k,v){const d=getD();if(k==='play'){if(!d.games.includes(v))d.games.push(v);d.c.play=d.games.length;}else d.c[k]=(d.c[k]||0)+1;setD(d);}
/* ---- capture ---- */
let game=null,canvas=null,pendingShot=false,rec=null,recStart=0,recThumbPending=false,recThumb=null,recTimer=null;
function thumbFrom(src,w=480){const c=document.createElement('canvas');const r=src.height/src.width;c.width=w;c.height=Math.round(w*r);c.getContext('2d').drawImage(src,0,0,c.width,c.height);return c.toDataURL('image/jpeg',.82);}
function grab(){if(!canvas)return;try{const full=canvas.toDataURL('image/jpeg',.9);const thumb=thumbFrom(canvas);fetch(full).then(r=>r.blob()).then(blob=>put({game,type:'shot',blob,thumb,t:Date.now()})).then(()=>{bump('shot');toast('Screenshot saved','Captures','#f2f0ec',false);}).catch(()=>toast('Could not save screenshot','Captures','#f2f0ec',false));
  const u=mkUI();u.f.style.transition='none';u.f.style.opacity=.55;requestAnimationFrame(()=>{u.f.style.transition='opacity .35s';u.f.style.opacity=0;});shutter();}catch(e){toast('Could not capture this frame','Captures','#f2f0ec',false);}}
function startRec(){if(!canvas||!canvas.captureStream||!window.MediaRecorder){toast('Clips are not supported in this browser','Captures','#f2f0ec',false);return;}
  const types=['video/webm;codecs=vp9','video/webm;codecs=vp8','video/webm','video/mp4'];const mt=types.find(t=>MediaRecorder.isTypeSupported&&MediaRecorder.isTypeSupported(t));let chunks=[];
  try{rec=new MediaRecorder(canvas.captureStream(30),mt?{mimeType:mt,videoBitsPerSecond:5e6}:undefined);}catch(e){toast('Clips are not supported in this browser','Captures','#f2f0ec',false);return;}
  rec.ondataavailable=e=>{if(e.data&&e.data.size)chunks.push(e.data);};
  rec.onstop=()=>{const blob=new Blob(chunks,{type:rec.mimeType||'video/webm'});note('Clip saved',DEF[game]?DEF[game].name:'Captures','capture');const dur=(performance.now()-recStart)/1000;put({game,type:'clip',blob,thumb:recThumb,dur,t:Date.now()}).then(()=>toast(`Clip saved · ${Math.round(dur)}s`,'Captures','#f2f0ec',false));rec=null;mkUI().r.classList.remove('on');clearInterval(recTimer);};
  rec.start(500);recStart=performance.now();recThumbPending=true;const u=mkUI();u.r.classList.add('on');recTimer=setInterval(()=>{const s=Math.floor((performance.now()-recStart)/1000);u.r.querySelector('span').textContent=`REC ${Math.floor(s/60)}:${String(s%60).padStart(2,'0')}`;if(s>=60)stopRec();},250);}
function stopRec(){if(rec&&rec.state!=='inactive')rec.stop();}
function onKey(e){if(e.repeat)return;if(e.code==='KeyP'){pendingShot=true;}else if(e.code==='KeyJ'){rec?stopRec():startRec();}}
const LL={
  DEF,PTS,TIER,TC,getT,all,del,RAW,uid,sys,
  init(g,c){game=g;canvas=c;bump('play',g);mkUI();addEventListener('keydown',onKey);addEventListener('pagehide',stopRec);},
  frame(){if(pendingShot){pendingShot=false;grab();}if(recThumbPending&&canvas){recThumbPending=false;try{recThumb=thumbFrom(canvas);}catch(e){}}},
  trophy(id,g=game){const d=DEF[g];if(!d)return;const t=d.list.find(x=>x[0]===id);if(!t)return;const o=getT();o[g]=o[g]||{};if(o[g][id])return;o[g][id]=Date.now();setT(o);bump('trophy');mkUI();chime();toast(t[1],`${TIER[t[3]]} trophy · ${d.name}`,TC[t[3]]);note(t[1],`${TIER[t[3]]} trophy · ${d.name}`,'trophy');const pay=TROPHY_PAY[t[3]];addTx(pay,`Trophy: ${t[1]}`);setTimeout(()=>toast(`+$${pay.toFixed(2)} added to wallet`,'Trophy reward','#7ad37a',false),900);},
  earn(amount,label){addTx(amount,label);if(/win/i.test(label))bump('win');note(`+$${amount.toFixed(2)} earned`,label,'wallet');mkUI();toast(`+$${amount.toFixed(2)} added to wallet`,label,'#7ad37a',false);},
  daily:getD,setDaily:setD,bump,today,
  wallet:getW,addTx,notes:getN,note,setNotes(n){try{localStorage.setItem('ll-notes',JSON.stringify(n));}catch(e){}},
  level(){const o=getT();let p=0;for(const g in DEF)for(const t of DEF[g].list)if(o[g]&&o[g][t[0]])p+=PTS[t[3]];return {points:p,level:1+Math.floor(p/60),into:p%60};},
  notify(title,sub,keep){toast(title,sub,'#f2f0ec',false);if(keep)note(title,sub,keep);},
  hint:'P screenshot · J record clip'
};
window.LL=LL;
})();
