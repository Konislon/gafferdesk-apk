(function(){
  const tmr = setInterval(() => {
    const badge = document.getElementById('midiBadge');
    if(!badge) return;
    clearInterval(tmr);
    if(document.getElementById('apcModal')) return;

    window.apcMap = JSON.parse(localStorage.getItem('gd_apc_map') || '{"notes":{},"cc":{}}');
    window.apcIdleWhite = localStorage.getItem('gd_apc_idle_white') === '1';
    window.saveApcMap = () => localStorage.setItem('gd_apc_map', JSON.stringify(window.apcMap));

    const PAL = [
      { id: 'auto', name: '🎨 Авто', vel: -1, css: '' },
      { id: 'red', name: '🔴 Красный', vel: 5, css: '#ff3b30' },
      { id: 'green', name: '🟢 Зелёный', vel: 21, css: '#34c759' },
      { id: 'blue', name: '🔵 Синий', vel: 45, css: '#007aff' },
      { id: 'orange', name: '🟠 Оранжевый', vel: 9, css: '#ff9500' },
      { id: 'yellow', name: '🟡 Жёлтый', vel: 13, css: '#ffcc00' },
      { id: 'cyan', name: '🩵 Бирюзовый', vel: 37, css: '#5ac8fa' },
      { id: 'purple', name: '🟣 Фиолетовый', vel: 53, css: '#af52de' },
      { id: 'white', name: '⚪ Белый', vel: 3, css: '#f2f2f7' },
      { id: 'off', name: '⚫ Погашен', vel: 0, css: '#2c2c34' }
    ];

    const mod = document.createElement('div');
    mod.id = 'apcModal'; mod.className = 'modal';
    mod.innerHTML = '<div class="mbox" style="width:720px;max-width:96vw;gap:8px"><div style="display:flex;justify-content:space-between;align-items:center"><h2 style="font-size:13px;color:#fff">🎹 AKAI APC MINI MK2 — МАППИНГ</h2><div style="display:flex;gap:6px"><button class="b" id="btnApcIdleMode" style="padding:5px 10px;font-size:11px;font-weight:700"></button><button class="b" id="btnApcReset" style="padding:5px 10px;font-size:11px;color:#ff453a">Сброс</button><button class="b" id="btnApcClose" style="padding:5px 12px;font-size:11px;background:#3a3a45">✕ Закрыть</button></div></div><div style="display:grid;grid-template-columns:repeat(8,1fr) 74px;gap:4px;background:#0e0e11;padding:8px;border-radius:10px;border:1px solid #2c2c34" id="apcGrid"></div><div style="display:grid;grid-template-columns:repeat(9,1fr);gap:5px;background:#0e0e11;padding:8px;border-radius:10px;border:1px solid #2c2c34" id="apcFaders"></div><div id="apcAssignBar" style="display:none;gap:6px;align-items:center;background:#1c1c24;padding:8px;border-radius:10px;border:1px solid #409cff"><span id="apcSelTitle" style="font-size:11px;font-weight:800;color:#5ac8fa;min-width:85px">Пэд #0</span><select class="inp" id="apcActType" style="padding:5px;font-size:11px;flex:1"></select><select class="inp" id="apcActVal" style="padding:5px;font-size:11px;flex:1"></select><select class="inp" id="apcBtnMode" style="padding:5px;font-size:11px;max-width:130px;border-color:#ff9500"><option value="go_off">Go / Off (Вкл/Выкл)</option><option value="toggle">Go / Stop (Пауза)</option><option value="flash">Flash (Пока держ.)</option><option value="temp">Temp (С Fade)</option><option value="go">Go+ (След. шаг)</option></select><select class="inp" id="apcColorSel" style="padding:5px;font-size:11px;max-width:115px"></select><button class="b" id="btnApcSaveItem" style="padding:6px 12px;font-size:11px;background:#34c759!important;color:#000!important;font-weight:800">ОК</button><button class="b" id="btnApcClearItem" style="padding:6px 8px;font-size:11px;color:#ff453a">×</button></div></div>';
    document.body.appendChild(mod);

    const colSel = document.getElementById('apcColorSel');
    PAL.forEach(c => colSel.innerHTML += `<option value="${c.id}">${c.name}</option>`);

    window.apcState = { midiOut: null, last: null, cache: {} };
    const idleBtn = document.getElementById('btnApcIdleMode');
    const updIdle = () => { idleBtn.textContent = window.apcIdleWhite ? '⚪ Пустые: Белым' : '⚫ Пустые: Выкл'; idleBtn.classList.toggle('act', window.apcIdleWhite); };
    updIdle();

    window.syncApcClean = function(force){
      const out = window.apcState.midiOut; if(!out) return;
      if(force){
        window.apcState.cache = {};
        try { out.send([0xF0, 0x47, 0x7F, 0x4F, 0x60, 0x00, 0x04, 0x41, 0x01, 0x01, 0x00, 0xF7]); } catch(e){}
      }
      const sendOne = (n, ch, vel) => {
        const k = ch + ':' + vel;
        if(window.apcState.cache[n] === k) return;
        window.apcState.cache[n] = k;
        try { out.send([0x90 | ch, n, vel]); } catch(e){}
      };
      for(let n = 0; n < 64; n++){
        const c = window.apcMap.notes[n];
        if(!c){ sendOne(n, window.apcIdleWhite ? 1 : 0, window.apcIdleWhite ? 3 : 0); continue; }
        const pal = c.col && c.col !== 'auto' ? PAL.find(p => p.id === c.col) : null;
        if(pal){ sendOne(n, 6, pal.vel); continue; }
        if(c.t === 'exec'){
          const b = document.getElementById('execBank'), sl = (window.execSlots||[])[c.v];
          const act = b && b.children[c.v] && b.children[c.v].classList.contains('act');
          sendOne(n, 6, act ? 9 : (sl ? 21 : 0));
        } else if(c.t === 'fix'){
          const f = fx[c.v];
          sendOne(n, f && f.s ? 6 : 1, f && f.s ? 45 : (f && f.d > 0 ? 3 : 1));
        } else sendOne(n, 6, 9);
      }
      for(let n = 64; n <= 122; n++){
        sendOne(n, 0, window.apcMap.notes[n] ? 1 : 0);
      }
    };

    idleBtn.onclick = () => {
      window.apcIdleWhite = !window.apcIdleWhite;
      localStorage.setItem('gd_apc_idle_white', window.apcIdleWhite ? '1' : '0');
      updIdle(); window.syncApcClean(true);
    };
  }, 300);
})();
(function(){
  const tmr = setInterval(() => {
    const mod = document.getElementById('apcModal'), badge = document.getElementById('midiBadge');
    if(!mod || !badge || !window.syncApcClean) return;
    clearInterval(tmr);

    const PAL_CSS = { red:'#ff3b30', green:'#34c759', blue:'#007aff', orange:'#ff9500', yellow:'#ffcc00', cyan:'#5ac8fa', purple:'#af52de', white:'#f2f2f7', off:'#2c2c34' };
    const gridEl = document.getElementById('apcGrid'), fadersEl = document.getElementById('apcFaders');
    const actType = document.getElementById('apcActType'), actVal = document.getElementById('apcActVal');
    const modeSel = document.getElementById('apcBtnMode'), colSel = document.getElementById('apcColorSel');
    const getLbl = c => !c ? '—' : c.t==='exec' ? 'CUE '+(c.v+1) : c.t==='fix' ? (fx[c.v]?fx[c.v].n.slice(0,8):'Приб '+(c.v+1)) : c.t==='grp' ? (groups[c.v]?groups[c.v].name.slice(0,8):'Груп '+(c.v+1)) : c.t==='fx' ? 'FX:'+c.v : c.t==='f_fix' ? (fx[c.v]?fx[c.v].n.slice(0,7):'Приб '+(c.v+1)) : c.t==='f_grp' ? (groups[c.v]?groups[c.v].name.slice(0,7):'Груп '+(c.v+1)) : c.v;

    function fillSel(isF, cur){
      actType.innerHTML = isF ? '<option value="f_fix">Диммер прибора</option><option value="f_grp">Диммер группы</option><option value="f_sys">Системный фейдер</option>' : '<option value="exec">Кнопка EXEC CUE</option><option value="fix">Выбор прибора</option><option value="grp">Выбор группы</option><option value="fx">Эффект FX</option><option value="gel">Гель / Цвет</option><option value="cmd">Команда MA2</option>';
      if(cur && cur.t) actType.value = cur.t;
      const updV = () => {
        const t = actType.value; actVal.innerHTML = '';
        if(t==='exec') for(let i=0;i<12;i++) actVal.innerHTML += `<option value="${i}">${i+1}: ${(window.execSlots&&window.execSlots[i])?window.execSlots[i].name:'Слот '+(i+1)}</option>`;
        else if(t==='fix'||t==='f_fix') fx.forEach((f,i)=>actVal.innerHTML += `<option value="${i}">${i+1}: ${f.n}</option>`);
        else if(t==='grp'||t==='f_grp') (groups.length?groups:[{name:'Нет групп'}]).forEach((g,i)=>actVal.innerHTML += `<option value="${i}">${i+1}: ${g.name}</option>`);
        else if(t==='fx') [['none','Static'],['fire','Огонь'],['pap','Вспышки'],['pls','Пульс'],['tv','Экран ТВ'],['cop','Полиция']].forEach(([k,n])=>actVal.innerHTML += `<option value="${k}">${n}</option>`);
        else if(t==='gel') ['3200K','5600K','Full CTO','Full CTB','+1/2 Green','-1/2 Minus G','Red','Blue'].forEach(g=>actVal.innerHTML += `<option value="${g}">${g}</option>`);
        else if(t==='cmd') ['OFF_ALL','GO','REC','FLASH','HIGHLIGHT','STORE','DEL','CLEAR','BLACKOUT','FULL','ZERO'].forEach(c=>actVal.innerHTML += `<option value="${c}">${c}</option>`);
        else if(t==='f_sys') ['MASTER','FX SPEED','FADE'].forEach(s=>actVal.innerHTML += `<option value="${s}">${s}</option>`);
        if(cur && cur.v !== undefined) actVal.value = cur.v;
      };
      actType.onchange = updV; updV();
    }

    window.drawApcVisual = function(){
      gridEl.innerHTML = '';
      for(let r = 7; r >= 0; r--){
        for(let c = 0; c < 8; c++){
          const n = r * 8 + c, cfg = window.apcMap.notes[n], sel = window.apcState.last && window.apcState.last.type==='note' && window.apcState.last.num===n;
          const b = document.createElement('button'); b.className = 'b' + (sel?' act':'');
          const customCss = cfg && cfg.col && PAL_CSS[cfg.col] ? PAL_CSS[cfg.col] : (cfg ? 'rgba(52,199,89,0.6)' : 'rgba(255,255,255,0.12)');
          b.style.cssText = `padding:3px 2px;height:35px;font-size:10px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center;border-color:${customCss}`;
          b.innerHTML = `<span style="opacity:.5;font-size:8px">P${n}</span><b style="white-space:nowrap;overflow:hidden;max-width:56px;text-overflow:ellipsis">${getLbl(cfg)}</b>`;
          b.onclick = () => window.pickApcCtrl('note', n); gridEl.appendChild(b);
        }
        const sc = 112 + (7 - r), scCfg = window.apcMap.notes[sc];
        const sb = document.createElement('button'); sb.className = 'b' + (window.apcState.last && window.apcState.last.type==='note' && window.apcState.last.num===sc ? ' act' : '');
        sb.style.cssText = 'padding:3px;height:35px;font-size:10px;text-align:center;border-radius:16px;background:#24242b';
        sb.innerHTML = `<b style="color:#ff9500">${getLbl(scCfg)}</b>`; sb.onclick = () => window.pickApcCtrl('note', sc); gridEl.appendChild(sb);
      }
      fadersEl.innerHTML = '';
      for(let i = 0; i < 9; i++){
        const cc = 48 + i, fCfg = window.apcMap.cc[cc];
        const fb = document.createElement('button'); fb.className = 'b' + (window.apcState.last && window.apcState.last.type==='cc' && window.apcState.last.num===cc ? ' act' : '');
        fb.style.cssText = 'padding:4px 2px;height:42px;font-size:10px;text-align:center;display:flex;flex-direction:column;align-items:center;justify-content:center';
        fb.innerHTML = `<span style="color:#8e8e93;font-size:9px">${i===8?'MST':'F'+(i+1)}</span><b style="max-width:58px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${getLbl(fCfg)}</b>`;
        fb.onclick = () => window.pickApcCtrl('cc', cc); fadersEl.appendChild(fb);
      }
    };

    window.pickApcCtrl = function(type, num){
      window.apcState.last = { type, num };
      document.getElementById('apcAssignBar').style.display = 'flex';
      document.getElementById('apcSelTitle').textContent = type==='note' ? `Пэд #${num}` : `Фейдер CC #${num}`;
      const cur = type==='note' ? window.apcMap.notes[num] : window.apcMap.cc[num];
      modeSel.style.display = type==='cc' ? 'none' : 'block';
      colSel.style.display = type==='cc' ? 'none' : 'block';
      if(type==='note'){ modeSel.value = (cur && cur.m) ? cur.m : 'go_off'; colSel.value = (cur && cur.col) ? cur.col : 'auto'; }
      fillSel(type==='cc', cur); window.drawApcVisual();
    };

    document.getElementById('btnApcSaveItem').onclick = () => {
      const l = window.apcState.last; if(!l) return;
      const t = actType.value, rv = actVal.value, v = ['exec','fix','grp','f_fix','f_grp'].includes(t) ? Number(rv) : rv;
      if(l.type==='note') window.apcMap.notes[l.num] = { t, v, m: modeSel.value, col: colSel.value };
      else window.apcMap.cc[l.num] = { t, v };
      window.saveApcMap(); window.drawApcVisual(); window.syncApcClean(true);
    };
    document.getElementById('btnApcClearItem').onclick = () => {
      const l = window.apcState.last; if(!l) return;
      if(l.type==='note') delete window.apcMap.notes[l.num]; else delete window.apcMap.cc[l.num];
      window.saveApcMap(); window.drawApcVisual(); window.syncApcClean(true);
    };
    document.getElementById('btnApcReset').onclick = () => {
      window.apcMap = { notes: {}, cc: {} };
      window.saveApcMap(); window.drawApcVisual(); window.syncApcClean(true);
    };
    document.getElementById('btnApcClose').onclick = () => mod.classList.remove('open');
    badge.onclick = () => { window.drawApcVisual(); mod.classList.add('open'); };
  }, 350);
})();
(function(){
  const tmr = setInterval(() => {
    const mod = document.getElementById('apcModal'), badge = document.getElementById('midiBadge');
    if(!mod || !badge || !window.pickApcCtrl) return;
    clearInterval(tmr);

    const held = {};
    function runPad(n, isOff){
      const c = window.apcMap.notes[n]; if(!c) return;
      const m = c.m || 'go_off';
      if(m === 'flash' || (c.t==='cmd' && c.v==='FLASH')){
        if(!isOff){
          if(held[n]) return; held[n] = JSON.parse(JSON.stringify(fx));
          if(c.t==='cmd') fx.forEach(f=>{if(f.s){f.d=100;f.cd=100}});
          else if(c.t==='fix'&&fx[c.v]){fx[c.v].d=100;fx[c.v].cd=100}
          else if(c.t==='grp'&&groups[c.v]) fx.forEach(f=>{if(groups[c.v].ids.includes(f.id)){f.d=100;f.cd=100}});
          else if(c.t==='exec'&&window.execSlots&&window.execSlots[c.v]){ const sl=window.execSlots[c.v], st=sl.seq&&sl.seq.length?sl.seq[0].st:sl.st; if(st)st.forEach(s=>{const f=fx.find(x=>x.id===s.id);if(f){Object.assign(f,s);f.cd=f.d}}); }
          ui(); rnd(); rndLayout();
        } else if(held[n]){
          held[n].forEach(b=>{const f=fx.find(x=>x.id===b.id);if(f){Object.assign(f,b);f.cd=b.d}});
          delete held[n]; save(); ui(); rnd(); rndLayout();
        }
        return;
      }
      if(isOff) return;
      if(c.t==='cmd' && c.v==='OFF_ALL'){ if(window.offEverythingMA) window.offEverythingMA(); return; }
      if(c.t==='exec'){
        const b = document.getElementById('execBank'), btn = b && b.children[c.v];
        if(btn && btn.classList.contains('act')){ if(window.offEverythingMA) window.offEverythingMA(); }
        else if(btn) btn.click();
      } else if(c.t==='fix' && fx[c.v]){ fx[c.v].d = fx[c.v].d>0?0:100; fx[c.v].s=1; save(); ui(); rnd(); rndLayout(); }
      else if(c.t==='grp' && groups[c.v]){ const on=fx.some(f=>groups[c.v].ids.includes(f.id)&&f.d>0); fx.forEach(f=>{if(groups[c.v].ids.includes(f.id))f.d=on?0:100}); save(); ui(); rnd(); rndLayout(); }
      else if(c.t==='fx'){ const i=['none','fire','pap','pls','tv','cop'].indexOf(c.v), bs=document.querySelectorAll('#fxBox button'); if(bs[i])bs[i].click(); }
      else if(c.t==='gel'){ const gm={'3200K':()=>gel(3200,0),'5600K':()=>gel(5600,0),'Full CTO':()=>gel(2700,8),'Full CTB':()=>gel(6500,-8),'+1/2 Green':()=>gel(null,35),'-1/2 Minus G':()=>gel(null,-35),'Red':()=>hsi(0,100),'Blue':()=>hsi(240,100)}; if(gm[c.v])gm[c.v](); }
      else if(c.t==='cmd'){
        const cm={'GO':'btnGoCue','REC':'btnRecCue','STORE':'maStoreBtn','DEL':'maDelBtn','CLEAR':'maClearBtn','BLACKOUT':'bo'};
        if(cm[c.v]){ const b=document.getElementById(cm[c.v]); if(b)b.click(); }
        else if(c.v==='HIGHLIGHT'){ const b=document.querySelector('#maWing button[data-m="HL"]'); if(b)b.click(); }
        else if(c.v==='FULL'){ fx.forEach(f=>{if(f.s)f.d=100}); save(); ui(); rnd(); rndLayout(); }
        else if(c.v==='ZERO'){ fx.forEach(f=>{if(f.s)f.d=0}); save(); ui(); rnd(); rndLayout(); }
      }
      setTimeout(() => window.syncApcClean(false), 40);
    }

    if(navigator.requestMIDIAccess){
      navigator.requestMIDIAccess({ sysex: true }).then(acc => {
        const bind = () => {
          const ins = [...acc.inputs.values()], outs = [...acc.outputs.values()];
          const apcIn = ins.find(i => /apc/i.test(i.name)) || ins[0];
          window.apcState.midiOut = outs.find(o => /apc/i.test(o.name)) || outs[0] || null;
          if(apcIn){
            badge.innerHTML = `<span style="color:#34c759;font-weight:800">🎹 ${apcIn.name}</span>`;
            apcIn.onmidimessage = msg => {
              const [st, d1, d2] = msg.data, tp = st & 0xf0;
              if(tp===0xb0){
                if(mod.classList.contains('open')) window.pickApcCtrl('cc', d1);
                else {
                  const c = window.apcMap.cc[d1]; if(!c) return; const pct = Math.round((d2/127)*100);
                  if(c.t==='f_fix'&&fx[c.v]){ fx[c.v].d=pct; save(); ui(); rnd(); rndLayout(); }
                  else if(c.t==='f_grp'&&groups[c.v]){ fx.forEach(f=>{if(groups[c.v].ids.includes(f.id))f.d=pct}); save(); ui(); rnd(); rndLayout(); }
                  else if(c.t==='f_sys'){
                    if(c.v==='MASTER'){ m=pct; ms.value=m; mv.textContent=m+'%'; }
                    else if(c.v==='FX SPEED'){ sp=Math.max(1,pct); spd.value=sp; sv.textContent=sp+'%'; }
                    else if(c.v==='FADE'){ fd=Math.round((d2/127)*30)/10; fad.value=Math.round(fd*10); fv.textContent=fd.toFixed(1)+'s'; }
                    if(window.pushSync) window.pushSync();
                  }
                }
              } else if(tp===0x90 && d2>0){ if(mod.classList.contains('open')) window.pickApcCtrl('note', d1); else runPad(d1, false); }
              else if(tp===0x80 || (tp===0x90 && d2===0)) runPad(d1, true);
            };
            window.syncApcClean(true);
          } else badge.innerHTML = '🎹 MIDI Маппер (APC mini 2)';
        };
        bind(); acc.onstatechange = bind;
      });
    }
    setInterval(() => window.syncApcClean(false), 400);
  }, 400);
})();
(function(){
  const t = setInterval(() => {
    if(!window.syncApcClean) return;
    clearInterval(t);

    const PAL_MAP = { red:5, green:21, blue:45, orange:9, yellow:13, cyan:37, purple:53, white:3, off:0 };

    window.syncApcClean = function(force){
      const out = window.apcState && window.apcState.midiOut;
      if(!out) return;
      if(force) window.apcState.cache = {};

      const queue = [];
      const enqueue = (n, ch, vel) => {
        const k = ch + ':' + vel;
        if(window.apcState.cache[n] === k) return;
        window.apcState.cache[n] = k;
        queue.push([0x90 | ch, n, vel]);
      };

      for(let n = 0; n < 64; n++){
        const c = window.apcMap && window.apcMap.notes[n];
        if(!c){
          // Канал 6 (полная яркость без ШИМ-мерцания), vel 3 = чистый белый, vel 0 = выкл
          enqueue(n, 6, window.apcIdleWhite ? 3 : 0);
          continue;
        }
        if(c.col && c.col !== 'auto' && PAL_MAP[c.col] !== undefined){
          enqueue(n, 6, PAL_MAP[c.col]);
          continue;
        }
        if(c.t === 'exec'){
          const b = document.getElementById('execBank'), sl = (window.execSlots||[])[c.v];
          const act = b && b.children[c.v] && b.children[c.v].classList.contains('act');
          enqueue(n, 6, act ? 9 : (sl ? 21 : 0));
        } else if(c.t === 'fix'){
          const f = fx[c.v];
          enqueue(n, 6, f && f.s ? 45 : (f && f.d > 0 ? 13 : 1));
        } else {
          enqueue(n, 6, 9);
        }
      }

      for(let n = 64; n <= 122; n++){
        enqueue(n, 0, (window.apcMap && window.apcMap.notes[n]) ? 1 : 0);
      }

      // Отправляем очередь пакетов с интервалом 2 мс, чтобы USB-буфер Akai не терял ни одного пэда
      queue.forEach((msg, idx) => {
        setTimeout(() => {
          try { out.send(msg); } catch(e){}
        }, idx * 2);
      });
    };

    window.syncApcClean(true);
  }, 450);
})();
(function(){
  const t = setInterval(() => {
    if(!window.syncApcClean) return;
    clearInterval(t);

    const PAL_MAP = { red:5, green:21, blue:45, orange:9, yellow:13, cyan:37, purple:53, white:3, off:0 };

    window.syncApcClean = function(force){
      const out = window.apcState && window.apcState.midiOut;
      if(!out) return;
      if(force) window.apcState.cache = {};

      const queue = [];
      const enqueue = (n, ch, vel) => {
        const k = ch + ':' + vel;
        if(window.apcState.cache[n] === k) return;
        window.apcState.cache[n] = k;
        // Сначала гасим ноту (сброс аппаратного таймера мигания), затем ставим ровный канал
        if(vel > 0) queue.push([0x90, n, 0]);
        queue.push([0x90 | ch, n, vel]);
      };

      for(let n = 0; n < 64; n++){
        const c = window.apcMap && window.apcMap.notes[n];
        if(!c){
          // Канал 2 (0x92 = 50% яркости) не перегружает USB 500mA при 64 белых пэдах и не мерцает
          enqueue(n, window.apcIdleWhite ? 2 : 0, window.apcIdleWhite ? 3 : 0);
          continue;
        }
        if(c.col && c.col !== 'auto' && PAL_MAP[c.col] !== undefined){
          enqueue(n, 6, PAL_MAP[c.col]);
          continue;
        }
        if(c.t === 'exec'){
          const b = document.getElementById('execBank'), sl = (window.execSlots||[])[c.v];
          const act = b && b.children[c.v] && b.children[c.v].classList.contains('act');
          enqueue(n, 6, act ? 9 : (sl ? 21 : 0));
        } else if(c.t === 'fix'){
          const f = fx[c.v];
          enqueue(n, 6, f && f.s ? 45 : (f && f.d > 0 ? 13 : 1));
        } else {
          enqueue(n, 6, 9);
        }
      }

      for(let n = 64; n <= 122; n++){
        enqueue(n, 0, (window.apcMap && window.apcMap.notes[n]) ? 1 : 0);
      }

      queue.forEach((msg, idx) => {
        setTimeout(() => {
          try { out.send(msg); } catch(e){}
        }, idx * 2);
      });
    };

    window.syncApcClean(true);
  }, 450);
})();
(function(){
  const t = setInterval(() => {
    const idleBtn = document.getElementById('btnApcIdleMode');
    if(!idleBtn || document.getElementById('btnApcPageSwitch')) return;
    clearInterval(t);

    // Программное переключение Akai APC mini mk2 на чистый пользовательский стол (User Page)
    window.switchAkaiToUserPage = function(){
      const out = window.apcState && window.apcState.midiOut;
      if(!out) return;
      try {
        // 1. SysEx перевод APC mini mk2 в User/Note режим (0x42) и Mode 0x41
        out.send([0xF0, 0x47, 0x7F, 0x4F, 0x60, 0x00, 0x04, 0x43, 0x01, 0x01, 0x00, 0xF7]);
        // 2. Программная эмуляция одновременного нажатия SHIFT (122) + Track 8 / Mode (107) + Scene 8 (119)
        out.send([0x90, 122, 127]);
        setTimeout(() => {
          try {
            out.send([0x90, 107, 127]);
            out.send([0x80, 107, 0]);
            out.send([0x90, 119, 127]);
            out.send([0x80, 119, 0]);
          } catch(e){}
        }, 40);
        setTimeout(() => {
          try {
            out.send([0x80, 122, 0]);
            if(window.syncApcClean) window.syncApcClean(true);
          } catch(e){}
        }, 90);
      } catch(e){}
    };

    const pgBtn = document.createElement('button');
    pgBtn.id = 'btnApcPageSwitch';
    pgBtn.className = 'b';
    pgBtn.textContent = '🔄 Стол Akai (User)';
    pgBtn.style.cssText = 'padding:5px 10px;font-size:11px;font-weight:700;border-color:#ff9500';
    pgBtn.onclick = window.switchAkaiToUserPage;
    idleBtn.insertAdjacentElement('beforebegin', pgBtn);

    // Автоматически переключаем стол при старте
    setTimeout(window.switchAkaiToUserPage, 400);
  }, 450);
})();
(function(){
  function forceScanMidi(){
    const badge = document.getElementById('midiBadge');
    if(!navigator.requestMIDIAccess){
      if(badge) badge.innerHTML = '<span>🎹 MIDI не поддерживается</span>';
      return;
    }
    navigator.requestMIDIAccess({ sysex: true }).then(acc => {
      const ins = [...acc.inputs.values()];
      const outs = [...acc.outputs.values()];
      const apcIn = ins.find(i => /apc/i.test(i.name)) || ins[0];
      const apcOut = outs.find(o => /apc/i.test(o.name)) || outs[0];
      if(window.apcState) window.apcState.midiOut = apcOut || null;

      if(apcIn){
        if(badge) badge.innerHTML = `<span style="color:#34c759;font-weight:800">🎹 ${apcIn.name}</span>`;
        if(window.syncApcClean) window.syncApcClean(true);
      } else {
        if(badge) badge.innerHTML = '<span>🎹 MIDI Маппер (Нет устр.)</span>';
      }
    }).catch(err => {
      if(badge) badge.innerHTML = '<span style="color:#ff453a">🎹 MIDI: Разреши доступ</span>';
    });
  }
  setTimeout(forceScanMidi, 600);
})();
(function(){
  async function connectMidiSafe(){
    const badge = document.getElementById('midiBadge');
    if(!navigator.requestMIDIAccess) return;
    let acc = null;
    try { acc = await navigator.requestMIDIAccess({ sysex: true }); }
    catch(e){ try { acc = await navigator.requestMIDIAccess({ sysex: false }); } catch(e2){} }
    if(!acc){
      if(badge) badge.innerHTML = '<span style="color:#ff453a">🎹 MIDI заблокирован браузером</span>';
      return;
    }

    const attach = () => {
      const ins = [...acc.inputs.values()];
      const outs = [...acc.outputs.values()];
      const apcIn = ins.find(i => /apc/i.test(i.name)) || ins[0];
      const apcOut = outs.find(o => /apc/i.test(o.name)) || outs[0];
      if(window.apcState) window.apcState.midiOut = apcOut || null;

      if(apcIn){
        if(badge) badge.innerHTML = `<span style="color:#34c759;font-weight:800">🎹 ${apcIn.name}</span>`;
        apcIn.onmidimessage = msg => {
          const [st, d1, d2] = msg.data, tp = st & 0xf0;
          const mod = document.getElementById('apcModal');
          if(tp === 0xb0){
            if(mod && mod.classList.contains('open') && window.pickApcCtrl) window.pickApcCtrl('cc', d1);
            else {
              const c = window.apcMap && window.apcMap.cc[d1]; if(!c) return;
              const pct = Math.round((d2 / 127) * 100);
              if(c.t==='f_fix' && fx[c.v]){ fx[c.v].d=pct; save(); ui(); rnd(); rndLayout(); }
              else if(c.t==='f_grp' && groups[c.v]){ fx.forEach(f=>{if(groups[c.v].ids.includes(f.id))f.d=pct}); save(); ui(); rnd(); rndLayout(); }
              else if(c.t==='f_sys'){
                if(c.v==='MASTER'){ m=pct; ms.value=m; mv.textContent=m+'%'; }
                else if(c.v==='FX SPEED'){ sp=Math.max(1,pct); spd.value=sp; sv.textContent=sp+'%'; }
                else if(c.v==='FADE'){ fd=Math.round((d2/127)*30)/10; fad.value=Math.round(fd*10); fv.textContent=fd.toFixed(1)+'s'; }
                if(window.pushSync) window.pushSync();
              }
            }
          } else if(tp === 0x90 && d2 > 0){
            if(mod && mod.classList.contains('open') && window.pickApcCtrl) window.pickApcCtrl('note', d1);
            else if(window.execApcNoteEx) window.execApcNoteEx(d1, false);
          } else if(tp === 0x80 || (tp === 0x90 && d2 === 0)){
            if(window.execApcNoteEx) window.execApcNoteEx(d1, true);
          }
        };
        if(window.syncApcClean) window.syncApcClean(true);
      } else {
        if(badge) badge.innerHTML = '<span>🎹 MIDI Маппер (Подключи USB)</span>';
      }
    };

    attach();
    acc.onstatechange = attach;
  }
  setTimeout(connectMidiSafe, 500);
})();
(function(){
  const t = setInterval(() => {
    const rstBtn = document.getElementById('btnApcReset');
    if(!rstBtn) return;
    clearInterval(t);

    // Очищаем канальные фейдеры CC 48..55, если они были назначены по умолчанию, и оставляем только Master (CC 56)
    if(window.apcMap && window.apcMap.cc){
      for(let cc = 48; cc <= 55; cc++){
        if(window.apcMap.cc[cc] && window.apcMap.cc[cc].t === 'f_fix'){
          delete window.apcMap.cc[cc];
        }
      }
      window.apcMap.cc[56] = { t: 'f_sys', v: 'MASTER' };
      if(window.saveApcMap) window.saveApcMap();
      if(window.drawApcVisual) window.drawApcVisual();
    }

    // При нажатии "Сброс" очищаем все пэды и фейдеры 1-8, оставляя только Grand Master
    rstBtn.onclick = () => {
      window.apcMap = { notes: {}, cc: { 56: { t: 'f_sys', v: 'MASTER' } } };
      if(window.saveApcMap) window.saveApcMap();
      if(window.drawApcVisual) window.drawApcVisual();
      if(window.syncApcClean) window.syncApcClean(true);
    };
  }, 450);
})();
