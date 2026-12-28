(function(){
  const tmr = setInterval(() => {
    const autoBtn = document.getElementById('btnAutoCue');
    if(!autoBtn) return;
    clearInterval(tmr);
    if(document.getElementById('maWing')) return;

    let cmd = [], hl = false, hlBak = [];
    const w = document.createElement('div');
    w.id = 'maWing';
    w.style.cssText = 'display:flex;align-items:center;gap:6px;background:#141418;padding:4px 8px;border-radius:10px;border:1px solid #32323a;flex-shrink:0';
    w.innerHTML = '<div style="display:flex;flex-direction:column;gap:3px"><div id="maCmd" style="background:#0b0b0e;color:#34c759;font-family:monospace;font-size:11px;padding:2px 6px;border-radius:4px;border:1px solid #2c2c34;min-width:140px">CMD: _</div><div style="display:flex;gap:3px"><button class="b" data-m="100" style="padding:4px 7px;font-size:11px;font-weight:800;background:#ff9500!important;color:#000!important">FULL</button><button class="b" data-m="50" style="padding:4px 6px;font-size:11px">50%</button><button class="b" data-m="0" style="padding:4px 6px;font-size:11px">ZERO</button><button class="b" data-m="HL" style="padding:4px 6px;font-size:11px;font-weight:800">HIGHLIGHT</button></div></div><div id="maPad" style="display:grid;grid-template-columns:repeat(8,auto);gap:3px"></div><button class="b" data-k="PLEASE" style="padding:12px 10px;font-size:11px;font-weight:800;background:#ff9500!important;color:#000!important">PLEASE</button>';
    autoBtn.parentElement.insertAdjacentElement('afterend', w);

    const pad = document.getElementById('maPad');
    ['1','2','3','4','5','THRU','+','⌫','6','7','8','9','0','-','AT','CLR'].forEach(k => {
      const b = document.createElement('button');
      b.className = 'b'; b.dataset.k = k; b.textContent = k;
      b.style.cssText = 'padding:3px 7px;font-size:11px;text-align:center' + (k==='AT'?';color:#ff9500;font-weight:800':(k==='⌫'||k==='CLR'?';color:#ff453a':''));
      pad.appendChild(b);
    });

    const upd = () => { document.getElementById('maCmd').textContent = 'CMD: ' + (cmd.join('') || '_'); };
    w.onclick = e => {
      const b = e.target.closest('button'); if(!b) return;
      const m = b.dataset.m, k = b.dataset.k;
      if(m==='100'||m==='50'||m==='0'){ fx.forEach(f=>{if(f.s)f.d=+m}); save(); ui(); rnd(); rndLayout(); return; }
      if(m==='HL'){ hl=!hl; b.classList.toggle('act',hl); if(hl){ hlBak=fx.map(f=>({id:f.id,d:f.d,c:f.c,mode:f.mode})); fx.forEach(f=>{f.d=f.s?100:0;if(f.s){f.mode='cct';f.c=5600}}); } else { hlBak.forEach(x=>{const t=fx.find(f=>f.id===x.id);if(t)Object.assign(t,x)}); } save(); ui(); rnd(); rndLayout(); return; }
      if(k==='⌫'){ cmd.pop(); upd(); return; }
      if(k==='CLR'){ cmd=[]; upd(); return; }
      if(k==='PLEASE'){
        const raw = cmd.join(''); cmd = []; upd(); if(!raw) return;
        const [selP, valP] = raw.split('AT');
        if(selP){
          const ns = new Set(); let md = '+';
          selP.split(/([+-])/).forEach(t => {
            if(t==='+'||t==='-'){ md=t; return; } if(!t) return;
            if(t.includes('THRU')){ const [a,z]=t.split('THRU').map(Number); if(a&&z) for(let i=Math.min(a,z);i<=Math.max(a,z);i++) md==='+'?ns.add(i-1):ns.delete(i-1); }
            else { const ix=Number(t)-1; if(ix>=0) md==='+'?ns.add(ix):ns.delete(ix); }
          });
          fx.forEach((f,i)=>f.s=ns.has(i)?1:0);
        }
        if(valP!==undefined && valP!==''){ const dv=Math.min(100,Math.max(0,Number(valP))); if(!isNaN(dv)) fx.forEach(f=>{if(f.s)f.d=dv}); }
        save(); ui(); rnd(); rndLayout(); return;
      }
      if(k){ cmd.push(k); upd(); }
    };
  }, 200);
})();
(function(){
  const tmr = setInterval(() => {
    const hlBtn = document.querySelector('#maWing button[data-m="HL"]');
    if(!hlBtn) return;
    clearInterval(tmr);
    if(document.getElementById('maFlashBtn')) return;

    const flBtn = document.createElement('button');
    flBtn.id = 'maFlashBtn';
    flBtn.className = 'b';
    flBtn.textContent = '⚡ FLASH';
    flBtn.style.cssText = 'padding:4px 7px;font-size:11px;font-weight:800;background:#007aff!important;color:#fff!important';
    hlBtn.insertAdjacentElement('afterend', flBtn);

    let flashing = false;
    let flashBak = [];

    const startFlash = () => {
      if(flashing) return;
      flashing = true;
      flBtn.style.background = '#fff';
      flBtn.style.color = '#000';
      flashBak = fx.map(f => ({ id: f.id, d: f.d, cd: f.cd }));
      fx.forEach(f => {
        if(f.s){ f.d = 100; f.cd = 100; }
      });
      ui(); rnd(); rndLayout();
    };

    const stopFlash = () => {
      if(!flashing) return;
      flashing = false;
      flBtn.style.background = '#007aff';
      flBtn.style.color = '#fff';
      flashBak.forEach(b => {
        const t = fx.find(f => f.id === b.id);
        if(t){ t.d = b.d; t.cd = b.cd; }
      });
      ui(); rnd(); rndLayout();
    };

    flBtn.addEventListener('pointerdown', e => { e.preventDefault(); flBtn.setPointerCapture(e.pointerId); startFlash(); });
    flBtn.addEventListener('pointerup', stopFlash);
    flBtn.addEventListener('pointercancel', stopFlash);

    window.addEventListener('keydown', e => {
      if(['INPUT','SELECT'].includes(document.activeElement.tagName)) return;
      if(e.code === 'KeyF' && !e.repeat){ e.preventDefault(); startFlash(); }
    });
    window.addEventListener('keyup', e => {
      if(e.code === 'KeyF') stopFlash();
    });
  }, 200);
})();
(function(){
  const boBtn = document.getElementById('bo');
  if(!boBtn) return;

  window.bo = false;

  const toggleBlackout = () => {
    window.bo = !window.bo;
    bo = window.bo;
    boBtn.classList.toggle('act', window.bo);
    boBtn.textContent = window.bo ? 'BLACKOUT (ACTIVE)' : 'BLACKOUT';
    if(window.bo){
      // Мгновенно отправляем нули по всем 512 каналам Art-Net
      const zeroCh = {};
      for(let i = 1; i <= 512; i++) zeroCh[i] = 0;
      if(ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'SET', ch: zeroCh }));
    }
    if(window.pushSync) window.pushSync();
  };

  boBtn.onclick = toggleBlackout;

  window.addEventListener('keydown', e => {
    if(['INPUT','SELECT'].includes(document.activeElement.tagName)) return;
    if(e.code === 'KeyB' && !e.repeat){ e.preventDefault(); toggleBlackout(); }
  });
})();
(function(){
  const bar = document.querySelector('.topbar');
  if(!bar || document.getElementById('netBadge')) return;

  window.netCfg = JSON.parse(localStorage.getItem('gd_net_cfg') || '{"proto":"artnet","ip":"255.255.255.255","univ":0}');

  const badge = document.createElement('div');
  badge.id = 'netBadge';
  badge.style.cssText = 'display:flex;align-items:center;gap:6px;background:#141418;padding:4px 10px;border-radius:10px;border:1px solid #32323a;cursor:pointer;font-size:11px';
  bar.insertBefore(badge, bar.children[1]);

  function updBadge(){
    const isSacn = window.netCfg.proto === 'sacn';
    const uShow = isSacn ? ('U' + (+window.netCfg.univ + 1)) : ('U' + window.netCfg.univ);
    const dest = isSacn && window.netCfg.ip === '255.255.255.255'
      ? `239.255.0.${+window.netCfg.univ + 1}:5568`
      : `${window.netCfg.ip}:${isSacn ? 5568 : 6454}`;
    badge.innerHTML = `<span style="background:${isSacn?'#af52de':'#007aff'};color:#fff;padding:2px 6px;border-radius:5px;font-weight:800">${isSacn?'sACN E1.31':'ART-NET'}</span><span style="font-family:monospace;color:#34c759;font-weight:700">${uShow} • ${dest}</span><span style="color:#8e8e93">⚙</span>`;
    if(typeof st !== 'undefined'){
      st.textContent = `● ${isSacn?'sACN':'Art-Net'} ${uShow}`;
    }
  }
  updBadge();

  // Модалка настройки сети Art-Net / sACN по клику на бейдж
  const netMod = document.createElement('div');
  netMod.className = 'modal';
  netMod.innerHTML = `
    <div class="mbox">
      <h2>Выход DMX (Art-Net / sACN)</h2>
      <div style="display:flex;gap:6px">
        <button class="b" id="btnProtoArt" style="flex:1;text-align:center">Art-Net (6454)</button>
        <button class="b" id="btnProtoSacn" style="flex:1;text-align:center">sACN E1.31 (5568)</button>
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span style="font-size:13px;color:var(--m);width:95px">Universe:</span>
        <input class="inp" id="inpNetUniv" type="number" min="0" max="63" style="flex:1">
      </div>
      <div style="display:flex;gap:8px;align-items:center">
        <span style="font-size:13px;color:var(--m);width:95px">IP моста:</span>
        <input class="inp" id="inpNetIp" placeholder="255.255.255.255">
      </div>
      <div style="display:flex;gap:6px">
        <button class="b" id="btnIpBcast" style="flex:1;padding:6px;font-size:11px;text-align:center">Broadcast (Все)</button>
        <button class="b" id="btnIpLocal" style="flex:1;padding:6px;font-size:11px;text-align:center">192.168.0.x</button>
      </div>
      <div style="display:flex;gap:8px;margin-top:4px">
        <button class="b" id="btnNetCancel" style="flex:1;text-align:center">Отмена</button>
        <button class="b" id="btnNetSave" style="flex:1;text-align:center;background:#34c759!important;color:#000!important;font-weight:800">Применить</button>
      </div>
    </div>
  `;
  document.body.appendChild(netMod);

  let tmpProto = window.netCfg.proto;
  const syncProtoBtns = () => {
    document.getElementById('btnProtoArt').classList.toggle('act', tmpProto === 'artnet');
    document.getElementById('btnProtoSacn').classList.toggle('act', tmpProto === 'sacn');
  };

  badge.onclick = () => {
    tmpProto = window.netCfg.proto;
    syncProtoBtns();
    document.getElementById('inpNetUniv').value = window.netCfg.univ;
    document.getElementById('inpNetIp').value = window.netCfg.ip;
    netMod.classList.add('open');
  };
  document.getElementById('btnProtoArt').onclick = () => { tmpProto = 'artnet'; syncProtoBtns(); };
  document.getElementById('btnProtoSacn').onclick = () => { tmpProto = 'sacn'; syncProtoBtns(); };
  document.getElementById('btnIpBcast').onclick = () => { document.getElementById('inpNetIp').value = '255.255.255.255'; };
  document.getElementById('btnIpLocal').onclick = () => { document.getElementById('inpNetIp').value = '192.168.0.200'; };
  document.getElementById('btnNetCancel').onclick = () => netMod.classList.remove('open');
  document.getElementById('btnNetSave').onclick = () => {
    window.netCfg = {
      proto: tmpProto,
      univ: Math.max(0, Math.min(63, +document.getElementById('inpNetUniv').value || 0)),
      ip: document.getElementById('inpNetIp').value.trim() || '255.255.255.255'
    };
    localStorage.setItem('gd_net_cfg', JSON.stringify(window.netCfg));
    updBadge();
    if(typeof rnd === 'function') rnd();
    if(ws && ws.readyState === 1) ws.send(JSON.stringify({ type: 'NET', cfg: window.netCfg }));
    netMod.classList.remove('open');
  };

  // Отображаем U0.001 в карточках приборов
  const prevRnd = window.rnd;
  window.rnd = function(){
    prevRnd();
    const uTag = window.netCfg.proto === 'sacn' ? (+window.netCfg.univ + 1) : window.netCfg.univ;
    [...fl.children].forEach((card, i) => {
      const sm = card.querySelector('small');
      if(sm && fx[i]){
        const pr = getProf(fx[i].p);
        sm.textContent = `U${uTag}.${String(fx[i].a).padStart(3,'0')}–${String(fx[i].a+pr.ch-1).padStart(3,'0')} • ${fx[i].d}% • ${fx[i].mode==='hsi'?'HSI '+fx[i].h+'°':fx[i].c+'K'}`;
      }
    });
  };
  if(typeof rnd === 'function') rnd();
})();
(function(){
  const baseLayout = window.rndLayout;
  window.rndLayout = function(){
    baseLayout();
    const nodes = [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox');
    fx.forEach((f, idx) => {
      const node = nodes[idx];
      if(!node) return;
      const start = (sx, sy) => {
        dragging = true;
        let moved = false;
        const grp = f.s ? fx.map((x,i)=>({x, n:nodes[i], ox:x.lx, oy:x.ly})).filter(g=>g.x.s && g.n) : [{x:f, n:node, ox:f.lx, oy:f.ly}];
        const move = (cx, cy) => {
          const dx = cx - sx, dy = cy - sy;
          if(Math.hypot(dx, dy) > 4) moved = true;
          grp.forEach(g => {
            g.x.lx = Math.max(4, Math.min(layoutCanvas.clientWidth - (g.n.offsetWidth||96), g.ox + dx));
            g.x.ly = Math.max(4, Math.min(layoutCanvas.clientHeight - (g.n.offsetHeight||50), g.oy + dy));
            g.n.style.left = g.x.lx + 'px'; g.n.style.top = g.x.ly + 'px';
          });
        };
        const end = () => {
          dragging = false;
          window.removeEventListener('mousemove', mm); window.removeEventListener('mouseup', end);
          window.removeEventListener('touchmove', tm); window.removeEventListener('touchend', end);
          if(moved) save();
          else { if(window.multiSelectMode) f.s=!f.s; else { fx.forEach(x=>x.s=0); f.s=1; } ui(); rnd(); rndLayout(); }
        };
        const mm = e => move(e.clientX, e.clientY), tm = e => { if(e.touches[0]) move(e.touches[0].clientX, e.touches[0].clientY); };
        window.addEventListener('mousemove', mm); window.addEventListener('mouseup', end);
        window.addEventListener('touchmove', tm, {passive:false}); window.addEventListener('touchend', end);
      };
      node.onmousedown = e => { e.preventDefault(); start(e.clientX, e.clientY); };
      node.ontouchstart = e => { if(e.touches[0]) start(e.touches[0].clientX, e.touches[0].clientY); };
    });
  };
  rndLayout();
})();
(function(){
  const gridBtn = document.getElementById('btnAutoArrange');
  if(!gridBtn || document.getElementById('btnArrCircle')) return;

  const box = document.createElement('div');
  box.style.cssText = 'display:flex;gap:4px';
  box.innerHTML = `
    <button class="b" id="btnArrCircle" style="padding:5px 8px;font-size:11px">◯ Круг</button>
    <button class="b" id="btnArrLine" style="padding:5px 8px;font-size:11px">↗ По возр.</button>
    <button class="b" id="btnArrSquare" style="padding:5px 8px;font-size:11px">⊞ Квадрат</button>
  `;
  gridBtn.parentNode.insertBefore(box, gridBtn);

  function getTargetList(){
    const sel = fx.filter(f => f.s);
    return sel.length > 1 ? sel : fx;
  }

  function applyArrange(mode){
    const list = getTargetList();
    const n = list.length;
    if(!n) return;
    const W = Math.max(300, layoutCanvas.clientWidth - 130);
    const H = Math.max(220, layoutCanvas.clientHeight - 70);
    const cx = W / 2, cy = H / 2;

    if(mode === 'circle'){
      const rx = Math.max(60, cx - 20), ry = Math.max(50, cy - 15);
      list.forEach((f, i) => {
        const ang = (i / n) * Math.PI * 2 - Math.PI / 2;
        f.lx = Math.round(cx + Math.cos(ang) * rx);
        f.ly = Math.round(cy + Math.sin(ang) * ry);
      });
    } else if(mode === 'line'){
      const sorted = [...list].sort((a, b) => a.a - b.a);
      sorted.forEach((f, i) => {
        const t = n === 1 ? 0.5 : i / (n - 1);
        f.lx = Math.round(16 + t * (W - 24));
        f.ly = Math.round(H - 20 - t * (H - 36));
      });
    } else if(mode === 'square'){
      const side = Math.ceil(n / 4);
      list.forEach((f, i) => {
        const edge = Math.floor(i / side);
        const pos = (i % side) / Math.max(1, side);
        if(edge === 0){ f.lx = 16 + pos * (W - 24); f.ly = 16; }
        else if(edge === 1){ f.lx = W - 8; f.ly = 16 + pos * (H - 28); }
        else if(edge === 2){ f.lx = W - 8 - pos * (W - 24); f.ly = H - 12; }
        else { f.lx = 16; f.ly = H - 12 - pos * (H - 28); }
        f.lx = Math.round(f.lx); f.ly = Math.round(f.ly);
      });
    }
    save(); rndLayout();
  }

  document.getElementById('btnArrCircle').onclick = () => applyArrange('circle');
  document.getElementById('btnArrLine').onclick = () => applyArrange('line');
  document.getElementById('btnArrSquare').onclick = () => applyArrange('square');
})();
(function(){
  const gridBtn = document.getElementById('btnAutoArrange');
  const canvas = document.getElementById('layoutCanvas');
  if(!gridBtn || !canvas || document.getElementById('btnZoomOut')) return;

  window.layoutScale = +(localStorage.getItem('gd_layout_scale') || 1);

  const zBox = document.createElement('div');
  zBox.style.cssText = 'display:flex;gap:3px;align-items:center';
  zBox.innerHTML = `
    <button class="b" id="btnZoomOut" style="padding:5px 8px;font-size:11px;font-weight:800">🔍−</button>
    <span id="lblZoom" style="font-size:11px;color:#aeaeb2;min-width:34px;text-align:center">${Math.round(window.layoutScale*100)}%</span>
    <button class="b" id="btnZoomIn" style="padding:5px 8px;font-size:11px;font-weight:800">🔍+</button>
  `;
  gridBtn.parentNode.insertBefore(zBox, gridBtn);

  function setScale(val){
    window.layoutScale = Math.min(1.6, Math.max(0.55, Math.round(val * 100) / 100));
    localStorage.setItem('gd_layout_scale', window.layoutScale);
    document.getElementById('lblZoom').textContent = Math.round(window.layoutScale * 100) + '%';
    rndLayout();
  }

  document.getElementById('btnZoomOut').onclick = () => setScale(window.layoutScale - 0.15);
  document.getElementById('btnZoomIn').onclick = () => setScale(window.layoutScale + 0.15);

  canvas.addEventListener('wheel', e => {
    e.preventDefault();
    setScale(window.layoutScale + (e.deltaY < 0 ? 0.1 : -0.1));
  }, { passive: false });

  function inlineRename(f, node){
    if(node.querySelector('input')) return;
    const inp = document.createElement('input');
    inp.value = f.n;
    inp.style.cssText = 'position:absolute;inset:2px;width:calc(100% - 4px);background:#111113;color:#fff;border:1.5px solid #ff9500;border-radius:8px;font-size:12px;font-weight:800;text-align:center;z-index:60;outline:none';
    node.appendChild(inp);
    inp.focus();
    inp.select();

    const commit = () => {
      const nv = inp.value.trim();
      if(nv && nv !== f.n){
        f.n = nv;
        save();
      }
      ui(); rnd(); rndLayout();
    };
    inp.onkeydown = e => {
      e.stopPropagation();
      if(e.key === 'Enter') commit();
      if(e.key === 'Escape'){ ui(); rnd(); rndLayout(); }
    };
    inp.onblur = commit;
    inp.onmousedown = e => e.stopPropagation();
    inp.ontouchstart = e => e.stopPropagation();
  }

  const prevLayout = window.rndLayout;
  window.rndLayout = function(){
    prevLayout();
    const sc = window.layoutScale || 1;
    const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');

    fx.forEach((f, idx) => {
      const node = nodes[idx];
      if(!node) return;
      node.style.transform = `scale(${sc})`;
      node.style.transformOrigin = 'top left';

      // Двойной клик / двойной тап для быстрого переименования
      node.ondblclick = e => { e.stopPropagation(); inlineRename(f, node); };
      let lastTap = 0;
      node.addEventListener('touchend', e => {
        const now = Date.now();
        if(now - lastTap < 320){
          e.preventDefault();
          inlineRename(f, node);
        }
        lastTap = now;
      });
    });
  };

  rndLayout();
})();
(function(){
  const sqBtn = document.getElementById('btnArrSquare');
  if(!sqBtn || document.getElementById('btnArrHoriz')) return;

  const hBtn = document.createElement('button');
  hBtn.id = 'btnArrHoriz';
  hBtn.className = 'b';
  hBtn.textContent = '↔ Гориз.';
  hBtn.style.cssText = 'padding:5px 8px;font-size:11px';

  const vBtn = document.createElement('button');
  vBtn.id = 'btnArrVert';
  vBtn.className = 'b';
  vBtn.textContent = '↕ Верт.';
  vBtn.style.cssText = 'padding:5px 8px;font-size:11px';

  sqBtn.insertAdjacentElement('afterend', vBtn);
  sqBtn.insertAdjacentElement('afterend', hBtn);

  function alignAxis(axis){
    const sel = fx.filter(f => f.s);
    const list = sel.length > 1 ? sel : fx;
    const n = list.length;
    if(!n) return;

    const W = Math.max(260, layoutCanvas.clientWidth - 130);
    const H = Math.max(200, layoutCanvas.clientHeight - 70);

    if(axis === 'horiz'){
      const midY = sel.length > 1
        ? Math.round(list.reduce((acc, f) => acc + f.ly, 0) / n)
        : Math.round(H / 2);
      list.forEach((f, i) => {
        const t = n === 1 ? 0.5 : i / (n - 1);
        f.lx = Math.round(16 + t * (W - 24));
        f.ly = Math.max(8, Math.min(H, midY));
      });
    } else {
      const midX = sel.length > 1
        ? Math.round(list.reduce((acc, f) => acc + f.lx, 0) / n)
        : Math.round(W / 2);
      list.forEach((f, i) => {
        const t = n === 1 ? 0.5 : i / (n - 1);
        f.lx = Math.max(8, Math.min(W, midX));
        f.ly = Math.round(16 + t * (H - 28));
      });
    }
    save(); rndLayout();
  }

  hBtn.onclick = () => alignAxis('horiz');
  vBtn.onclick = () => alignAxis('vert');
})();
(function(){
  const vBtn = document.getElementById('btnArrVert');
  if(!vBtn || document.getElementById('btnArrRand')) return;

  const rBtn = document.createElement('button');
  rBtn.id = 'btnArrRand';
  rBtn.className = 'b';
  rBtn.textContent = '🎲 Хаос';
  rBtn.style.cssText = 'padding:5px 8px;font-size:11px';

  vBtn.insertAdjacentElement('afterend', rBtn);

  rBtn.onclick = () => {
    const sel = fx.filter(f => f.s);
    const list = sel.length > 1 ? sel : fx;
    if(!list.length) return;

    const maxX = Math.max(140, layoutCanvas.clientWidth - 135);
    const maxY = Math.max(100, layoutCanvas.clientHeight - 75);
    const placed = [];

    list.forEach(f => {
      let bestX = 16, bestY = 16;
      for(let attempt = 0; attempt < 25; attempt++){
        const cx = Math.round(12 + Math.random() * (maxX - 12));
        const cy = Math.round(12 + Math.random() * (maxY - 12));
        const clash = placed.some(p => Math.abs(p.x - cx) < 75 && Math.abs(p.y - cy) < 42);
        bestX = cx; bestY = cy;
        if(!clash) break;
      }
      placed.push({ x: bestX, y: bestY });
      f.lx = bestX;
      f.ly = bestY;
    });

    save(); rndLayout();
  };
})();
(function(){
  const fxBox = document.getElementById('fxBox');
  if(!fxBox) return;

  // 1. Гарантируем переключение FX на всех выделенных приборах
  fxBox.onclick = (e) => {
    const btn = e.target.closest('button');
    if(!btn) return;
    const mode = btn.dataset.fx || 'none';
    fxBox.querySelectorAll('button').forEach(b => b.classList.remove('act'));
    btn.classList.add('act');
    fx.forEach(f => { if(f.s) f.e = mode; });
    save();
  };

  // Подсветка активной кнопки FX при выборе другого прибора
  const prevUi = window.ui;
  window.ui = function(){
    prevUi();
    const s = fx.find(f => f.s);
    const curFx = s ? (s.e || 'none') : 'none';
    fxBox.querySelectorAll('button').forEach(b => {
      b.classList.toggle('act', (b.dataset.fx || 'none') === curFx);
    });
  };

  // 2. Визуализация FX на иконках в Layout View в реальном времени (20 FPS)
  setInterval(() => {
    if(typeof layoutCanvas === 'undefined' || dragging) return;
    const nodes = [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox');
    const tN = Date.now() * ((typeof sp !== 'undefined' ? sp : 50) / 4000);

    fx.forEach((f, idx) => {
      const nd = nodes[idx];
      if(!nd) return;
      const bar = nd.firstElementChild;
      if(!bar) return;

      if(bo || f.d <= 0 || !f.e || f.e === 'none'){
        nd.style.opacity = '1';
        return;
      }

      let mult = 1;
      if(f.e === 'fire') mult = 0.5 + Math.random() * 0.5;
      else if(f.e === 'pap') mult = Math.random() > 0.88 ? 1 : 0.08;
      else if(f.e === 'pls') mult = 0.35 + 0.65 * Math.sin(tN * 4);
      else if(f.e === 'tv') mult = Math.random() > 0.65 ? (0.25 + Math.random() * 0.75) : 0.85;
      else if(f.e === 'cop'){
        const bluePhase = Math.sin(tN * 14) > 0;
        bar.style.background = bluePhase ? '#007aff' : '#ff3b30';
        nd.style.boxShadow = `0 0 18px ${bluePhase ? '#007aff' : '#ff3b30'}`;
        return;
      }
      nd.style.opacity = String(Math.max(0.15, mult));
    });
  }, 50);
})();
(function(){
  const dock = document.querySelector('.cue-dock');
  const cueList = document.getElementById('cueList');
  if(!dock || !cueList || document.getElementById('cueShelf')) return;

  // Создаем отдельную просторную панель под Cues над панелью MA2
  const shelf = document.createElement('div');
  shelf.id = 'cueShelf';
  shelf.style.cssText = 'display:flex;align-items:center;gap:8px;background:linear-gradient(180deg,#25252c,#18181d);border:1px solid #353540;border-radius:12px;padding:7px 12px;min-height:54px;overflow:hidden';

  const ctrlBox = document.createElement('div');
  ctrlBox.style.cssText = 'display:flex;gap:6px;flex-shrink:0;align-items:center';
  ctrlBox.innerHTML = '<span style="font-size:11px;font-weight:800;color:#8e8e93;letter-spacing:1px;margin-right:2px">CUES</span>';

  const btnRec = document.getElementById('btnRecCue');
  const btnGo = document.getElementById('btnGoCue');
  const btnAuto = document.getElementById('btnAutoCue');
  const btnClr = document.getElementById('btnClearCues');

  const btnUpd = document.createElement('button');
  btnUpd.id = 'btnUpdCue';
  btnUpd.className = 'b';
  btnUpd.textContent = '↻ UPD';
  btnUpd.style.cssText = 'padding:8px 10px;font-size:12px;font-weight:800;background:#007aff!important;color:#fff!important';

  if(btnRec) ctrlBox.appendChild(btnRec);
  ctrlBox.appendChild(btnUpd);
  if(btnGo) ctrlBox.appendChild(btnGo);
  if(btnAuto) ctrlBox.appendChild(btnAuto);

  cueList.style.cssText = 'display:flex;gap:8px;overflow-x:auto;flex:1;align-items:center;padding:2px 4px';

  shelf.appendChild(ctrlBox);
  shelf.appendChild(cueList);
  if(btnClr) shelf.appendChild(btnClr);

  dock.parentNode.insertBefore(shelf, dock);

  // Центрируем оставшийся блок MA2 в нижней полосе
  dock.style.justifyContent = 'center';

  // Обновление активного шага (Update Cue)
  btnUpd.onclick = () => {
    if(curCue < 0 || !cues[curCue]){
      btnRec.click();
      return;
    }
    cues[curCue].fade = fd;
    cues[curCue].st = fx.map(f => ({ id: f.id, d: f.d, c: f.c, t: f.t, mode: f.mode, h: f.h, sat: f.sat, e: f.e }));
    saveCues(); rndCues();
    btnUpd.textContent = '✓ OK';
    setTimeout(() => btnUpd.textContent = '↻ UPD', 800);
  };

  // Расширенная отрисовка карточек Cues с именами и переименованием
  window.rndCues = function(){
    cueList.innerHTML = cues.length ? '' : '<span style="font-size:12px;color:#8e8e93">Настрой сцену → нажми <b>● REC</b> (двойной клик по шагу — переименовать)</span>';
    cues.forEach((c, i) => {
      const title = c.name || ('STEP ' + (i + 1));
      const b = document.createElement('div');
      b.className = 'b' + (i === curCue ? ' act' : '');
      b.style.cssText = 'padding:7px 26px 7px 11px;font-size:12px;flex-shrink:0;min-width:115px;border-radius:10px';
      b.innerHTML = `<div style="font-weight:800;white-space:nowrap">${title}</div><small style="opacity:.8">Fade ${c.fade}s</small><span data-cd="${i}" style="position:absolute;right:7px;top:6px;color:#ff453a;font-weight:900;font-size:13px">×</span>`;

      b.onclick = e => {
        if(e.target.dataset.cd !== undefined){
          cues.splice(+e.target.dataset.cd, 1);
          if(curCue >= cues.length) curCue = cues.length - 1;
          saveCues(); rndCues(); return;
        }
        runCue(i);
      };

      b.ondblclick = e => {
        e.stopPropagation();
        const nm = prompt('Название сцены / шага:', title);
        if(nm && nm.trim()){
          c.name = nm.trim();
          saveCues(); rndCues();
        }
      };

      cueList.appendChild(b);
    });
  };

  rndCues();
})();

(function(){
  const t = setInterval(() => {
    const wing = document.getElementById('maWing');
    const dock = document.querySelector('.cue-dock');
    const rightP = document.querySelectorAll('.g-grid > .p')[2];
    if(!wing || !dock || !rightP) return;
    clearInterval(t);
    if(document.getElementById('execBank')) return;

    wing.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#141418;padding:8px;border-radius:10px;border:1px solid #32323a;margin-top:auto';
    const pad = document.getElementById('maPad');
    if(pad) pad.style.gridTemplateColumns = 'repeat(5,1fr)';
    const pls = wing.querySelector('button[data-k="PLEASE"]');
    if(pls) pls.style.padding = '8px';
    rightP.appendChild(wing);

    dock.innerHTML = '<span style="font-size:10px;font-weight:800;color:#8e8e93;letter-spacing:1px;flex-shrink:0">EXEC CUES</span><div id="execBank" style="display:grid;grid-template-columns:repeat(12,1fr);gap:5px;flex:1"></div>';
    dock.style.cssText = 'background:linear-gradient(180deg,#222228,#16161a);border-radius:12px;padding:6px 10px;border:1px solid #32323a;display:flex;align-items:center;gap:8px;min-height:46px';

    const bank = document.getElementById('execBank');
    window.execSlots = JSON.parse(localStorage.getItem('gd_exec_slots') || '[]');
    let act = -1;
    const saveS = () => localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));

    function drawBank(){
      bank.innerHTML = '';
      for(let i = 0; i < 12; i++){
        const s = window.execSlots[i], b = document.createElement('button');
        b.className = 'b' + (act === i ? ' act' : '');
        b.style.cssText = 'padding:4px;font-size:11px;text-align:center;position:relative;min-height:34px;display:flex;flex-direction:column;align-items:center;justify-content:center';
        if(s){
          b.style.borderColor = act === i ? '#409cff' : 'rgba(52,199,89,0.5)';
          b.innerHTML = `<b style="max-width:92%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.name}</b><small style="font-size:9px;opacity:.75">${s.fade}s</small><span data-x="${i}" style="position:absolute;right:3px;top:0;color:#ff453a;font-weight:900">×</span>`;
          b.onclick = e => {
            if(e.target.dataset.x !== undefined){ window.execSlots[i]=null; if(act===i)act=-1; saveS(); drawBank(); return; }
            act = i; fd = s.fade; fad.value = Math.round(fd*10); fv.textContent = fd.toFixed(1)+'s';
            s.st.forEach(x => { const f = fx.find(item => item.id === x.id); if(f) Object.assign(f, x); });
            save(); ui(); rnd(); rndLayout(); drawBank();
          };
          b.ondblclick = e => { e.stopPropagation(); const n = prompt('Имя кнопки:', s.name); if(n && n.trim()){ s.name=n.trim(); saveS(); drawBank(); } };
        } else {
          b.style.cssText += ';opacity:.55;border-style:dashed';
          b.innerHTML = `<span style="color:#8e8e93">+ CUE ${i+1}</span>`;
          b.onclick = () => {
            window.execSlots[i] = { name: 'CUE '+(i+1), fade: fd, st: fx.map(f=>({id:f.id,d:f.d,c:f.c,t:f.t,mode:f.mode,h:f.h,sat:f.sat,e:f.e})) };
            act = i; saveS(); drawBank();
          };
        }
        bank.appendChild(b);
      }
    }
    drawBank();
  }, 250);
})();
(function(){
  const t = setInterval(() => {
    const autoBtn = document.getElementById('btnAutoCue');
    if(!autoBtn) return;
    clearInterval(t);
    if(document.getElementById('cueStepBox')) return;

    window.cueHoldTime = +(localStorage.getItem('gd_cue_hold') || 1.2);

    const box = document.createElement('div');
    box.id = 'cueStepBox';
    box.style.cssText = 'display:flex;align-items:center;gap:6px;background:#141418;padding:4px 9px;border-radius:9px;border:1px solid #32323a;flex-shrink:0';
    box.innerHTML = `
      <span style="font-size:11px;color:#8e8e93;font-weight:700">Шаг:</span>
      <input type="range" id="cueHoldInp" min="0" max="10" step="0.1" value="${window.cueHoldTime}" style="width:75px;height:18px;padding:0">
      <span id="cueHoldVal" style="font-size:11px;font-weight:800;color:#ff9500;min-width:32px">${window.cueHoldTime.toFixed(1)}s</span>
    `;
    autoBtn.insertAdjacentElement('afterend', box);

    const inp = document.getElementById('cueHoldInp');
    const val = document.getElementById('cueHoldVal');
    inp.oninput = (e) => {
      window.cueHoldTime = +e.target.value;
      val.textContent = window.cueHoldTime.toFixed(1) + 's';
      localStorage.setItem('gd_cue_hold', window.cueHoldTime);
    };

    // Переопределяем цикл AUTO с учетом живого регулятора скорости шагов
    let loopActive = false;
    let loopTimer = null;

    autoBtn.onclick = () => {
      loopActive = !loopActive;
      autoBtn.classList.toggle('act', loopActive);
      clearTimeout(loopTimer);

      if(loopActive && cues.length){
        const stepLoop = () => {
          if(!loopActive || !cues.length) return;
          const nextIdx = (curCue + 1) % cues.length;
          runCue(nextIdx);
          const delayMs = Math.max(80, (cues[nextIdx].fade * 1000) + (window.cueHoldTime * 1000));
          loopTimer = setTimeout(stepLoop, delayMs);
        };
        stepLoop();
      }
    };
  }, 250);
})();
(function(){
  const t = setInterval(() => {
    const inp = document.getElementById('cueHoldInp');
    const val = document.getElementById('cueHoldVal');
    const autoBtn = document.getElementById('btnAutoCue');
    const recBtn = document.getElementById('btnRecCue');
    const updBtn = document.getElementById('btnUpdCue');
    if(!inp || !autoBtn || !recBtn) return;
    clearInterval(t);

    // 1. При изменении ползунка "Шаг:" сохраняем значение в текущий активный Cue
    inp.oninput = (e) => {
      const v = +e.target.value;
      window.cueHoldTime = v;
      val.textContent = v.toFixed(1) + 's';
      localStorage.setItem('gd_cue_hold', v);
      if(curCue >= 0 && cues[curCue]){
        cues[curCue].hold = v;
        saveCues();
        rndCues();
      }
    };

    // 2. При запуске шага подтягиваем его индивидуальный Hold на ползунок
    const baseRunCue = window.runCue;
    window.runCue = function(i){
      baseRunCue(i);
      if(cues[i]){
        const h = typeof cues[i].hold === 'number' ? cues[i].hold : (window.cueHoldTime || 1.2);
        cues[i].hold = h;
        window.cueHoldTime = h;
        inp.value = h;
        val.textContent = h.toFixed(1) + 's';
      }
    };

    // 3. Сохраняем текущий Hold при записи нового шага и при Update
    const baseRec = recBtn.onclick;
    recBtn.onclick = () => {
      if(baseRec) baseRec();
      if(cues.length){
        cues[cues.length - 1].hold = +inp.value;
        saveCues(); rndCues();
      }
    };

    if(updBtn){
      const baseUpd = updBtn.onclick;
      updBtn.onclick = () => {
        if(baseUpd) baseUpd();
        if(curCue >= 0 && cues[curCue]){
          cues[curCue].hold = +inp.value;
          saveCues(); rndCues();
        }
      };
    }

    // 4. Отображаем индивидуальные Fade и Шаг на каждой карточке Cue
    window.rndCues = function(){
      const cueList = document.getElementById('cueList');
      cueList.innerHTML = cues.length ? '' : '<span style="font-size:12px;color:#8e8e93">Настрой сцену → нажми <b>● REC</b> (2× клик — имя)</span>';
      cues.forEach((c, i) => {
        const title = c.name || ('STEP ' + (i + 1));
        const holdVal = typeof c.hold === 'number' ? c.hold : (window.cueHoldTime || 1.2);
        const b = document.createElement('div');
        b.className = 'b' + (i === curCue ? ' act' : '');
        b.style.cssText = 'padding:6px 24px 6px 10px;font-size:12px;flex-shrink:0;min-width:130px;border-radius:10px';
        b.innerHTML = `<div style="font-weight:800;white-space:nowrap">${title}</div><small data-tm="${i}" style="opacity:.85;text-decoration:underline dotted">Fade ${c.fade}s • Шаг ${holdVal.toFixed(1)}s</small><span data-cd="${i}" style="position:absolute;right:7px;top:6px;color:#ff453a;font-weight:900;font-size:13px">×</span>`;

        b.onclick = e => {
          if(e.target.dataset.cd !== undefined){
            cues.splice(+e.target.dataset.cd, 1);
            if(curCue >= cues.length) curCue = cues.length - 1;
            saveCues(); rndCues(); return;
          }
          if(e.target.dataset.tm !== undefined){
            runCue(i);
            const nf = prompt(`Fade (сек) для "${title}":`, c.fade);
            if(nf !== null && !isNaN(+nf)) c.fade = Math.max(0, +nf);
            const nh = prompt(`Пауза / Шаг (сек) для "${title}":`, holdVal);
            if(nh !== null && !isNaN(+nh)) c.hold = Math.max(0, +nh);
            saveCues(); runCue(i); return;
          }
          runCue(i);
        };

        b.ondblclick = e => {
          e.stopPropagation();
          const nm = prompt('Название сцены / шага:', title);
          if(nm && nm.trim()){ c.name = nm.trim(); saveCues(); rndCues(); }
        };

        cueList.appendChild(b);
      });

      const addBtn = document.createElement('button');
      addBtn.className = 'b';
      addBtn.textContent = '+ STORE';
      addBtn.style.cssText = 'padding:10px 14px;font-size:12px;font-weight:800;border:1.5px dashed #34c759;color:#34c759;background:rgba(52,199,89,0.1);flex-shrink:0';
      addBtn.onclick = () => recBtn.click();
      cueList.appendChild(addBtn);
    };

    // 5. Цикл AUTO использует индивидуальный Fade и индивидуальный Шаг каждого шага
    let loopOn = false, loopTmr = null;
    autoBtn.onclick = () => {
      loopOn = !loopOn;
      autoBtn.classList.toggle('act', loopOn);
      clearTimeout(loopTmr);
      if(loopOn && cues.length){
        const nextStep = () => {
          if(!loopOn || !cues.length) return;
          const nxt = (curCue + 1) % cues.length;
          runCue(nxt);
          const hSec = typeof cues[nxt].hold === 'number' ? cues[nxt].hold : (window.cueHoldTime || 1.2);
          const waitMs = Math.max(80, (cues[nxt].fade * 1000) + (hSec * 1000));
          loopTmr = setTimeout(nextStep, waitMs);
        };
        nextStep();
      }
    };

    rndCues();
  }, 300);
})();
(function(){
  const t = setInterval(() => {
    const inp = document.getElementById('cueHoldInp');
    const valSpan = document.getElementById('cueHoldVal');
    if(!inp || !valSpan) return;
    clearInterval(t);

    // 1. Заменяем текст Шаг на прямое числовое поле ввода (сек)
    const numBox = document.createElement('input');
    numBox.id = 'cueHoldNum';
    numBox.type = 'number';
    numBox.min = '0';
    numBox.max = '999';
    numBox.step = '0.1';
    numBox.value = (+inp.value).toFixed(1);
    numBox.style.cssText = 'width:48px;background:#0b0b0e;color:#ff9500;border:1px solid #3a3a45;border-radius:6px;padding:2px 4px;font-size:11px;font-weight:800;text-align:center';

    const secLbl = document.createElement('span');
    secLbl.textContent = 's';
    secLbl.style.cssText = 'font-size:11px;color:#8e8e93;font-weight:700';

    valSpan.replaceWith(numBox, secLbl);

    const applyHold = (rawVal) => {
      const v = Math.max(0, Math.min(999, parseFloat(String(rawVal).replace(',', '.')) || 0));
      window.cueHoldTime = v;
      inp.value = Math.min(10, v);
      numBox.value = v;
      localStorage.setItem('gd_cue_hold', v);
      if(curCue >= 0 && cues[curCue]){
        cues[curCue].hold = v;
        saveCues();
        rndCues();
      }
    };

    inp.oninput = e => applyHold(e.target.value);
    numBox.onchange = e => applyHold(e.target.value);
    numBox.onkeydown = e => { e.stopPropagation(); if(e.key === 'Enter'){ applyHold(numBox.value); numBox.blur(); } };

    // Синхронизируем поле ввода при переключении на другой шаг Cue
    const prevRun = window.runCue;
    window.runCue = function(i){
      prevRun(i);
      if(cues[i]){
        const h = typeof cues[i].hold === 'number' ? cues[i].hold : (window.cueHoldTime || 1.2);
        numBox.value = h;
        inp.value = Math.min(10, h);
      }
    };

    // 2. Ввод точных значений по клику на "Скорость FX" и "Fade"
    const svEl = document.getElementById('sv');
    const fvEl = document.getElementById('fv');
    if(svEl){
      svEl.style.cssText += ';cursor:pointer;text-decoration:underline dotted;color:#ff9500';
      svEl.onclick = () => {
        const res = prompt('Скорость FX (1 - 100%):', sp);
        if(res !== null && !isNaN(+res)){
          sp = Math.min(100, Math.max(1, +res));
          spd.value = sp; svEl.textContent = sp + '%';
        }
      };
    }
    if(fvEl){
      fvEl.style.cssText += ';cursor:pointer;text-decoration:underline dotted;color:#ff9500';
      fvEl.onclick = () => {
        const res = prompt('Время Fade в секундах (например 0.1 или 12):', fd);
        if(res !== null){
          const v = parseFloat(String(res).replace(',', '.'));
          if(!isNaN(v) && v >= 0){
            fd = v;
            fad.value = Math.min(30, Math.round(fd * 10));
            fvEl.textContent = fd.toFixed(1) + 's';
            if(curCue >= 0 && cues[curCue]){ cues[curCue].fade = fd; saveCues(); rndCues(); }
          }
        }
      };
    }
  }, 350);
})();
(function(){
  const t = setInterval(() => {
    const bank = document.getElementById('execBank');
    if(!bank) return;
    clearInterval(t);

    window.execSlots = JSON.parse(localStorage.getItem('gd_exec_slots') || '[]');
    let actSlot = -1;
    const saveSlots = () => localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));

    window.renderExecBank = function(){
      bank.innerHTML = '';
      for(let i = 0; i < 12; i++){
        const s = window.execSlots[i];
        const b = document.createElement('button');
        b.className = 'b' + (actSlot === i ? ' act' : '');
        b.style.cssText = 'padding:4px;font-size:11px;text-align:center;position:relative;min-height:34px;display:flex;flex-direction:column;align-items:center;justify-content:center';

        if(s){
          const isSeq = Array.isArray(s.seq) && s.seq.length > 0;
          b.style.borderColor = actSlot === i ? '#409cff' : (isSeq ? '#ff9500' : 'rgba(52,199,89,0.5)');
          const sub = isSeq ? `${s.seq.length} шагов • AUTO` : `Fade ${s.fade}s`;
          b.innerHTML = `<b style="max-width:92%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${s.name}</b><small style="font-size:9px;opacity:.8">${sub}</small><span data-x="${i}" style="position:absolute;right:3px;top:0;color:#ff453a;font-weight:900">×</span>`;

          b.onclick = e => {
            if(e.target.dataset.x !== undefined){
              window.execSlots[i] = null;
              if(actSlot === i) actSlot = -1;
              saveSlots(); renderExecBank(); return;
            }
            const autoBtn = document.getElementById('btnAutoCue');
            if(isSeq){
              // Если уже играет этот же экзекьютор — выключаем AUTO
              if(actSlot === i && autoBtn && autoBtn.classList.contains('act')){
                autoBtn.click();
                actSlot = -1;
                renderExecBank();
                return;
              }
              actSlot = i;
              cues.length = 0;
              JSON.parse(JSON.stringify(s.seq)).forEach(step => cues.push(step));
              curCue = -1;
              saveCues(); rndCues();
              if(autoBtn && !autoBtn.classList.contains('act')) autoBtn.click();
            } else {
              actSlot = i;
              if(autoBtn && autoBtn.classList.contains('act')) autoBtn.click();
              fd = s.fade; fad.value = Math.round(fd * 10); fv.textContent = fd.toFixed(1) + 's';
              s.st.forEach(x => { const f = fx.find(item => item.id === x.id); if(f) Object.assign(f, x); });
              save(); ui(); rnd(); rndLayout();
            }
            renderExecBank();
          };

          b.ondblclick = e => {
            e.stopPropagation();
            const n = prompt('Название экзекьютора:', s.name);
            if(n && n.trim()){ s.name = n.trim(); saveSlots(); renderExecBank(); }
          };
        } else {
          b.style.cssText += ';opacity:.55;border-style:dashed';
          const hasSteps = cues.length > 0;
          b.innerHTML = `<span style="color:#8e8e93">${hasSteps ? '+ SEQ ' + (i+1) : '+ CUE ' + (i+1)}</span>`;
          b.onclick = () => {
            if(cues.length > 0){
              window.execSlots[i] = {
                name: 'SEQ ' + (i + 1),
                seq: JSON.parse(JSON.stringify(cues))
              };
            } else {
              window.execSlots[i] = {
                name: 'CUE ' + (i + 1),
                fade: fd,
                st: fx.map(f => ({ id: f.id, d: f.d, c: f.c, t: f.t, mode: f.mode, h: f.h, sat: f.sat, e: f.e }))
              };
            }
            actSlot = i;
            saveSlots(); renderExecBank();
          };
        }
        bank.appendChild(b);
      }
    };

    // Обновляем подписи пустых кнопок при добавлении/очистке шагов
    const prevRndCues = window.rndCues;
    window.rndCues = function(){
      prevRndCues();
      renderExecBank();
    };

    renderExecBank();
  }, 400);
})();
(function(){
  const clearBtn = document.getElementById('maClearBtn');
  if(!clearBtn || document.getElementById('maDelBtn')) return;

  window.maDeleteMode = false;

  // 1. Добавляем кнопку DEL (Ctrl+D) рядом с CLEAR (MA2)
  const row = document.createElement('div');
  row.style.cssText = 'display:flex;gap:6px';
  clearBtn.style.flex = '1.5';
  clearBtn.parentNode.insertBefore(row, clearBtn);
  row.appendChild(clearBtn);

  const delBtn = document.createElement('button');
  delBtn.id = 'maDelBtn';
  delBtn.className = 'b';
  delBtn.textContent = '🗑 DEL (Ctrl+D)';
  delBtn.style.cssText = 'flex:1;text-align:center;font-weight:800;font-size:12px';
  row.appendChild(delBtn);

  // 2. Прячем мелкие случайные крестики, чтобы удаление шло только через режим DELETE
  const st = document.createElement('style');
  st.textContent = `
    .del, #cueList span[data-cd], #execBank span[data-x], #grpList span[data-d] { display: none !important; }
    body.ma-del-active #execBank .b,
    body.ma-del-active #cueList .b,
    body.ma-del-active #grpList .b,
    body.ma-del-active #fl .b {
      outline: 1.5px dashed #ff3b30 !important;
      cursor: crosshair !important;
    }
  `;
  document.head.appendChild(st);

  window.setDeleteMode = function(val){
    window.maDeleteMode = val;
    document.body.classList.toggle('ma-del-active', val);
    delBtn.style.backgroundColor = val ? '#ff3b30' : '';
    delBtn.style.color = val ? '#fff' : '';
    delBtn.textContent = val ? '🗑 ВЫБЕРИ ЧТО УДАЛИТЬ...' : '🗑 DEL (Ctrl+D)';
  };

  delBtn.onclick = () => setDeleteMode(!window.maDeleteMode);

  window.addEventListener('keydown', e => {
    if((e.ctrlKey || e.metaKey) && e.code === 'KeyD'){
      e.preventDefault();
      setDeleteMode(!window.maDeleteMode);
    } else if(e.key === 'Escape' && window.maDeleteMode){
      setDeleteMode(false);
    }
  });

  // 3. Перехват клика в фазе capture (раньше любых других обработчиков) в режиме DELETE
  document.addEventListener('click', e => {
    if(!window.maDeleteMode) return;
    if(e.target === delBtn) return;

    // Проверка: клик по слоту EXEC CUES внизу
    const execBank = document.getElementById('execBank');
    if(execBank && execBank.contains(e.target)){
      const btn = e.target.closest('button');
      if(btn){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = [...execBank.children].indexOf(btn);
        if(idx >= 0 && window.execSlots[idx]){
          window.execSlots[idx] = null;
          localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));
          if(window.renderExecBank) window.renderExecBank();
        }
        setDeleteMode(false);
        return;
      }
    }

    // Проверка: клик по шагу в ленте CUES
    const cueList = document.getElementById('cueList');
    if(cueList && cueList.contains(e.target)){
      const card = e.target.closest('.b');
      if(card && card.textContent !== '+ STORE'){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = [...cueList.children].indexOf(card);
        if(idx >= 0 && cues[idx]){
          cues.splice(idx, 1);
          if(curCue >= cues.length) curCue = cues.length - 1;
          saveCues(); rndCues();
        }
        setDeleteMode(false);
        return;
      }
    }

    // Проверка: клик по группе
    const grpList = document.getElementById('grpList');
    if(grpList && grpList.contains(e.target)){
      const gBtn = e.target.closest('button');
      if(gBtn){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = [...grpList.children].indexOf(gBtn);
        if(idx >= 0 && groups[idx]){
          groups.splice(idx, 1);
          saveGrp(); rndGrp();
        }
        setDeleteMode(false);
        return;
      }
    }

    // Проверка: клик по прибору в списке
    const flEl = document.getElementById('fl');
    if(flEl && flEl.contains(e.target)){
      const fCard = e.target.closest('.b');
      if(fCard){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = [...flEl.children].indexOf(fCard);
        if(idx >= 0 && fx[idx]){
          fx.splice(idx, 1);
          save(); ui(); rnd(); rndLayout();
        }
        setDeleteMode(false);
        return;
      }
    }
  }, true);
})();
(function(){
  const t = setInterval(() => {
    const autoBtn = document.getElementById('btnAutoCue');
    if(!autoBtn || document.getElementById('btnStopCue')) return;
    clearInterval(t);

    const stopBtn = document.createElement('button');
    stopBtn.id = 'btnStopCue';
    stopBtn.className = 'b';
    stopBtn.textContent = '⏹ OFF';
    stopBtn.style.cssText = 'padding:8px 11px;font-size:12px;font-weight:800;background:#ff3b30!important;color:#fff!important';
    autoBtn.insertAdjacentElement('afterend', stopBtn);

    window.stopAllCues = function(){
      // 1. Выключаем AUTO, если запущен
      if(autoBtn.classList.contains('act')) autoBtn.click();
      // 2. Сбрасываем активный шаг и активную кнопку экзекьютора
      curCue = -1;
      if(typeof rndCues === 'function') rndCues();
      const bank = document.getElementById('execBank');
      if(bank) bank.querySelectorAll('button').forEach(b => b.classList.remove('act'));
      // 3. Останавливаем эффекты FX на приборах
      fx.forEach(f => f.e = 'none');
      save(); ui(); rnd(); rndLayout();
    };

    stopBtn.onclick = window.stopAllCues;
  }, 300);
})();
(function(){
  const t = setInterval(() => {
    const dock = document.querySelector('.cue-dock');
    const bank = document.getElementById('execBank');
    const oldStop = document.getElementById('btnStopCue');
    if(!dock || !bank) return;
    clearInterval(t);

    if(oldStop) oldStop.remove();
    if(document.getElementById('execOnOffBtn')) return;

    window.execRunning = false;
    window.lastExecIdx = 0;

    const btn = document.createElement('button');
    btn.id = 'execOnOffBtn';
    btn.className = 'b';
    btn.textContent = 'OFF';
    btn.style.cssText = 'padding:8px 14px;font-size:12px;font-weight:800;background:#ff3b30!important;color:#fff!important;flex-shrink:0;min-width:64px;text-align:center';
    dock.insertBefore(btn, bank);

    window.updExecToggle = function(isOn){
      window.execRunning = isOn;
      btn.textContent = isOn ? 'ON' : 'OFF';
      btn.style.backgroundColor = isOn ? '#34c759' : '#ff3b30';
      btn.style.color = isOn ? '#000' : '#fff';
    };

    // Отслеживаем запуск любой кнопки в EXEC CUES
    bank.addEventListener('click', (e) => {
      const b = e.target.closest('button');
      if(!b || window.maDeleteMode) return;
      const idx = [...bank.children].indexOf(b);
      if(idx >= 0 && window.execSlots && window.execSlots[idx]){
        window.lastExecIdx = idx;
        setTimeout(() => {
          const isAct = b.classList.contains('act');
          window.updExecToggle(isAct);
        }, 30);
      }
    });

    btn.onclick = () => {
      if(window.execRunning){
        // Выключаем активный Cue / экзекьютор
        if(window.stopAllCues) window.stopAllCues();
        window.updExecToggle(false);
      } else {
        // Включаем последний или первый записанный Cue в нижнем ряду
        const slots = window.execSlots || [];
        const targetIdx = slots[window.lastExecIdx] ? window.lastExecIdx : slots.findIndex(Boolean);
        if(targetIdx >= 0 && bank.children[targetIdx]){
          bank.children[targetIdx].click();
          window.updExecToggle(true);
        } else if(cues.length > 0){
          const autoBtn = document.getElementById('btnAutoCue');
          if(autoBtn && !autoBtn.classList.contains('act')) autoBtn.click();
          window.updExecToggle(true);
        }
      }
    };
  }, 300);
})();
(function(){
  const t = setInterval(() => {
    const fl = document.getElementById('fl');
    const grpList = document.getElementById('grpList');
    const newGrpBtn = document.getElementById('btnNewGrp');
    if(!fl || !grpList || !newGrpBtn) return;
    clearInterval(t);
    if(document.getElementById('leftTabsBar')) return;

    const grpSection = newGrpBtn.parentElement.parentElement;
    const leftPanel = fl.parentElement;

    // 1. Создаем панель вкладок в стиле Blackout
    const tabBar = document.createElement('div');
    tabBar.id = 'leftTabsBar';
    tabBar.style.cssText = 'display:flex;flex-direction:column;gap:4px;background:#141418;padding:5px;border-radius:11px;border:1px solid #32323a';
    tabBar.innerHTML = `
      <button class="b act" id="tabFixBtn" style="padding:8px 12px;font-size:13px;font-weight:800;display:flex;justify-content:space-between;align-items:center">
        <span>💡 Приборы (Fixtures)</span>
        <span id="cntFixBadge" style="font-size:11px;opacity:.85">0</span>
      </button>
      <button class="b" id="tabGrpBtn" style="padding:8px 12px;font-size:13px;font-weight:800;display:flex;justify-content:space-between;align-items:center">
        <span>📁 Группы (Groups)</span>
        <span id="cntGrpBadge" style="font-size:11px;opacity:.85">0</span>
      </button>
    `;

    leftPanel.insertBefore(tabBar, grpSection);

    // Оборачиваем приборы и группы в отдельные контейнеры-вкладки
    const fixTabBody = document.createElement('div');
    fixTabBody.id = 'fixTabBody';
    fixTabBody.style.cssText = 'display:flex;flex-direction:column;gap:8px;flex:1;overflow-y:auto;min-height:0';
    leftPanel.insertBefore(fixTabBody, fl);
    fixTabBody.appendChild(fl);

    grpSection.id = 'grpTabBody';
    grpSection.style.cssText = 'display:none;flex-direction:column;gap:8px;flex:1;overflow-y:auto;min-height:0;border-bottom:none;padding-bottom:0';
    grpList.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px';

    let activeLeftTab = 'fix';
    const tabFixBtn = document.getElementById('tabFixBtn');
    const tabGrpBtn = document.getElementById('tabGrpBtn');

    function switchLeftTab(tab){
      activeLeftTab = tab;
      const isFix = tab === 'fix';
      tabFixBtn.classList.toggle('act', isFix);
      tabGrpBtn.classList.toggle('act', !isFix);
      tabFixBtn.style.color = isFix ? '#5ac8fa' : '#fff';
      tabGrpBtn.style.color = !isFix ? '#5ac8fa' : '#fff';
      fixTabBody.style.display = isFix ? 'flex' : 'none';
      grpSection.style.display = !isFix ? 'flex' : 'none';
    }

    tabFixBtn.onclick = () => switchLeftTab('fix');
    tabGrpBtn.onclick = () => switchLeftTab('grp');
    switchLeftTab('fix');

    // Обновляем счетчики на вкладках при рендере
    const prevRnd = window.rnd;
    window.rnd = function(){
      prevRnd();
      const cf = document.getElementById('cntFixBadge');
      const cg = document.getElementById('cntGrpBadge');
      if(cf) cf.textContent = fx.length;
      if(cg) cg.textContent = groups.length;
    };
    window.rnd();
  }, 300);
})();
(function(){
  const clearBtn = document.getElementById('maClearBtn');
  if(!clearBtn || document.getElementById('maStoreBtn')) return;

  window.maStoreMode = false;

  const storeBtn = document.createElement('button');
  storeBtn.id = 'maStoreBtn';
  storeBtn.className = 'b';
  storeBtn.textContent = '💾 STORE';
  storeBtn.style.cssText = 'flex:1;text-align:center;font-weight:800;font-size:12px';
  clearBtn.parentNode.insertBefore(storeBtn, clearBtn);

  const st = document.createElement('style');
  st.textContent = `
    body.ma-store-active #execBank .b,
    body.ma-store-active #cueList,
    body.ma-store-active #tabGrpBtn {
      outline: 1.5px dashed #ff9500 !important;
      cursor: cell !important;
    }
  `;
  document.head.appendChild(st);

  window.setStoreMode = function(val){
    if(val && window.maDeleteMode && window.setDeleteMode) window.setDeleteMode(false);
    window.maStoreMode = val;
    document.body.classList.toggle('ma-store-active', val);
    storeBtn.style.backgroundColor = val ? '#ff9500' : '';
    storeBtn.style.color = val ? '#000' : '';
    storeBtn.textContent = val ? '💾 ВЫБЕРИ ЦЕЛЬ...' : '💾 STORE';
  };

  storeBtn.onclick = () => setStoreMode(!window.maStoreMode);

  window.addEventListener('keydown', e => {
    if(['INPUT','SELECT'].includes(document.activeElement.tagName)) return;
    if(e.code === 'KeyS' && !e.ctrlKey && !e.metaKey && !e.repeat){
      e.preventDefault();
      setStoreMode(!window.maStoreMode);
    } else if(e.key === 'Escape' && window.maStoreMode){
      setStoreMode(false);
    }
  });

  // Перехват целевого клика в режиме STORE
  document.addEventListener('click', e => {
    if(!window.maStoreMode || e.target === storeBtn) return;

    // 1. Запись в любой слот EXEC CUES внизу (с возможностью перезаписать занятый)
    const execBank = document.getElementById('execBank');
    if(execBank && execBank.contains(e.target)){
      const btn = e.target.closest('button');
      if(btn){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = [...execBank.children].indexOf(btn);
        if(idx >= 0){
          const oldName = window.execSlots[idx] ? window.execSlots[idx].name : null;
          if(cues.length > 0){
            window.execSlots[idx] = { name: oldName || ('SEQ ' + (idx + 1)), seq: JSON.parse(JSON.stringify(cues)) };
          } else {
            window.execSlots[idx] = { name: oldName || ('CUE ' + (idx + 1)), fade: fd, st: fx.map(f=>({id:f.id,d:f.d,c:f.c,t:f.t,mode:f.mode,h:f.h,sat:f.sat,e:f.e})) };
          }
          localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));
          if(window.renderExecBank) window.renderExecBank();
        }
        setStoreMode(false);
        return;
      }
    }

    // 2. Запись нового шага в ленту CUES
    const cueShelf = document.getElementById('cueShelf');
    if(cueShelf && cueShelf.contains(e.target)){
      e.stopImmediatePropagation(); e.preventDefault();
      const recBtn = document.getElementById('btnRecCue');
      if(recBtn) recBtn.click();
      setStoreMode(false);
      return;
    }

    // 3. Сохранение выделенных приборов в новую Группу
    const grpTab = document.getElementById('tabGrpBtn');
    if(grpTab && grpTab.contains(e.target)){
      e.stopImmediatePropagation(); e.preventDefault();
      grpTab.click();
      const newGrpBtn = document.getElementById('btnNewGrp');
      if(newGrpBtn) newGrpBtn.click();
      setStoreMode(false);
      return;
    }
  }, true);
})();



(function(){const b=document.querySelector('.topbar');if(b&&!document.getElementById('midiBadge')){const d=document.createElement('div');d.id='midiBadge';d.style.cssText='display:flex;align-items:center;gap:5px;background:#141418;padding:4px 9px;border-radius:10px;border:1px solid #32323a;cursor:pointer;font-size:11px;color:#8e8e93';d.innerHTML='<span>🎹 MIDI</span>';b.insertBefore(d,b.children[2]||b.lastElementChild);}})();
(function(){
  const grid = document.querySelector('.g-grid');
  const oldMs = document.getElementById('ms');
  const oldMv = document.getElementById('mv');
  if(!grid || !oldMs || document.getElementById('sidusGmCol')) return;

  // Прячем старый мелкий горизонтальный ползунок Master в левой панели
  if(oldMs.parentElement) oldMs.parentElement.style.display = 'none';

  // Расширяем сетку экрана: добавляем выделенную колонку GRAND MASTER (64px) как в Sidus Link Pro
  grid.style.gridTemplateColumns = '270px 1fr 68px 340px';

  const gmCol = document.createElement('div');
  gmCol.id = 'sidusGmCol';
  gmCol.style.cssText = 'background:linear-gradient(180deg,#222228,#141418);border-radius:12px;padding:8px 6px;border:1px solid #353540;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:6px;user-select:none';
  gmCol.innerHTML = `
    <div style="text-align:center;line-height:1.1">
      <div style="font-size:9px;font-weight:900;letter-spacing:0.8px;color:#8e8e93">GRAND</div>
      <div style="font-size:10px;font-weight:900;letter-spacing:0.5px;color:#ff9500">MASTER</div>
    </div>
    <div id="sidusGmVal" style="font-size:15px;font-weight:900;color:#fff;font-variant-numeric:tabular-nums;background:#0b0b0e;padding:3px 0;width:100%;text-align:center;border-radius:6px;border:1px solid #2c2c34">100%</div>
    <div id="sidusGmTrack" style="position:relative;width:36px;flex:1;background:#0b0b0e;border-radius:10px;border:1.5px solid #32323a;overflow:hidden;cursor:ns-resize;touch-action:none">
      <div id="sidusGmFill" style="position:absolute;left:0;right:0;bottom:0;height:100%;background:linear-gradient(180deg,#ff9f0a,#ff6b00);box-shadow:0 0 16px rgba(255,149,0,0.45);transition:height 0.04s linear"></div>
      <div id="sidusGmThumb" style="position:absolute;left:2px;right:2px;bottom:calc(100% - 14px);height:14px;background:#fff;border-radius:5px;box-shadow:0 2px 6px rgba(0,0,0,0.8);display:flex;align-items:center;justify-content:center">
        <div style="width:18px;height:2px;background:#1c1c21;border-radius:2px"></div>
      </div>
    </div>
    <button class="b" id="sidusGmFullBtn" style="width:100%;padding:5px 0;font-size:10px;font-weight:800;text-align:center;color:#ff9500">FULL</button>
  `;

  // Вставляем колонку между Layout View и правой панелью
  const panels = [...grid.children];
  grid.insertBefore(gmCol, panels[2]);

  const track = document.getElementById('sidusGmTrack');
  const fill = document.getElementById('sidusGmFill');
  const thumb = document.getElementById('sidusGmThumb');
  const valEl = document.getElementById('sidusGmVal');

  window.renderSidusGm = function(pct){
    const v = Math.max(0, Math.min(100, Math.round(pct)));
    fill.style.height = v + '%';
    thumb.style.bottom = `calc(${v}% - ${Math.round((v / 100) * 14)}px)`;
    valEl.textContent = v + '%';
    valEl.style.color = v === 0 ? '#ff3b30' : (v === 100 ? '#ff9500' : '#fff');
  };

  function setGmFromClientY(clientY){
    const rect = track.getBoundingClientRect();
    const ratio = 1 - ((clientY - rect.top) / rect.height);
    const pct = Math.max(0, Math.min(100, Math.round(ratio * 100)));
    m = pct;
    oldMs.value = pct;
    if(oldMv) oldMv.textContent = pct + '%';
    window.renderSidusGm(pct);
    if(window.pushSync) window.pushSync();
  }

  let gmDrag = false;
  track.addEventListener('pointerdown', e => {
    gmDrag = true;
    track.setPointerCapture(e.pointerId);
    setGmFromClientY(e.clientY);
  });
  track.addEventListener('pointermove', e => { if(gmDrag) setGmFromClientY(e.clientY); });
  track.addEventListener('pointerup', () => gmDrag = false);
  track.addEventListener('pointercancel', () => gmDrag = false);

  document.getElementById('sidusGmFullBtn').onclick = () => {
    m = 100; oldMs.value = 100;
    if(oldMv) oldMv.textContent = '100%';
    window.renderSidusGm(100);
    if(window.pushSync) window.pushSync();
  };

  // Синхронизируем визуальную шкалу с физическим 9-м фейдером Akai и входящим SYNC
  setInterval(() => {
    if(!gmDrag && typeof m === 'number') window.renderSidusGm(m);
  }, 80);

  window.renderSidusGm(typeof m === 'number' ? m : 100);
})();
(function(){
  const fxBox = document.getElementById('fxBox');
  if(!fxBox) return;

  // Перестраиваем кнопки FX в компактную сетку 3x2
  fxBox.style.cssText = 'display:grid;grid-template-columns:repeat(3,1fr);gap:4px';
  fxBox.querySelectorAll('button').forEach(b => {
    b.style.cssText = 'padding:6px 4px;font-size:11px;text-align:center;border-radius:8px;white-space:nowrap';
  });

  // Делаем ползунки Скорость и Fade более тонкими
  ['spd', 'fad'].forEach(id => {
    const sl = document.getElementById(id);
    if(sl){
      sl.style.height = '24px';
      if(sl.parentElement) sl.parentElement.style.gap = '2px';
    }
  });
})();

(function(){
  const t = setInterval(() => {
    const bar = document.querySelector('.topbar');
    const saveB = document.getElementById('btnExportShow');
    if(!bar || !saveB) return;
    clearInterval(t);
    if(document.getElementById('maBackupWrap')) return;

    if(saveB.parentElement) saveB.parentElement.style.display = 'none';

    const wrap = document.createElement('div');
    wrap.id = 'maBackupWrap';
    wrap.style.cssText = 'position:relative;display:inline-block';
    wrap.innerHTML = '<button class="b" id="btnMaBackup" style="padding:5px 11px;font-size:12px;font-weight:800;border-color:#ff9500;color:#ff9500">📁 Backup ▾</button><div id="maBackupDrop" style="display:none;position:absolute;top:115%;left:0;background:#1c1c22;border:1px solid #3a3a45;border-radius:10px;padding:6px;min-width:205px;z-index:200;box-shadow:0 8px 24px rgba(0,0,0,.85);flex-direction:column;gap:5px"><button class="b" id="dropSaveFull" style="padding:8px 10px;font-size:12px;font-weight:700">💾 Save Show (Всё шоу)</button><button class="b" id="dropLoadFull" style="padding:8px 10px;font-size:12px;font-weight:700">📂 Load Show (Загрузить)</button><button class="b" id="dropNewShow" style="padding:8px 10px;font-size:12px;color:#ff453a">🆕 New Show (Сброс)</button></div>';
    bar.insertBefore(wrap, bar.children[1]);

    const drop = document.getElementById('maBackupDrop');
    document.getElementById('btnMaBackup').onclick = e => { e.stopPropagation(); drop.style.display = drop.style.display === 'flex' ? 'none' : 'flex'; };
    document.addEventListener('click', () => { drop.style.display = 'none'; });

    document.getElementById('dropSaveFull').onclick = () => {
      const data = { fx, groups, cues, execSlots: window.execSlots || [], apcMap: window.apcMap || {notes:{},cc:{}}, apcIdleWhite: !!window.apcIdleWhite, netCfg: window.netCfg || {} };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = 'GafferDesk_Show_' + new Date().toISOString().slice(0, 10) + '.json';
      a.click();
    };

    const fInp = document.createElement('input');
    fInp.type = 'file'; fInp.accept = '.json'; fInp.style.display = 'none';
    document.body.appendChild(fInp);
    document.getElementById('dropLoadFull').onclick = () => fInp.click();
    fInp.onchange = e => {
      const file = e.target.files[0]; if(!file) return;
      const r = new FileReader();
      r.onload = () => {
        try {
          const d = JSON.parse(r.result);
          if(Array.isArray(d.fx)){ fx.length = 0; d.fx.forEach(x => fx.push(x)); }
          if(Array.isArray(d.groups)){ groups.length = 0; d.groups.forEach(g => groups.push(g)); saveGrp(); }
          if(Array.isArray(d.cues)){ cues.length = 0; d.cues.forEach(c => cues.push(c)); saveCues(); }
          if(Array.isArray(d.execSlots)){ window.execSlots = d.execSlots; localStorage.setItem('gd_exec_slots', JSON.stringify(d.execSlots)); if(window.renderExecBank) window.renderExecBank(); }
          if(d.apcMap){ window.apcMap = d.apcMap; if(window.saveApcMap) window.saveApcMap(); if(window.syncApcClean) window.syncApcClean(true); }
          save(); ui(); rnd(); rndLayout(); rndCues();
        } catch(err){ alert('Ошибка файла шоу'); }
      };
      r.readAsText(file); fInp.value = '';
    };

    document.getElementById('dropNewShow').onclick = () => {
      if(!confirm('Очистить шоу и начать с чистого листа?')) return;
      if(window.offEverythingMA) window.offEverythingMA();
      cues.length = 0; saveCues(); rndCues();
      window.execSlots = []; localStorage.setItem('gd_exec_slots', '[]');
      if(window.renderExecBank) window.renderExecBank();
    };
  }, 300);
})();
