const el = (t, c, s, h) => { const n = document.createElement(t); if(c) n.className = c; if(s) n.style.cssText = s; if(h) n.innerHTML = h; return n; };
const bar = el('div', 'topbar', '', '<div style="font-weight:800;font-size:16px">GAFFER<span style="color:#ff9500">DESK</span> PRO</div><div class="iphone-clock"><div class="flip-card" id="clkH">00</div><div class="clock-sep">:</div><div class="flip-card" id="clkM">00</div><div class="clock-sep">:</div><div class="flip-card flip-sec" id="clkS">00</div><div class="clock-date" id="clkDate"></div></div><div class="duk-box"><button class="duk-btn" id="dukPlay">▶</button><div style="display:flex;flex-direction:column;line-height:1.2"><span style="font-size:11px;font-weight:800;color:#ff9500">🦆 4DUK.RU</span><span id="dukSt" style="font-size:10px;color:#8e8e93">Чипльдук</span></div><select class="duk-sel" id="dukQ"><option value="/stream/4duk128.mp3">128k</option><option value="/stream/4duk256.mp3">256k</option><option value="/stream/4duk64.aac">64k</option></select><input type="range" id="dukVol" min="0" max="1" step="0.05" value="0.7" style="width:60px;height:20px;padding:0"></div>');
const grid = el('div', 'g-grid');
const leftP = el('div', 'p', '', '<div style="display:flex;justify-content:space-between;align-items:center"><h2>Сетап</h2><span id="st" style="font-size:12px;font-weight:700;color:#ff3b30">● Offline</span></div><div style="display:flex;gap:6px"><button class="b" style="flex:1;text-align:center;padding:8px" id="btnAll">Все</button><button class="b" style="flex:1;text-align:center;padding:8px" id="btnNone">Сброс</button><button class="b" style="flex:1.3;text-align:center;padding:8px;background-color:#ff9500!important;color:#000!important;font-weight:800" id="btnAdd">+ Прибор</button></div><div style="display:flex;flex-direction:column;gap:6px;padding-bottom:8px;border-bottom:1px solid rgba(255,255,255,.12)"><div style="display:flex;justify-content:space-between;align-items:center"><h2>Группы</h2><button class="b" id="btnNewGrp" style="padding:4px 10px;font-size:11px">+ Группа</button></div><div id="grpForm" style="display:none;gap:6px"><input class="inp" id="grpNameInp" placeholder="Имя" style="padding:6px;font-size:12px"><button class="b" id="grpSaveBtn" style="padding:6px 10px;font-size:12px;background-color:#34c759!important;color:#000!important">ОК</button></div><div id="grpList" style="display:flex;flex-wrap:wrap;gap:6px"></div></div><div id="fl" style="display:flex;flex-direction:column;gap:8px"></div><div class="cg"><div class="ch"><span>MASTER</span><span id="mv">100%</span></div><input type="range" id="ms" min="0" max="100" value="100"></div><button class="b" id="maClearBtn" style="text-align:center;font-weight:800;font-size:13px">CLEAR (MA2)</button><button class="b bo" id="bo">BLACKOUT</button>');
const centerP = el('div', 'p', '', '<div style="display:flex;justify-content:space-between;align-items:center"><h2>Layout View • План площадки</h2><button class="b" id="btnAutoArrange" style="padding:5px 10px;font-size:11px">Сетка</button></div><div id="layoutCanvas" style="position:relative;flex:1;background-color:#121216;background-image:radial-gradient(rgba(255,255,255,.16) 1px,transparent 1px);background-size:24px 24px;border-radius:12px;border:1px solid #32323a;overflow:hidden;touch-action:none"></div>');
const rightP = el('div', 'p', '', '<div style="display:flex;justify-content:space-between;align-items:center"><h2>Пульт (<span id="sn">-</span>)</h2><div style="display:flex;gap:4px"><button class="b act" id="mCCT" style="padding:6px 10px;font-size:12px">CCT</button><button class="b" id="mHSI" style="padding:6px 10px;font-size:12px">RGB</button></div></div><div class="cg"><div class="ch"><span>DIMMER</span><span id="dv">0%</span></div><input type="range" id="dim" min="0" max="100" value="0"></div><div id="boxCCT" style="display:flex;flex-direction:column;gap:8px"><div class="cg"><div class="ch"><span>CCT (<span id="cctRange">2700-6500K</span>)</span><span id="cv">5600K</span></div><input type="range" id="cct" min="1500" max="20000" step="50" value="5600"></div><div class="cg"><div class="ch"><span>±GREEN</span><span id="tv">0</span></div><input type="range" id="tint" min="-100" max="100" value="0"></div><h2>Гели</h2><div class="g2" id="gelBox"><button class="gb" style="background-color:#d97724" data-c="3200" data-t="0">3200K</button><button class="gb" style="background-color:#3a7bd5" data-c="5600" data-t="0">5600K</button><button class="gb" style="background-color:#c85214" data-c="2700" data-t="8">Full CTO</button><button class="gb" style="background-color:#1e5aa8" data-c="6500" data-t="-8">Full CTB</button><button class="gb" style="background-color:#248a3d" data-t="35">+1/2 G</button><button class="gb" style="background-color:#a8288c" data-t="-35">-1/2 G</button></div></div><div id="boxHSI" style="display:none;flex-direction:column;gap:8px"><div style="display:flex;justify-content:center"><div style="position:relative;width:160px;height:160px"><canvas id="cWheel" width="160" height="160" style="border-radius:50%;cursor:crosshair;touch-action:none"></canvas><div id="wPin" style="position:absolute;width:16px;height:16px;border:3px solid #fff;border-radius:50%;box-shadow:0 0 6px #000;transform:translate(-50%,-50%);pointer-events:none;left:50%;top:50%"></div></div></div><div class="cg"><div class="ch"><span>HUE</span><span id="hv">0°</span></div><input type="range" id="hue" min="0" max="360" value="0"></div><div class="cg"><div class="ch"><span>SAT</span><span id="satv">100%</span></div><input type="range" id="sat" min="0" max="100" value="100"></div></div><div style="display:flex;flex-direction:column;gap:8px;border-top:1px solid rgba(255,255,255,.14);padding-top:8px"><h2>FX</h2><div class="g3" id="fxBox"><button class="b fx act" data-fx="none">Static</button><button class="b fx" data-fx="fire">Огонь</button><button class="b fx" data-fx="pap">Вспышки</button><button class="b fx" data-fx="pls">Пульс</button><button class="b fx" data-fx="tv">ТВ</button><button class="b fx" data-fx="cop">Полиция</button></div><div class="cg"><div class="ch"><span>Скорость</span><span id="sv">50%</span></div><input type="range" id="spd" min="1" max="100" value="50"></div><div class="cg"><div class="ch"><span>Fade</span><span id="fv">0.2s</span></div><input type="range" id="fad" min="0" max="30" value="2"></div></div>');
[leftP, centerP, rightP].forEach(p => grid.appendChild(p));
const dock = el('div', 'cue-dock', '', '<div style="display:flex;gap:6px"><button class="b" id="btnRecCue" style="background-color:#ff3b30!important;padding:8px 12px;font-size:12px">● REC</button><button class="b" id="btnGoCue" style="background-color:#34c759!important;color:#000!important;padding:8px 14px;font-size:12px">GO ➔</button><button class="b" id="btnAutoCue" style="padding:8px 10px;font-size:12px">↻ AUTO</button></div><div id="cueList" style="display:flex;gap:8px;overflow-x:auto;flex:1;align-items:center"></div><button class="b" id="btnClearCues" style="padding:7px 10px;font-size:11px;color:#8e8e93">Очистить</button>');
const modal = el('div', 'modal', '', '<div class="mbox"><h2>Добавить прибор</h2><select class="inp" id="pBrand"><option value="astera">Astera (Mode 1-256)</option><option value="arri">ARRI Lighting</option><option value="aputure">Aputure / STORM</option><option value="nanlite">Nanlite / Nanlux</option><option value="litebridge">LiteMat / Блайндеры</option></select><select class="inp" id="pModel"></select><div class="spec" id="pSpec"></div><input class="inp" id="pn" placeholder="Имя"><div style="display:flex;gap:8px;align-items:center"><span style="font-size:13px;color:#8e8e93">DMX:</span><input class="inp" id="pa" type="number" min="1" max="512" style="flex:1"></div><div style="display:flex;gap:8px;align-items:center"><span style="font-size:13px;color:#8e8e93">Кол-во:</span><button type="button" class="b" id="qtyMinus">−</button><input class="inp" id="pQty" type="number" min="1" max="64" value="1" style="text-align:center"><button type="button" class="b" id="qtyPlus">+</button></div><div style="display:flex;gap:8px"><button class="b" style="flex:1;text-align:center" id="btnCancelPatch">Отмена</button><button class="b" style="flex:1;text-align:center;background-color:#34c759!important;color:#000!important" id="btnConfirmPatch">Добавить</button></div></div>');
document.body.prepend(modal); document.body.prepend(dock); document.body.prepend(grid); document.body.prepend(bar);
const ALL_P = Object.values(LIB).flat(), getProf = id => ALL_P.find(p => p.id === id) || LIB.arri[0];
const defFx = [{id:1,n:'Key SkyPanel',a:1,p:'arri_1',mode:'cct',d:80,cd:80,c:5600,t:0,h:0,sat:100,e:'none',s:1,lx:30,ly:30},{id:2,n:'Fill STORM',a:13,p:'ap_s3',mode:'cct',d:45,cd:45,c:5600,t:0,h:0,sat:100,e:'none',s:0,lx:170,ly:30},{id:3,n:'Rim Titan',a:16,p:'ast_m_89',mode:'cct',d:100,cd:100,c:3200,t:0,h:210,sat:100,e:'none',s:0,lx:100,ly:140}];
let fx = JSON.parse(localStorage.getItem('gd_v4_fx')); if(!fx || !fx.length) fx = defFx;
let groups = JSON.parse(localStorage.getItem('gd_v4_grp') || '[]'), cues = JSON.parse(localStorage.getItem('gd_v4_cues') || '[]');
let m=100, bo=0, sp=50, fd=0.2, ws, curCue=-1, autoLoop=false, autoTmr=null, dragging=false, clearCnt=0, clearTmr=null;
const save = () => localStorage.setItem('gd_v4_fx', JSON.stringify(fx)), saveGrp = () => localStorage.setItem('gd_v4_grp', JSON.stringify(groups)), saveCues = () => localStorage.setItem('gd_v4_cues', JSON.stringify(cues));
function hsiRgb(h,s){s/=100;const k=n=>(n+h/60)%6,f=n=>1-s*Math.max(0,Math.min(k(n),4-k(n),1));return[Math.round(f(5)*255),Math.round(f(3)*255),Math.round(f(1)*255)]}
function cctRgb(k){const t=k/100,r=t<=66?255:329.7*Math.pow(t-60,-.133),g=t<=66?99.47*Math.log(t)-161.1:288.1*Math.pow(t-60,-.075),b=t>=66?255:(t<=19?0:138.5*Math.log(t-10)-305);return[Math.min(255,Math.max(0,r)),Math.min(255,Math.max(0,g)),Math.min(255,Math.max(0,b))]}
function conn(){ws=new WebSocket('ws://'+(location.hostname||'localhost')+':8080');ws.onopen=()=>{st.textContent='● Art-Net Ready';st.style.color='#34c759'};ws.onclose=()=>{st.textContent='● Offline';st.style.color='#ff3b30';setTimeout(conn,2000)}}
function rnd(){fl.innerHTML='';fx.forEach(f=>{const pr=getProf(f.p),b=el('div','b'+(f.s?' act':''),'',`<span class="badge" style="background:${pr.col};color:#fff">${pr.tag}</span>${f.n}<br><small style="opacity:.75">DMX ${f.a}–${f.a+pr.ch-1} • ${f.d}%</small><button class="del">✕</button>`);b.querySelector('.del').onclick=e=>{e.stopPropagation();fx=fx.filter(x=>x.id!==f.id);save();ui();rnd();rndLayout()};b.onclick=()=>{f.s=!f.s;ui();rnd();rndLayout()};fl.appendChild(b)});rndGrp()}
function rndGrp(){grpList.innerHTML=groups.length?'':'<span style="font-size:11px;color:#8e8e93">Выдели → + Группа</span>';groups.forEach(g=>{const btn=el('button','b','padding:5px 22px 5px 8px;font-size:11px;position:relative',`${g.name} (${g.ids.length})<span style="position:absolute;right:6px;top:4px;color:#ff453a">×</span>`);btn.querySelector('span').onclick=e=>{e.stopPropagation();groups=groups.filter(x=>x.id!==g.id);saveGrp();rndGrp()};btn.onclick=()=>{fx.forEach(f=>f.s=g.ids.includes(f.id));ui();rnd();rndLayout()};grpList.appendChild(btn)})}
function rndLayout(){if(dragging)return;layoutCanvas.innerHTML='';fx.forEach((f,idx)=>{if(typeof f.lx!=='number')f.lx=24+(idx%3)*135;if(typeof f.ly!=='number')f.ly=20+Math.floor(idx/3)*95;const isT=f.p.startsWith('ast_')||f.p.includes('pavo')||f.p.includes('px'),[r,g,b]=f.mode==='hsi'?hsiRgb(f.h||0,f.sat??100):cctRgb(f.c||5600),glow=f.d>0?`rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${.35+(f.d/100)*.65})`:'rgba(60,60,70,.4)',node=el('div','',`position:absolute;left:${f.lx}px;top:${f.ly}px;width:${isT?'122px':'96px'};padding:8px;border-radius:${isT?'20px':'12px'};background:#222228;border:2px solid ${f.s?'#007aff':'rgba(255,255,255,.2)'};box-shadow:0 0 ${Math.round(f.d/4)}px ${glow};cursor:grab;touch-action:none;text-align:center`,`<div style="height:5px;border-radius:4px;margin-bottom:4px;background:${glow}"></div><div style="font-size:11px;font-weight:800;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none">${f.n}</div><div style="font-size:10px;color:#aeaeb2;pointer-events:none">${f.d}% • ${f.mode==='hsi'?f.h+'°':f.c+'K'}</div>`);const start=(sx,sy)=>{dragging=true;const ox=f.lx,oy=f.ly;let moved=false;const move=(cx,cy)=>{if(Math.hypot(cx-sx,cy-sy)>4)moved=true;f.lx=Math.max(4,Math.min(layoutCanvas.clientWidth-node.offsetWidth,ox+cx-sx));f.ly=Math.max(4,Math.min(layoutCanvas.clientHeight-node.offsetHeight,oy+cy-sy));node.style.left=f.lx+'px';node.style.top=f.ly+'px'};const end=()=>{dragging=false;window.removeEventListener('mousemove',mm);window.removeEventListener('mouseup',end);window.removeEventListener('touchmove',tm);window.removeEventListener('touchend',end);if(moved)save();else{f.s=!f.s;ui();rnd();rndLayout()}};const mm=e=>move(e.clientX,e.clientY),tm=e=>{if(e.touches[0])move(e.touches[0].clientX,e.touches[0].clientY)};window.addEventListener('mousemove',mm);window.addEventListener('mouseup',end);window.addEventListener('touchmove',tm,{passive:false});window.addEventListener('touchend',end)};node.onmousedown=e=>{e.preventDefault();start(e.clientX,e.clientY)};node.ontouchstart=e=>{if(e.touches[0])start(e.touches[0].clientX,e.touches[0].clientY)};layoutCanvas.appendChild(node)})}
function ui(){const s=fx.filter(f=>f.s);sn.textContent=s.length>1?`Группа (${s.length})`:(s[0]?.n||'-');if(s[0]){const f=s[0],pr=getProf(f.p);mCCT.classList.toggle('act',f.mode!=='hsi');mHSI.classList.toggle('act',f.mode==='hsi');boxCCT.style.display=f.mode==='hsi'?'none':'flex';boxHSI.style.display=f.mode==='hsi'?'flex':'none';dim.value=f.d;dv.textContent=f.d+'%';cct.min=pr.minK;cct.max=pr.maxK;cctRange.textContent=pr.minK+'-'+pr.maxK+'K';cct.value=f.c;cv.textContent=f.c+'K';tint.value=f.t;tv.textContent=f.t;hue.value=f.h||0;hv.textContent=(f.h||0)+'°';sat.value=f.sat??100;satv.textContent=(f.sat??100)+'%';const rad=((f.h||0)*Math.PI)/180,dist=((f.sat??100)/100)*80;wPin.style.left=(80+Math.cos(rad)*dist)+'px';wPin.style.top=(80+Math.sin(rad)*dist)+'px'}}
function hsi(h,s){fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=h;f.sat=s}});save();ui();rnd();rndLayout()}
btnAll.onclick=()=>{fx.forEach(f=>f.s=1);ui();rnd();rndLayout()}; btnNone.onclick=()=>{fx.forEach(f=>f.s=0);ui();rnd();rndLayout()};
mCCT.onclick=()=>{fx.forEach(f=>{if(f.s)f.mode='cct'});save();ui();rnd();rndLayout()}; mHSI.onclick=()=>{fx.forEach(f=>{if(f.s)f.mode='hsi'});save();ui();rnd();rndLayout()};
gelBox.onclick=e=>{const b=e.target.closest('.gb');if(!b)return;fx.forEach(f=>{if(f.s){f.mode='cct';if(b.dataset.c!==undefined)f.c=+b.dataset.c;if(b.dataset.t!==undefined)f.t=+b.dataset.t}});save();ui();rnd();rndLayout()};
fxBox.onclick=e=>{const b=e.target.closest('.fx');if(!b)return;document.querySelectorAll('.fx').forEach(x=>x.classList.remove('act'));b.classList.add('act');fx.forEach(f=>{if(f.s)f.e=b.dataset.fx});save()};
dim.oninput=e=>{const v=+e.target.value;dv.textContent=v+'%';fx.forEach(f=>{if(f.s)f.d=v});save();rnd();rndLayout()};
cct.oninput=e=>{const v=+e.target.value;cv.textContent=v+'K';fx.forEach(f=>{if(f.s)f.c=v});save();rnd();rndLayout()};
tint.oninput=e=>{const v=+e.target.value;tv.textContent=v;fx.forEach(f=>{if(f.s)f.t=v});save()};
hue.oninput=e=>{const v=+e.target.value;hv.textContent=v+'°';fx.forEach(f=>{if(f.s)f.h=v});save();ui();rnd();rndLayout()};
sat.oninput=e=>{const v=+e.target.value;satv.textContent=v+'%';fx.forEach(f=>{if(f.s)f.sat=v});save();ui();rndLayout()};
ms.oninput=e=>{m=+e.target.value;mv.textContent=m+'%'}; spd.oninput=e=>{sp=+e.target.value;sv.textContent=sp+'%'};
fad.oninput=e=>{fd=+e.target.value/10;fv.textContent=fd.toFixed(1)+'s'}; bo.onclick=e=>{bo=!bo;e.target.classList.toggle('act',bo)};
btnAutoArrange.onclick=()=>{fx.forEach((f,i)=>{f.lx=24+(i%3)*135;f.ly=20+Math.floor(i/3)*95});save();rndLayout()};
const updModels=()=>{pModel.innerHTML=LIB[pBrand.value].map(x=>`<option value="${x.id}">${x.name}</option>`).join('');if(pBrand.value==='astera')pModel.value='ast_m_89';updSpec()},updSpec=()=>{const pr=getProf(pModel.value);pSpec.textContent=pr.info;pn.placeholder=pr.name.split('—')[0].trim()};
pBrand.onchange=updModels; pModel.onchange=updSpec;
btnAdd.onclick=()=>{updModels();const l=fx[fx.length-1];pa.value=Math.min(512,l?l.a+getProf(l.p).ch:1);pn.value='';pQty.value=1;modal.classList.add('open')};
btnCancelPatch.onclick=()=>modal.classList.remove('open'); qtyMinus.onclick=()=>pQty.value=Math.max(1,(+pQty.value||1)-1); qtyPlus.onclick=()=>pQty.value=Math.min(64,(+pQty.value||1)+1);
btnConfirmPatch.onclick=()=>{const pr=getProf(pModel.value);let a=+pa.value||1;const cnt=Math.min(64,Math.max(1,+pQty.value||1)),base=pn.value.trim()||pr.tag;for(let i=0;i<cnt;i++){if(a>512)break;const idx=fx.length;fx.push({id:Date.now()+i,n:base+(cnt>1?' '+(i+1):''),a,p:pr.id,mode:'cct',d:0,cd:0,c:5600,t:0,h:0,sat:100,e:'none',s:1,lx:24+(idx%3)*135,ly:20+Math.floor(idx/3)*95});a+=pr.ch}save();modal.classList.remove('open');ui();rnd();rndLayout()};
btnNewGrp.onclick=()=>{grpForm.style.display=grpForm.style.display==='none'?'flex':'none';grpNameInp.focus()};
grpSaveBtn.onclick=()=>{const ids=fx.filter(f=>f.s).map(f=>f.id);if(!ids.length)return;groups.push({id:Date.now(),name:grpNameInp.value.trim()||'Группа',ids});saveGrp();grpForm.style.display='none';grpNameInp.value='';rndGrp()};
const wCtx=cWheel.getContext('2d');for(let a=0;a<360;a++){wCtx.beginPath();wCtx.moveTo(80,80);wCtx.arc(80,80,80,(a-1)*Math.PI/180,(a+1)*Math.PI/180);const g=wCtx.createRadialGradient(80,80,0,80,80,80);g.addColorStop(0,'#fff');g.addColorStop(1,`hsl(${a},100%,50%)`);wCtx.fillStyle=g;wCtx.fill()}
let wDrag=false;const pickW=e=>{const r=cWheel.getBoundingClientRect(),p=e.touches?e.touches[0]:e,x=p.clientX-r.left-80,y=p.clientY-r.top-80;let deg=Math.round(Math.atan2(y,x)*180/Math.PI);if(deg<0)deg+=360;hsi(deg,Math.min(100,Math.round((Math.hypot(x,y)/80)*100)))};
cWheel.onpointerdown=e=>{wDrag=true;cWheel.setPointerCapture(e.pointerId);pickW(e)};cWheel.onpointermove=e=>{if(wDrag)pickW(e)};cWheel.onpointerup=()=>wDrag=false;
function rndCues(){cueList.innerHTML=cues.length?'':'<span style="font-size:12px;color:#8e8e93">Настрой свет → <b>● REC</b></span>';cues.forEach((c,i)=>{const b=el('div','b'+(i===curCue?' act':''),'padding:6px 22px 6px 8px;font-size:11px;flex-shrink:0',`<b>STEP ${i+1}</b> (${c.fade}s)<span style="position:absolute;right:6px;color:#ff453a">×</span>`);b.querySelector('span').onclick=e=>{e.stopPropagation();cues.splice(i,1);saveCues();rndCues()};b.onclick=()=>runCue(i);cueList.appendChild(b)})}
function runCue(i){if(!cues[i])return;curCue=i;fd=cues[i].fade;fad.value=Math.round(fd*10);fv.textContent=fd.toFixed(1)+'s';cues[i].st.forEach(s=>{const t=fx.find(f=>f.id===s.id);if(t)Object.assign(t,s)});save();ui();rnd();rndLayout();rndCues()}
btnRecCue.onclick=()=>{cues.push({fade:fd,st:fx.map(f=>({id:f.id,d:f.d,c:f.c,t:f.t,mode:f.mode,h:f.h,sat:f.sat,e:f.e}))});curCue=cues.length-1;saveCues();rndCues()};
btnGoCue.onclick=()=>{if(cues.length)runCue((curCue+1)%cues.length)};
btnAutoCue.onclick=()=>{autoLoop=!autoLoop;btnAutoCue.classList.toggle('act',autoLoop);if(autoLoop&&cues.length){const loop=()=>{if(!autoLoop)return;const n=(curCue+1)%cues.length;runCue(n);autoTmr=setTimeout(loop,cues[n].fade*1000+1200)};loop()}else clearTimeout(autoTmr)};
btnClearCues.onclick=()=>{cues=[];curCue=-1;autoLoop=false;btnAutoCue.classList.remove('act');clearTimeout(autoTmr);saveCues();rndCues()};
function maClear(){clearCnt++;clearTimeout(clearTmr);clearTmr=setTimeout(()=>{clearCnt=0;maClearBtn.textContent='CLEAR (MA2)'},1500);if(clearCnt===1){fx.forEach(f=>f.s=0);maClearBtn.textContent='CLEAR 1'}else if(clearCnt===2){fx.forEach(f=>f.e='none');maClearBtn.textContent='CLEAR 2'}else{fx.forEach(f=>{f.s=0;f.d=0;f.c=5600;f.t=0;f.mode='cct';f.e='none'});clearCnt=0;maClearBtn.textContent='CLEAR ALL!'}save();ui();rnd();rndLayout()}
maClearBtn.onclick=maClear;document.onkeydown=e=>{if(['INPUT','SELECT'].includes(document.activeElement.tagName))return;if(e.key==='Delete'){e.preventDefault();maClear()}if(e.code==='Space'){e.preventDefault();btnGoCue.click()}};
setInterval(()=>{const d=new Date(),p=n=>String(n).padStart(2,'0');clkH.textContent=p(d.getHours());clkM.textContent=p(d.getMinutes());clkS.textContent=p(d.getSeconds());const days=['ВС','ПН','ВТ','СР','ЧТ','ПТ','СБ'],mons=['ЯНВ','ФЕВ','МАР','АПР','МАЙ','ИЮН','ИЮЛ','АВГ','СЕН','ОКТ','НОЯ','ДЕК'];clkDate.innerHTML=days[d.getDay()]+', '+d.getDate()+' '+mons[d.getMonth()]+'<br>СМЕНА'},1000);
const aud=new Audio();aud.volume=.7;let dukOn=false;dukPlay.onclick=()=>{if(!dukOn){aud.src=dukQ.value+'?t='+Date.now();dukSt.textContent='...';aud.play().then(()=>{dukOn=true;dukPlay.textContent='❚❚';dukPlay.classList.add('on');dukSt.textContent='Эфир'}).catch(()=>dukSt.textContent='Ошибка')}else{aud.pause();aud.src='';dukOn=false;dukPlay.textContent='▶';dukPlay.classList.remove('on');dukSt.textContent='Пауза'}};dukVol.oninput=e=>aud.volume=+e.target.value;
const w16=(ch,a,v)=>{const n=Math.round(v*257);ch[a]=n>>8;ch[a+1]=n&255};
setInterval(()=>{const ch={},stp=fd>0?100/(fd*30):100;fx.forEach(f=>{const pr=getProf(f.p);if(f.e&&f.e!=='none')return;if(f.cd<f.d)f.cd=Math.min(f.d,f.cd+stp);if(f.cd>f.d)f.cd=Math.max(f.d,f.cd-stp);let d=bo?0:(f.cd/100)*(m/100)*255,c=Math.min(pr.maxK,Math.max(pr.minK,f.c)),tN=Date.now()*(sp/4000);if(!bo&&f.cd>0&&f.e!=='none'){if(f.e==='fire'){d*=(.55+Math.random()*.45);c=Math.max(pr.minK,c-Math.random()*600)}else if(f.e==='pap')d=Math.random()>.9?255:0;else if(f.e==='pls')d*=(.4+.6*Math.sin(tN*4));else if(f.e==='tv'&&Math.random()>.7)d*=(.3+Math.random()*.7);else if(f.e==='cop')d=Math.sin(tN*15)>0?255:0}const cb=pr.maxK>pr.minK?((c-pr.minK)/(pr.maxK-pr.minK))*255:0,tb=f.t===0?132:((f.t+100)/200)*255,[r,g,b]=f.mode==='hsi'?hsiRgb(f.h||0,f.sat??100):cctRgb(c),xf=f.mode==='hsi'?255:0,wV=f.mode==='hsi'?0:255,br=d/255,hb=((f.h||0)/360)*255,sb=((f.sat??100)/100)*255;if(f.p.startsWith('ast_m_')){const mt=pr.meta||{t:'m89'};if(mt.t==='m89'){ch[f.a]=d;ch[f.a+1]=cb;ch[f.a+2]=tb;ch[f.a+3]=xf;ch[f.a+4]=r;ch[f.a+5]=g;ch[f.a+6]=b;ch[f.a+7]=0}else if(mt.t==='m90'){ch[f.a]=d;ch[f.a+1]=hb;ch[f.a+2]=sb;ch[f.a+3]=cb;ch[f.a+4]=0}else if(mt.t==='m91'){ch[f.a]=d;ch[f.a+1]=cb;ch[f.a+2]=tb;ch[f.a+3]=xf;ch[f.a+4]=hb;ch[f.a+5]=sb;ch[f.a+6]=0}else if(mt.t==='m92'){w16(ch,f.a,d);w16(ch,f.a+2,cb);w16(ch,f.a+4,tb);w16(ch,f.a+6,xf);w16(ch,f.a+8,r);w16(ch,f.a+10,g);w16(ch,f.a+12,b);w16(ch,f.a+14,wV)}else if(mt.t==='cct3'){ch[f.a]=d;ch[f.a+1]=cb;ch[f.a+2]=tb}else if(mt.t==='dim1'){ch[f.a]=d}else if(mt.t==='rgb4'){ch[f.a]=d;ch[f.a+1]=r;ch[f.a+2]=g;ch[f.a+3]=b}else if(mt.t==='rgbw5'){ch[f.a]=d;ch[f.a+1]=r;ch[f.a+2]=g;ch[f.a+3]=b;ch[f.a+4]=wV}else if(mt.t==='px'){const bpp=mt.isW?4:3;for(let p=0;p<mt.px&&f.a+p*bpp+2<=512;p++){ch[f.a+p*bpp]=r*br;ch[f.a+p*bpp+1]=g*br;ch[f.a+p*bpp+2]=b*br;if(mt.isW&&f.a+p*bpp+3<=512)ch[f.a+p*bpp+3]=wV*br}}}else if(['arri_1','arri_spx','ap_600c','nan_pavo','nan_evoke','lb_mat','lb_gem'].includes(f.p)){ch[f.a]=d;ch[f.a+1]=cb;ch[f.a+2]=tb;ch[f.a+3]=xf;ch[f.a+4]=r;ch[f.a+5]=g;ch[f.a+6]=b;ch[f.a+7]=wV}else if(['arri_2','ap_s3','nan_forza'].includes(f.p)){ch[f.a]=d;ch[f.a+1]=cb;ch[f.a+2]=tb}else if(f.p==='arri_6'){w16(ch,f.a,d);w16(ch,f.a+2,cb);w16(ch,f.a+4,tb);ch[f.a+6]=xf;w16(ch,f.a+8,r);w16(ch,f.a+10,g);w16(ch,f.a+12,b);w16(ch,f.a+14,wV)}else if(f.p==='ap_s6'){w16(ch,f.a,d);w16(ch,f.a+2,cb);w16(ch,f.a+4,tb)}else if(['ap_s26','ap_s52'].includes(f.p)){for(let z=0;z<pr.ch/3;z++){ch[f.a+z*3]=d;ch[f.a+z*3+1]=cb;ch[f.a+z*3+2]=tb}}else if(f.p==='ap_cghsi'){ch[f.a]=d;ch[f.a+1]=hb;ch[f.a+2]=sb;ch[f.a+3]=cb;ch[f.a+4]=tb}else if(f.p==='ap_300x'){ch[f.a]=d;ch[f.a+1]=cb}else if(['ap_px8','nan_px8'].includes(f.p)){for(let p=0;p<8;p++){ch[f.a+p*3]=r*br;ch[f.a+p*3+1]=g*br;ch[f.a+p*3+2]=b*br}}else if(['bl_2','bl_4','bl_6'].includes(f.p)){for(let l=0;l<pr.ch;l++)ch[f.a+l]=d}else{ch[f.a]=d}});if(ws&&ws.readyState===1)ws.send(JSON.stringify({type:'SET',ch}))},33);
rnd();rndLayout();rndCues();ui();conn();
(function(){
  const q = document.getElementById('dukQ');
  if(q){
    const h = 'https://radio.' + '4duk.ru';
    q.innerHTML = `<option value="${h}/4duk128.mp3">128k</option><option value="${h}/4duk256.mp3">256k</option><option value="${h}/4duk64.aac">64k</option>`;
  }
})();
(function(){
  const q = document.getElementById('dukQ');
  if(q) q.innerHTML = '<option value="/stream/128">128k MP3</option><option value="/stream/256">256k Супер</option><option value="/stream/aac">128k AAC</option><option value="/stream/64">64k Эконом</option>';
})();
(function(){
  const q = document.getElementById('dukQ');
  if(q){
    const u1 = 'http://radio.' + '4duk.ru/4duk128.mp3';
    const u2 = 'http://radio.' + '4duk.ru/4duk256.mp3';
    const u3 = 'http://radio.' + '4duk.ru/4duk64.aac';
    q.innerHTML = `<option value="${u1}">128k MP3</option><option value="${u2}">256k Супер</option><option value="${u3}">64k AAC</option>`;
  }
})();
(function(){
  const clearBtn = document.getElementById('maClearBtn');
  if(!clearBtn || document.getElementById('showSaveRow')) return;

  const row = document.createElement('div');
  row.id = 'showSaveRow';
  row.style.cssText = 'display:flex;gap:6px';
  row.innerHTML = `
    <button class="b" id="btnExportShow" style="flex:1;text-align:center;padding:8px;font-size:12px">💾 Save Show</button>
    <button class="b" id="btnImportShow" style="flex:1;text-align:center;padding:8px;font-size:12px">📂 Load Show</button>
    <input type="file" id="inpImportFile" accept=".json" style="display:none">
  `;
  clearBtn.parentNode.insertBefore(row, clearBtn);

  document.getElementById('btnExportShow').onclick = () => {
    const payload = {
      app: 'GafferDeskPro',
      date: new Date().toISOString(),
      fx: fx,
      groups: groups,
      cues: cues
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    const stamp = new Date().toISOString().slice(0, 16).replace('T', '_').replace(':', '-');
    a.href = URL.createObjectURL(blob);
    a.download = `GafferShow_${stamp}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const fileInp = document.getElementById('inpImportFile');
  document.getElementById('btnImportShow').onclick = () => fileInp.click();

  fileInp.onchange = (e) => {
    const file = e.target.files[0];
    if(!file) return;
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = JSON.parse(ev.target.result);
        if(Array.isArray(data.fx)){
          fx.length = 0;
          data.fx.forEach(item => fx.push(item));
          save();
        }
        if(Array.isArray(data.groups)){
          groups.length = 0;
          data.groups.forEach(g => groups.push(g));
          saveGrp();
        }
        if(Array.isArray(data.cues)){
          cues.length = 0;
          data.cues.forEach(c => cues.push(c));
          saveCues();
        }
        ui(); rnd(); rndLayout(); rndCues();
        alert('Шоу успешно загружено! Приборов: ' + fx.length + ', шагов Cues: ' + cues.length);
      } catch(err) {
        alert('Ошибка чтения файла шоу!');
      }
      fileInp.value = '';
    };
    reader.readAsText(file);
  };
})();
(function(){
  if(document.getElementById('selModeBtn')) return;

  window.multiSelectMode = false; // по умолчанию как в Sidus Link: тап выбирает 1 прибор

  const btnAll = document.getElementById('btnAll');
  if(!btnAll) return;

  const modeBtn = document.createElement('button');
  modeBtn.id = 'selModeBtn';
  modeBtn.className = 'b';
  modeBtn.style.cssText = 'flex:1.2;text-align:center;padding:8px;font-size:12px;font-weight:700';
  modeBtn.textContent = '☝️ 1 приб.';
  btnAll.parentNode.insertBefore(modeBtn, btnAll);

  modeBtn.onclick = () => {
    window.multiSelectMode = !window.multiSelectMode;
    modeBtn.classList.toggle('act', window.multiSelectMode);
    modeBtn.textContent = window.multiSelectMode ? '☑️ Мульти' : '☝️ 1 приб.';
  };

  // Переопределяем клик по прибору в левом списке
  const origRnd = window.rnd;
  window.rnd = function(){
    origRnd();
    const cards = fl.children;
    fx.forEach((f, idx) => {
      if(!cards[idx]) return;
      cards[idx].onclick = () => {
        if(window.multiSelectMode){
          f.s = !f.s;
        } else {
          const wasOnly = f.s && fx.filter(x => x.s).length === 1;
          fx.forEach(x => x.s = 0);
          f.s = wasOnly ? 0 : 1;
        }
        ui(); rnd(); rndLayout();
      };
    });
  };

  // Переопределяем тап (без перетаскивания) на схеме Layout View
  const origLayout = window.rndLayout;
  window.rndLayout = function(){
    origLayout();
    const nodes = layoutCanvas.children;
    fx.forEach((f, idx) => {
      const node = nodes[idx];
      if(!node) return;
      const start = (sx, sy) => {
        dragging = true;
        const ox = f.lx, oy = f.ly;
        let moved = false;
        const move = (cx, cy) => {
          if(Math.hypot(cx - sx, cy - sy) > 4) moved = true;
          f.lx = Math.max(4, Math.min(layoutCanvas.clientWidth - node.offsetWidth, ox + cx - sx));
          f.ly = Math.max(4, Math.min(layoutCanvas.clientHeight - node.offsetHeight, oy + cy - sy));
          node.style.left = f.lx + 'px';
          node.style.top = f.ly + 'px';
        };
        const end = () => {
          dragging = false;
          window.removeEventListener('mousemove', mm);
          window.removeEventListener('mouseup', end);
          window.removeEventListener('touchmove', tm);
          window.removeEventListener('touchend', end);
          if(moved){
            save();
          } else {
            if(window.multiSelectMode){
              f.s = !f.s;
            } else {
              const wasOnly = f.s && fx.filter(x => x.s).length === 1;
              fx.forEach(x => x.s = 0);
              f.s = wasOnly ? 0 : 1;
            }
            ui(); rnd(); rndLayout();
          }
        };
        const mm = e => move(e.clientX, e.clientY);
        const tm = e => { if(e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('mousemove', mm);
        window.addEventListener('mouseup', end);
        window.addEventListener('touchmove', tm, { passive: false });
        window.addEventListener('touchend', end);
      };
      node.onmousedown = e => { e.preventDefault(); start(e.clientX, e.clientY); };
      node.ontouchstart = e => { if(e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY); };
    });
  };

  rnd(); rndLayout();
})();
(function(){
  const modeBtn = document.getElementById('selModeBtn');
  if(!modeBtn) return;

  window.multiSelectMode = false;
  modeBtn.textContent = '1 прибор';
  modeBtn.classList.remove('act');

  const applySelection = (f) => {
    if(window.multiSelectMode){
      f.s = !f.s;
    } else {
      fx.forEach(x => x.s = 0);
      f.s = 1;
    }
    ui(); rnd(); rndLayout();
  };

  modeBtn.onclick = () => {
    window.multiSelectMode = !window.multiSelectMode;
    modeBtn.classList.toggle('act', window.multiSelectMode);
    modeBtn.textContent = window.multiSelectMode ? 'Несколько' : '1 прибор';
    if(!window.multiSelectMode){
      const firstActive = fx.find(x => x.s);
      fx.forEach(x => x.s = 0);
      if(firstActive) firstActive.s = 1;
      ui(); rnd(); rndLayout();
    }
  };

  const prevRnd = window.rnd;
  window.rnd = function(){
    prevRnd();
    const cards = fl.children;
    fx.forEach((f, idx) => {
      if(cards[idx]) cards[idx].onclick = () => applySelection(f);
    });
  };

  const prevLayout = window.rndLayout;
  window.rndLayout = function(){
    prevLayout();
    const nodes = layoutCanvas.children;
    fx.forEach((f, idx) => {
      const node = nodes[idx];
      if(!node) return;
      const start = (sx, sy) => {
        dragging = true;
        const ox = f.lx, oy = f.ly;
        let moved = false;
        const move = (cx, cy) => {
          if(Math.hypot(cx - sx, cy - sy) > 4) moved = true;
          f.lx = Math.max(4, Math.min(layoutCanvas.clientWidth - node.offsetWidth, ox + cx - sx));
          f.ly = Math.max(4, Math.min(layoutCanvas.clientHeight - node.offsetHeight, oy + cy - sy));
          node.style.left = f.lx + 'px';
          node.style.top = f.ly + 'px';
        };
        const end = () => {
          dragging = false;
          window.removeEventListener('mousemove', mm);
          window.removeEventListener('mouseup', end);
          window.removeEventListener('touchmove', tm);
          window.removeEventListener('touchend', end);
          if(moved) save();
          else applySelection(f);
        };
        const mm = e => move(e.clientX, e.clientY);
        const tm = e => { if(e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('mousemove', mm);
        window.addEventListener('mouseup', end);
        window.addEventListener('touchmove', tm, { passive: false });
        window.addEventListener('touchend', end);
      };
      node.onmousedown = e => { e.preventDefault(); start(e.clientX, e.clientY); };
      node.ontouchstart = e => { if(e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY); };
    });
  };

  rnd(); rndLayout();
})();
(function(){
  const canvas = document.getElementById('layoutCanvas');
  if(!canvas || document.getElementById('marqueeBox')) return;

  const box = document.createElement('div');
  box.id = 'marqueeBox';
  box.style.cssText = 'position:absolute;border:1.5px solid #007aff;background:rgba(0,122,255,0.22);border-radius:4px;pointer-events:none;display:none;z-index:50';
  canvas.appendChild(box);

  let selecting = false, sx = 0, sy = 0;

  function startLasso(clientX, clientY, addMode){
    const rect = canvas.getBoundingClientRect();
    selecting = true;
    sx = clientX - rect.left;
    sy = clientY - rect.top;
    box.style.left = sx + 'px';
    box.style.top = sy + 'px';
    box.style.width = '0px';
    box.style.height = '0px';
    box.style.display = 'block';
    canvas.appendChild(box);

    if(!addMode){
      fx.forEach(f => f.s = 0);
    }

    const moveLasso = (cx, cy) => {
      if(!selecting) return;
      const curX = Math.max(0, Math.min(rect.width, cx - rect.left));
      const curY = Math.max(0, Math.min(rect.height, cy - rect.top));
      const left = Math.min(sx, curX);
      const top = Math.min(sy, curY);
      const width = Math.abs(curX - sx);
      const height = Math.abs(curY - sy);

      box.style.left = left + 'px';
      box.style.top = top + 'px';
      box.style.width = width + 'px';
      box.style.height = height + 'px';

      const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
      fx.forEach((f, idx) => {
        const nd = nodes[idx];
        if(!nd) return;
        const nx = f.lx, ny = f.ly, nw = nd.offsetWidth || 96, nh = nd.offsetHeight || 50;
        const hit = !(nx + nw < left || nx > left + width || ny + nh < top || ny > top + height);
        if(addMode){
          if(hit) f.s = 1;
        } else {
          f.s = hit ? 1 : 0;
        }
        nd.style.borderColor = f.s ? '#007aff' : 'rgba(255,255,255,.2)';
      });
    };

    const endLasso = () => {
      if(!selecting) return;
      selecting = false;
      box.style.display = 'none';
      window.removeEventListener('mousemove', onMM);
      window.removeEventListener('mouseup', onMU);
      window.removeEventListener('touchmove', onTM);
      window.removeEventListener('touchend', onTU);
      ui(); rnd(); rndLayout();
    };

    const onMM = e => moveLasso(e.clientX, e.clientY);
    const onMU = () => endLasso();
    const onTM = e => { if(e.touches[0]) moveLasso(e.touches[0].clientX, e.touches[0].clientY); };
    const onTU = () => endLasso();

    window.addEventListener('mousemove', onMM);
    window.addEventListener('mouseup', onMU);
    window.addEventListener('touchmove', onTM, { passive: false });
    window.addEventListener('touchend', onTU);
  }

  canvas.addEventListener('mousedown', e => {
    if(e.target !== canvas) return;
    e.preventDefault();
    startLasso(e.clientX, e.clientY, e.shiftKey);
  });

  canvas.addEventListener('touchstart', e => {
    if(e.target !== canvas || !e.touches[0]) return;
    startLasso(e.touches[0].clientX, e.touches[0].clientY, false);
  }, { passive: false });
})();
(function(){
  let syncLock = false;
  window.pushSync = () => {
    if(syncLock || !ws || ws.readyState !== 1) return;
    ws.send(JSON.stringify({ type: 'SYNC', state: { fx, groups, cues, m, bo, sp, fd } }));
  };

  // Перехватываем сохранение и любое изменение параметров
  const origSave = window.save;
  window.save = function(){ origSave(); pushSync(); };
  ['ms','spd','fad','bo'].forEach(id => {
    const el = document.getElementById(id);
    if(el) el.addEventListener('change', pushSync);
  });
  ms.addEventListener('input', pushSync);
  spd.addEventListener('input', pushSync);
  fad.addEventListener('input', pushSync);
  bo.addEventListener('click', () => setTimeout(pushSync, 10));

  // Слушаем входящие изменения от других устройств (iPad <-> Windows)
  const origConn = window.conn;
  window.conn = function(){
    origConn();
    setTimeout(() => {
      if(!ws) return;
      ws.onmessage = (ev) => {
        const msg = JSON.parse(ev.data);
        if(msg.type === 'SYNC' && msg.state){
          syncLock = true;
          const st = msg.state;
          if(Array.isArray(st.fx)){ fx.length = 0; st.fx.forEach(x => fx.push(x)); origSave(); }
          if(Array.isArray(st.groups)){ groups.length = 0; st.groups.forEach(g => groups.push(g)); saveGrp(); }
          if(Array.isArray(st.cues)){ cues.length = 0; st.cues.forEach(c => cues.push(c)); saveCues(); }
          if(typeof st.m === 'number'){ m = st.m; ms.value = m; mv.textContent = m + '%'; }
          if(typeof st.sp === 'number'){ sp = st.sp; spd.value = sp; sv.textContent = sp + '%'; }
          if(typeof st.fd === 'number'){ fd = st.fd; fad.value = Math.round(fd*10); fv.textContent = fd.toFixed(1) + 's'; }
          if(typeof st.bo === 'boolean' || typeof st.bo === 'number'){ bo = !!st.bo; bo.classList && document.getElementById('bo').classList.toggle('act', bo); }
          ui(); rnd(); rndLayout(); rndCues();
          syncLock = false;
        }
      };
      pushSync();
    }, 300);
  };
  conn();
})();






(function(){
  const prevLayout = window.rndLayout;
  window.rndLayout = function(){
    prevLayout();
    const nodes = [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox');
    fx.forEach((f, idx) => {
      const node = nodes[idx];
      if(!node) return;

      const start = (sx, sy) => {
        dragging = true;
        let moved = false;
        // Если прибор выделен — двигаем все выделенные вместе; иначе только его
        const groupToMove = f.s
          ? fx.map((item, i) => ({ item, nd: nodes[i], ox: item.lx, oy: item.ly })).filter(x => x.item.s && x.nd)
          : [{ item: f, nd: node, ox: f.lx, oy: f.ly }];

        const move = (cx, cy) => {
          const dx = cx - sx, dy = cy - sy;
          if(Math.hypot(dx, dy) > 4) moved = true;
          groupToMove.forEach(g => {
            const maxX = layoutCanvas.clientWidth - (g.nd.offsetWidth || 96);
            const maxY = layoutCanvas.clientHeight - (g.nd.offsetHeight || 50);
            g.item.lx = Math.max(4, Math.min(maxX, g.ox + dx));
            g.item.ly = Math.max(4, Math.min(maxY, g.oy + dy));
            g.nd.style.left = g.item.lx + 'px';
            g.nd.style.top = g.item.ly + 'px';
          });
        };

        const end = () => {
          dragging = false;
          window.removeEventListener('mousemove', mm);
          window.removeEventListener('mouseup', end);
          window.removeEventListener('touchmove', tm);
          window.removeEventListener('touchend', end);
          if(moved){
            save();
          } else {
            if(window.multiSelectMode){
              f.s = !f.s;
            } else {
              fx.forEach(x => x.s = 0);
              f.s = 1;
            }
            ui(); rnd(); rndLayout();
          }
        };

        const mm = e => move(e.clientX, e.clientY);
        const tm = e => { if(e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('mousemove', mm);
        window.addEventListener('mouseup', end);
        window.addEventListener('touchmove', tm, { passive: false });
        window.addEventListener('touchend', end);
      };

      node.onmousedown = e => { e.preventDefault(); start(e.clientX, e.clientY); };
      node.ontouchstart = e => { if(e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY); };
    });
  };
  rndLayout();
})();
(function(){
  const prevLayout = window.rndLayout;
  window.rndLayout = function(){
    prevLayout();
    const nodes = [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox');
    fx.forEach((f, idx) => {
      const node = nodes[idx];
      if(!node) return;

      const start = (sx, sy) => {
        dragging = true;
        let moved = false;
        // Если прибор выделен — двигаем все выделенные вместе; иначе только его
        const groupToMove = f.s
          ? fx.map((item, i) => ({ item, nd: nodes[i], ox: item.lx, oy: item.ly })).filter(x => x.item.s && x.nd)
          : [{ item: f, nd: node, ox: f.lx, oy: f.ly }];

        const move = (cx, cy) => {
          const dx = cx - sx, dy = cy - sy;
          if(Math.hypot(dx, dy) > 4) moved = true;
          groupToMove.forEach(g => {
            const maxX = layoutCanvas.clientWidth - (g.nd.offsetWidth || 96);
            const maxY = layoutCanvas.clientHeight - (g.nd.offsetHeight || 50);
            g.item.lx = Math.max(4, Math.min(maxX, g.ox + dx));
            g.item.ly = Math.max(4, Math.min(maxY, g.oy + dy));
            g.nd.style.left = g.item.lx + 'px';
            g.nd.style.top = g.item.ly + 'px';
          });
        };

        const end = () => {
          dragging = false;
          window.removeEventListener('mousemove', mm);
          window.removeEventListener('mouseup', end);
          window.removeEventListener('touchmove', tm);
          window.removeEventListener('touchend', end);
          if(moved){
            save();
          } else {
            if(window.multiSelectMode){
              f.s = !f.s;
            } else {
              fx.forEach(x => x.s = 0);
              f.s = 1;
            }
            ui(); rnd(); rndLayout();
          }
        };

        const mm = e => move(e.clientX, e.clientY);
        const tm = e => { if(e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('mousemove', mm);
        window.addEventListener('mouseup', end);
        window.addEventListener('touchmove', tm, { passive: false });
        window.addEventListener('touchend', end);
      };

      node.onmousedown = e => { e.preventDefault(); start(e.clientX, e.clientY); };
      node.ontouchstart = e => { if(e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY); };
    });
  };
  rndLayout();
})();


