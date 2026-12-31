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
    return; if(typeof layoutCanvas === 'undefined' || dragging) return;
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

// === КОМПАКТНАЯ КЛАВИАТУРА MA2 (DEL / CLEAR / STORE / BLACKOUT) + СЖАТИЕ EXEC В 2 РАЗА ===
(function(){
  const t = setInterval(() => {
    const wing = document.getElementById('maWing');
    const pad = document.getElementById('maPad');
    const dock = document.querySelector('.cue-dock');
    const bank = document.getElementById('execBank');
    const clearBtn = document.getElementById('maClearBtn');
    const delBtn = document.getElementById('maDelBtn');
    const storeBtn = document.getElementById('maStoreBtn');
    const topBo = document.getElementById('bo');

    if(!wing || !pad || !dock || !bank || !clearBtn || !delBtn || !storeBtn) return;
    clearInterval(t);
    if(document.getElementById('maSysRow')) return;

    const oldRow = clearBtn.parentElement;
    if(oldRow && oldRow !== wing) oldRow.style.display = 'none';
    if(topBo) topBo.style.display = 'none';

    const maBoBtn = document.createElement('button');
    maBoBtn.id = 'maBoBtn';
    maBoBtn.className = 'b';
    maBoBtn.textContent = 'B.O.';
    maBoBtn.title = 'Blackout (B)';

    const compactStyle = 'padding:4px 4px;font-size:10px;font-weight:800;text-align:center;border-radius:6px;line-height:1.1;min-height:22px';
    storeBtn.textContent = 'STORE';
    clearBtn.textContent = 'CLEAR';
    delBtn.textContent = 'DEL';

    [storeBtn, clearBtn, delBtn, maBoBtn].forEach(b => { b.style.cssText = compactStyle; });
    storeBtn.style.color = '#ff9500';
    delBtn.style.color = '#ff453a';
    maBoBtn.style.color = '#ff3b30';

    const sysRow = document.createElement('div');
    sysRow.id = 'maSysRow';
    sysRow.style.cssText = 'display:grid;grid-template-columns:repeat(4,1fr);gap:3px';
    sysRow.append(storeBtn, clearBtn, delBtn, maBoBtn);
    wing.insertBefore(sysRow, pad);

    maBoBtn.onclick = () => { if(topBo) topBo.click(); };
    setInterval(() => {
      const isBo = !!window.bo;
      maBoBtn.classList.toggle('act', isBo);
      maBoBtn.style.backgroundColor = isBo ? '#ff3b30' : '';
      maBoBtn.style.color = isBo ? '#fff' : '#ff3b30';
    }, 100);

    const origSetStore = window.setStoreMode;
    if(origSetStore){
      window.setStoreMode = function(val){
        origSetStore(val);
        storeBtn.textContent = val ? 'TARGET..' : 'STORE';
        storeBtn.style.color = val ? '#000' : '#ff9500';
      };
    }
    const origSetDel = window.setDeleteMode;
    if(origSetDel){
      window.setDeleteMode = function(val){
        origSetDel(val);
        delBtn.textContent = val ? 'PICK..' : 'DEL';
        delBtn.style.color = val ? '#fff' : '#ff453a';
      };
    }

    const shelf = document.getElementById('cueShelf');
    if(shelf) shelf.style.display = 'none';

    dock.style.cssText = 'background:linear-gradient(180deg,#222228,#16161a);border-radius:8px;padding:2px 6px;border:1px solid #32323a;display:flex;align-items:center;gap:5px;min-height:24px;height:26px';
    const lbl = dock.querySelector('span');
    if(lbl) lbl.style.fontSize = '9px';

    const onOffBtn = document.getElementById('execOnOffBtn');
    if(onOffBtn){
      onOffBtn.style.cssText = 'padding:2px 8px;font-size:10px;font-weight:800;background:#ff3b30!important;color:#fff!important;flex-shrink:0;min-width:42px;height:20px;line-height:1;text-align:center;border-radius:6px';
    }

    bank.style.gap = '3px';
    const shrinkExecButtons = () => {
      bank.querySelectorAll('button').forEach(b => {
        b.style.minHeight = '20px';
        b.style.height = '20px';
        b.style.padding = '1px 3px';
        b.style.fontSize = '9px';
        b.style.flexDirection = 'row';
        b.style.gap = '4px';
        b.style.borderRadius = '5px';
        const sm = b.querySelector('small');
        if(sm) sm.style.fontSize = '8px';
      });
    };

    shrinkExecButtons();
    if(window.renderExecBank){
      const prevRenderExec = window.renderExecBank;
      window.renderExecBank = function(){
        prevRenderExec();
        shrinkExecButtons();
      };
    }
  }, 450);
})();

// === КОМПАКТНЫЕ КНОПКИ ЦВЕТА (.gb), FX (#fxBox) И СЛАЙДЕРЫ ПРАВОЙ ПАНЕЛИ ===
(function(){
  const st = document.createElement('style');
  st.id = 'gdCompactRightCss';
  st.textContent = `
    .g-grid > .p:last-child { gap: 4px !important; padding: 8px !important; }
    .g-grid > .p:last-child h2 { font-size: 10px !important; margin-top: 2px !important; }
    .g-grid > .p:last-child .cg { gap: 2px !important; }
    .g-grid > .p:last-child .ch { font-size: 11px !important; }
    .g-grid > .p:last-child input[type=range] { height: 24px !important; border-radius: 6px !important; }
    .g-grid > .p:last-child input[type=range]::-webkit-slider-thumb { width: 18px !important; height: 18px !important; }
    .g3 { gap: 3px !important; }
    .g2 { gap: 4px !important; }
    .gb {
      height: 24px !important;
      min-height: 24px !important;
      padding: 2px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      border-radius: 6px !important;
      line-height: 1.1 !important;
    }
    #fxBox { gap: 3px !important; }
    #fxBox button {
      padding: 3px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      min-height: 22px !important;
      border-radius: 6px !important;
    }
    .g-grid > .p:last-child .g2 .b {
      padding: 4px 6px !important;
      font-size: 11px !important;
      border-radius: 7px !important;
    }
  `;
  document.head.appendChild(st);
})();

// === КОМПАКТНЫЕ КНОПКИ ЦВЕТА (.gb), FX (#fxBox) И СЛАЙДЕРЫ ПРАВОЙ ПАНЕЛИ ===
(function(){
  const st = document.createElement('style');
  st.id = 'gdCompactRightCss';
  st.textContent = `
    .g-grid > .p:last-child { gap: 4px !important; padding: 8px !important; }
    .g-grid > .p:last-child h2 { font-size: 10px !important; margin-top: 2px !important; }
    .g-grid > .p:last-child .cg { gap: 2px !important; }
    .g-grid > .p:last-child .ch { font-size: 11px !important; }
    .g-grid > .p:last-child input[type=range] { height: 24px !important; border-radius: 6px !important; }
    .g-grid > .p:last-child input[type=range]::-webkit-slider-thumb { width: 18px !important; height: 18px !important; }
    .g3 { gap: 3px !important; }
    .g2 { gap: 4px !important; }
    .gb {
      height: 24px !important;
      min-height: 24px !important;
      padding: 2px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      border-radius: 6px !important;
      line-height: 1.1 !important;
    }
    #fxBox { gap: 3px !important; }
    #fxBox button {
      padding: 3px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      min-height: 22px !important;
      border-radius: 6px !important;
    }
    .g-grid > .p:last-child .g2 .b {
      padding: 4px 6px !important;
      font-size: 11px !important;
      border-radius: 7px !important;
    }
  `;
  document.head.appendChild(st);
})();

// === КОМПАКТНЫЕ КНОПКИ ЦВЕТА (.gb), FX (#fxBox) И СЛАЙДЕРЫ ПРАВОЙ ПАНЕЛИ ===
(function(){
  const st = document.createElement('style');
  st.id = 'gdCompactRightCss';
  st.textContent = `
    .g-grid > .p:last-child { gap: 4px !important; padding: 8px !important; }
    .g-grid > .p:last-child h2 { font-size: 10px !important; margin-top: 2px !important; }
    .g-grid > .p:last-child .cg { gap: 2px !important; }
    .g-grid > .p:last-child .ch { font-size: 11px !important; }
    .g-grid > .p:last-child input[type=range] { height: 24px !important; border-radius: 6px !important; }
    .g-grid > .p:last-child input[type=range]::-webkit-slider-thumb { width: 18px !important; height: 18px !important; }
    .g3 { gap: 3px !important; }
    .g2 { gap: 4px !important; }
    .gb {
      height: 24px !important;
      min-height: 24px !important;
      padding: 2px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      border-radius: 6px !important;
      line-height: 1.1 !important;
    }
    #fxBox { gap: 3px !important; }
    #fxBox button {
      padding: 3px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      min-height: 22px !important;
      border-radius: 6px !important;
    }
    .g-grid > .p:last-child .g2 .b {
      padding: 4px 6px !important;
      font-size: 11px !important;
      border-radius: 7px !important;
    }
  `;
  document.head.appendChild(st);
})();

// === КОМПАКТНЫЕ КНОПКИ ЦВЕТА (.gb), FX (#fxBox) И СЛАЙДЕРЫ ПРАВОЙ ПАНЕЛИ ===
(function(){
  const st = document.createElement('style');
  st.id = 'gdCompactRightCss';
  st.textContent = `
    .g-grid > .p:last-child { gap: 4px !important; padding: 8px !important; }
    .g-grid > .p:last-child h2 { font-size: 10px !important; margin-top: 2px !important; }
    .g-grid > .p:last-child .cg { gap: 2px !important; }
    .g-grid > .p:last-child .ch { font-size: 11px !important; }
    .g-grid > .p:last-child input[type=range] { height: 24px !important; border-radius: 6px !important; }
    .g-grid > .p:last-child input[type=range]::-webkit-slider-thumb { width: 18px !important; height: 18px !important; }
    .g3 { gap: 3px !important; }
    .g2 { gap: 4px !important; }
    .gb {
      height: 24px !important;
      min-height: 24px !important;
      padding: 2px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      border-radius: 6px !important;
      line-height: 1.1 !important;
    }
    #fxBox { gap: 3px !important; }
    #fxBox button {
      padding: 3px 4px !important;
      font-size: 10px !important;
      font-weight: 700 !important;
      min-height: 22px !important;
      border-radius: 6px !important;
    }
    .g-grid > .p:last-child .g2 .b {
      padding: 4px 6px !important;
      font-size: 11px !important;
      border-radius: 7px !important;
    }
  `;
  document.head.appendChild(st);
})();

// === ВОЗВРАТ КОМПАКТНОЙ ПОЛКИ CUES (ВЫСОТА В 2 РАЗА МЕНЬШЕ) ===
(function(){
  const t = setInterval(() => {
    const shelf = document.getElementById('cueShelf');
    const cueList = document.getElementById('cueList');
    if(!shelf || !cueList) return;
    clearInterval(t);

    // 1. Возвращаем видимость полки CUES и сжимаем её в 2 раза
    shelf.style.cssText = 'display:flex !important;align-items:center;gap:6px;background:linear-gradient(180deg,#25252c,#18181d);border:1px solid #353540;border-radius:8px;padding:2px 8px;min-height:28px;height:30px;overflow:hidden';

    // 2. Уменьшаем кнопки управления CUES (REC, UPD, GO, AUTO, CLR)
    shelf.querySelectorAll('button').forEach(b => {
      b.style.padding = '2px 7px';
      b.style.fontSize = '10px';
      b.style.minHeight = '22px';
      b.style.height = '22px';
      b.style.borderRadius = '6px';
      b.style.lineHeight = '1';
    });

    // 3. Делаем компактным блок "Шаг:"
    const stepBox = document.getElementById('cueStepBox');
    if(stepBox){
      stepBox.style.padding = '1px 6px';
      stepBox.style.height = '22px';
      stepBox.style.gap = '4px';
    }
    const holdNum = document.getElementById('cueHoldNum');
    if(holdNum){
      holdNum.style.padding = '1px 3px';
      holdNum.style.fontSize = '10px';
      holdNum.style.width = '40px';
    }

    // 4. Делаем сами карточки шагов Cue компактными (в одну строку, высота 22px)
    cueList.style.cssText = 'display:flex;gap:5px;overflow-x:auto;flex:1;align-items:center;padding:0 2px;height:24px';

    const compactCueCards = () => {
      cueList.querySelectorAll('.b').forEach(card => {
        card.style.padding = '2px 8px';
        card.style.fontSize = '10px';
        card.style.minWidth = 'auto';
        card.style.height = '22px';
        card.style.minHeight = '22px';
        card.style.borderRadius = '6px';
        card.style.display = 'flex';
        card.style.alignItems = 'center';
        card.style.gap = '5px';
        const sm = card.querySelector('small');
        if(sm) sm.style.fontSize = '9px';
      });
    };

    compactCueCards();
    if(window.rndCues){
      const prevRndCues = window.rndCues;
      window.rndCues = function(){
        prevRndCues();
        compactCueCards();
      };
    }
  }, 500);
})();

// === ВОЗВРАТ КОМПАКТНОЙ ПОЛКИ CUES (ВЫСОТА В 2 РАЗА МЕНЬШЕ) ===
(function(){
  const t = setInterval(() => {
    const shelf = document.getElementById('cueShelf');
    const cueList = document.getElementById('cueList');
    if(!shelf || !cueList) return;
    clearInterval(t);

    shelf.style.cssText = 'display:flex !important;align-items:center;gap:6px;background:linear-gradient(180deg,#25252c,#18181d);border:1px solid #353540;border-radius:8px;padding:2px 8px;min-height:28px;height:30px;overflow:hidden';

    shelf.querySelectorAll('button').forEach(b => {
      b.style.padding = '2px 7px';
      b.style.fontSize = '10px';
      b.style.minHeight = '22px';
      b.style.height = '22px';
      b.style.borderRadius = '6px';
      b.style.lineHeight = '1';
    });

    const stepBox = document.getElementById('cueStepBox');
    if(stepBox){
      stepBox.style.padding = '1px 6px';
      stepBox.style.height = '22px';
      stepBox.style.gap = '4px';
    }
    const holdNum = document.getElementById('cueHoldNum');
    if(holdNum){
      holdNum.style.padding = '1px 3px';
      holdNum.style.fontSize = '10px';
      holdNum.style.width = '40px';
    }

    cueList.style.cssText = 'display:flex;gap:5px;overflow-x:auto;flex:1;align-items:center;padding:0 2px;height:24px';

    const compactCueCards = () => {
      cueList.querySelectorAll('.b').forEach(card => {
        card.style.padding = '2px 8px';
        card.style.fontSize = '10px';
        card.style.minWidth = 'auto';
        card.style.height = '22px';
        card.style.minHeight = '22px';
        card.style.borderRadius = '6px';
        card.style.display = 'flex';
        card.style.alignItems = 'center';
        card.style.gap = '5px';
        const sm = card.querySelector('small');
        if(sm) sm.style.fontSize = '9px';
      });
    };

    compactCueCards();
    if(window.rndCues){
      const prevRndCues = window.rndCues;
      window.rndCues = function(){
        prevRndCues();
        compactCueCards();
      };
    }
  }, 500);
})();

// === УДАЛЕНИЕ ПЛЕЕРА 4DUK ИЗ ВЕРХНЕЙ ПАНЕЛИ ===
(function(){
  const t = setInterval(() => {
    const duk = document.querySelector('.duk-box');
    if(!duk) return;
    clearInterval(t);
    duk.remove();
  }, 200);
})();

// === УДАЛЕНИЕ ПЕРЕКИДНЫХ ЧАСОВ ИЗ ВЕРХНЕЙ ПАНЕЛИ ===
(function(){
  const t = setInterval(() => {
    const clk = document.querySelector('.iphone-clock');
    if(!clk) return;
    clearInterval(t);
    clk.remove();
  }, 200);
})();

// === ПЕРЕКЛЮЧЕНИЕ ВКЛАДОК CCT / RGB БЕЗ МГНОВЕННОЙ СМЕНЫ СВЕТА (ТОЛЬКО ПРИ ВЫБОРЕ ЦВЕТА) ===
(function(){
  const t = setInterval(() => {
    const btnCct = document.getElementById('mCCT');
    const btnHsi = document.getElementById('mHSI');
    const boxCct = document.getElementById('boxCCT');
    const boxHsi = document.getElementById('boxHSI');
    const slHue = document.getElementById('hue');
    const slSat = document.getElementById('sat');
    const slCct = document.getElementById('cct');
    const slTint = document.getElementById('tint');

    if(!btnCct || !btnHsi || !boxCct || !boxHsi) return;
    clearInterval(t);

    window.uiViewTab = null;

    const showTabOnly = (tab) => {
      window.uiViewTab = tab;
      const isHsi = tab === 'hsi';
      btnCct.classList.toggle('act', !isHsi);
      btnHsi.classList.toggle('act', isHsi);
      boxCct.style.display = isHsi ? 'none' : 'flex';
      boxHsi.style.display = isHsi ? 'flex' : 'none';
    };

    // 1. Клик по CCT или RGB только открывает нужную вкладку, не меняя свет на площадке
    btnCct.onclick = () => showTabOnly('cct');
    btnHsi.onclick = () => showTabOnly('hsi');

    // 2. Переводим прибор в RGB только при реальном выборе цвета (HUE / SAT / круг)
    if(slHue){
      slHue.oninput = e => {
        const v = +e.target.value;
        document.getElementById('hv').textContent = v + '°';
        fx.forEach(f => { if(f.s){ f.mode = 'hsi'; f.h = v; } });
        save(); ui(); rnd(); rndLayout();
      };
    }
    if(slSat){
      slSat.oninput = e => {
        const v = +e.target.value;
        document.getElementById('satv').textContent = v + '%';
        fx.forEach(f => { if(f.s){ f.mode = 'hsi'; f.sat = v; } });
        save(); ui(); rnd(); rndLayout();
      };
    }

    // 3. Переводим прибор в CCT только при реальном изменении температуры или тинта
    if(slCct){
      slCct.oninput = e => {
        const v = +e.target.value;
        document.getElementById('cv').textContent = v + 'K';
        fx.forEach(f => { if(f.s){ f.mode = 'cct'; f.c = v; } });
        save(); rnd(); rndLayout();
      };
    }
    if(slTint){
      slTint.oninput = e => {
        const v = +e.target.value;
        document.getElementById('tv').textContent = v;
        fx.forEach(f => { if(f.s){ f.mode = 'cct'; f.t = v; } });
        save(); rnd(); rndLayout();
      };
    }

    // 4. При выборе другого прибора сбрасываем ручной просмотр вкладки на реальный режим прибора
    const prevRnd = window.rnd;
    window.rnd = function(){
      prevRnd();
    };
    document.addEventListener('click', e => {
      if(e.target.closest('#fl') || e.target.closest('#layoutCanvas') || e.target.closest('#grpList')){
        window.uiViewTab = null;
      }
    }, true);

    const prevUi = window.ui;
    window.ui = function(){
      prevUi();
      if(window.uiViewTab){
        const isHsi = window.uiViewTab === 'hsi';
        btnCct.classList.toggle('act', !isHsi);
        btnHsi.classList.toggle('act', isHsi);
        boxCct.style.display = isHsi ? 'none' : 'flex';
        boxHsi.style.display = isHsi ? 'flex' : 'none';
      }
    };
  }, 250);
})();

// === ПЕРЕНОС КНОПКИ ГОЛОСОВЫХ КОМАНД НАД КЛАВИАТУРОЙ MA2 ===
(function(){
  const t = setInterval(() => {
    const wing = document.getElementById('maWing');
    if(!wing) return;

    // Ищем кнопку голосовых команд по ID или тексту/иконке микрофона в шапке
    const topbar = document.querySelector('.topbar');
    let voiceEl = document.getElementById('btnVoice')
      || document.getElementById('voiceBtn')
      || document.getElementById('voiceWrap')
      || (topbar && [...topbar.querySelectorAll('button, div')].find(el =>
          el.parentElement === topbar && /голос|voice|🎤|🎙/i.test(el.textContent || el.title || el.id)
        ));

    if(!voiceEl) return;
    clearInterval(t);

    // Оборачиваем или стилизуем для компактного размещения прямо над клавиатурой MA2
    voiceEl.style.width = '100%';
    voiceEl.style.marginBottom = '4px';
    voiceEl.style.display = 'flex';
    voiceEl.style.justifyContent = 'center';
    voiceEl.style.alignItems = 'center';

    const innerBtn = voiceEl.tagName === 'BUTTON' ? voiceEl : voiceEl.querySelector('button');
    if(innerBtn){
      innerBtn.style.width = '100%';
      innerBtn.style.padding = '5px 8px';
      innerBtn.style.fontSize = '11px';
      innerBtn.style.fontWeight = '800';
      innerBtn.style.textAlign = 'center';
      innerBtn.style.borderRadius = '8px';
    }

    wing.parentElement.insertBefore(voiceEl, wing);
  }, 300);
})();

// === КОМПАКТНЫЕ И ЦЕНТРИРОВАННЫЕ БЕЙДЖИ ART-NET, MIDI И AKAI В ШАПКЕ ===
(function(){
  const t = setInterval(() => {
    const bar = document.querySelector('.topbar');
    const net = document.getElementById('netBadge');
    const midi = document.getElementById('midiBadge');
    if(!bar || !net || !midi) return;
    clearInterval(t);
    if(document.getElementById('topCenterBadges')) return;

    // Уменьшаем высоту самой верхней панели
    bar.style.padding = '5px 12px';
    bar.style.gap = '8px';

    // Собираем центр шапки
    const centerWrap = document.createElement('div');
    centerWrap.id = 'topCenterBadges';
    centerWrap.style.cssText = 'display:flex;align-items:center;justify-content:center;gap:6px;margin:0 auto;flex-wrap:wrap';

    // Находим все бейджи/кнопки статуса (Art-Net, MIDI, Akai и т.п.) в верхней шапке
    const candidates = [net, midi, ...bar.children].filter((el, idx, arr) => {
      if(!el || arr.indexOf(el) !== idx) return false;
      if(el === bar.firstElementChild || el === bar.lastElementChild) return false;
      return /art-?net|sacn|midi|akai|apc|bpm|sound|beat/i.test(el.id + ' ' + el.textContent);
    });

    candidates.forEach(el => {
      el.style.padding = '2px 7px';
      el.style.fontSize = '10px';
      el.style.borderRadius = '7px';
      el.style.gap = '4px';
      el.style.minHeight = '22px';
      el.querySelectorAll('span, button').forEach(sub => {
        sub.style.fontSize = '10px';
        if(sub.tagName === 'BUTTON') sub.style.padding = '1px 5px';
      });
      centerWrap.appendChild(el);
    });

    if(centerWrap.children.length > 0){
      bar.insertBefore(centerWrap, bar.children[1] || bar.lastElementChild);
    }
  }, 450);
})();

// === ПЕРЕНОС КНОПКИ BACKUP К КЛАВИАТУРЕ MA2 (С ВЫПАДАЮЩИМ МЕНЮ ВВЕРХ) ===
(function(){
  const t = setInterval(() => {
    const wing = document.getElementById('maWing');
    const bWrap = document.getElementById('maBackupWrap');
    const bBtn = document.getElementById('btnMaBackup');
    const bDrop = document.getElementById('maBackupDrop');
    if(!wing || !bWrap || !bBtn || !bDrop) return;
    clearInterval(t);

    // Делаем кнопку Backup компактной под стиль MA2
    bWrap.style.width = '100%';
    bWrap.style.marginBottom = '3px';
    bBtn.style.width = '100%';
    bBtn.style.padding = '4px 8px';
    bBtn.style.fontSize = '10px';
    bBtn.style.textAlign = 'center';
    bBtn.style.borderRadius = '7px';

    // Открываем меню ВВЕРХ, чтобы не обрезалось нижним краем экрана
    bDrop.style.top = 'auto';
    bDrop.style.bottom = '115%';
    bDrop.style.left = '0';
    bDrop.style.right = '0';
    bDrop.style.minWidth = '100%';

    // Вставляем прямо над клавиатурой MA2 (если есть кнопка голоса — ставим в одну компактную строку 1:1)
    const voiceEl = wing.previousElementSibling && /голос|voice|🎤|🎙/i.test(wing.previousElementSibling.textContent + wing.previousElementSibling.id)
      ? wing.previousElementSibling
      : null;

    if(voiceEl && !document.getElementById('maTopRow')){
      const row = document.createElement('div');
      row.id = 'maTopRow';
      row.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:4px;margin-bottom:4px;align-items:stretch';
      voiceEl.style.marginBottom = '0';
      bWrap.style.marginBottom = '0';
      wing.parentElement.insertBefore(row, wing);
      row.append(voiceEl, bWrap);
    } else {
      wing.parentElement.insertBefore(bWrap, wing);
    }
  }, 400);
})();

// === КОМПАКТНЫЕ КНОПКИ И КАРТОЧКИ В ЛЕВОЙ ПАНЕЛИ (СОРАЗМЕРНО ПРАВОЙ ЧАСТИ) ===
(function(){
  const st = document.createElement('style');
  st.id = 'gdCompactLeftCss';
  st.textContent = `
    .g-grid > .p:first-child { gap: 4px !important; padding: 8px !important; }
    .g-grid > .p:first-child h2 { font-size: 10px !important; }
    #leftTabsBar { padding: 3px !important; gap: 3px !important; border-radius: 8px !important; }
    #leftTabsBar .b {
      padding: 4px 8px !important;
      font-size: 11px !important;
      min-height: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
    }
    #btnAll, #btnNone, #btnAdd, #selModeBtn, #btnNewGrp, #grpSaveBtn {
      padding: 3px 6px !important;
      font-size: 10px !important;
      min-height: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
      line-height: 1.1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
    #fl { gap: 4px !important; }
    #fl .b {
      padding: 4px 8px !important;
      font-size: 11px !important;
      min-height: 26px !important;
      border-radius: 7px !important;
      line-height: 1.15 !important;
    }
    #fl .b small { font-size: 9px !important; }
    #fl .badge { padding: 1px 4px !important; font-size: 9px !important; }
    #grpList { gap: 4px !important; }
    #grpList .b {
      padding: 3px 6px !important;
      font-size: 10px !important;
      min-height: 24px !important;
      height: 24px !important;
      border-radius: 6px !important;
      display: flex !important;
      align-items: center !important;
    }
  `;
  document.head.appendChild(st);
})();

// === ТОНКИЙ И СОРАЗМЕРНЫЙ GRAND MASTER ===
(function(){
  const t = setInterval(() => {
    const grid = document.querySelector('.g-grid');
    const col = document.getElementById('sidusGmCol');
    const track = document.getElementById('sidusGmTrack');
    const valEl = document.getElementById('sidusGmVal');
    const fullBtn = document.getElementById('sidusGmFullBtn');
    if(!grid || !col || !track) return;
    clearInterval(t);

    // Делаем колонку Grand Master узкой (46px) и чуть компактнее боковые панели
    grid.style.gridTemplateColumns = '245px 1fr 46px 325px';
    grid.style.gap = '8px';

    col.style.padding = '5px 4px';
    col.style.borderRadius = '9px';
    col.style.gap = '4px';

    // Уменьшаем заголовок GRAND MASTER
    const hdr = col.firstElementChild;
    if(hdr && hdr.children.length >= 2){
      hdr.children[0].style.fontSize = '7.5px';
      hdr.children[1].style.fontSize = '8px';
    }

    // Компактное окошко процентов
    if(valEl){
      valEl.style.fontSize = '11px';
      valEl.style.padding = '2px 0';
      valEl.style.borderRadius = '5px';
    }

    // Тонкий фейдер 22px вместо 36px
    track.style.width = '22px';
    track.style.borderRadius = '7px';

    // Компактная кнопка FULL
    if(fullBtn){
      fullBtn.style.padding = '3px 0';
      fullBtn.style.fontSize = '9px';
      fullBtn.style.borderRadius = '5px';
    }
  }, 450);
})();

// === КОМПАКТНЫЙ ЦВЕТОВОЙ КРУГ (104x104 PX) С ТОЧНОЙ КАЛИБРОВКОЙ МАРКЕРА ===
(function(){
  const t = setInterval(() => {
    const wheel = document.getElementById('cWheel');
    const pin = document.getElementById('wPin');
    if(!wheel || !pin || !wheel.parentElement) return;
    clearInterval(t);

    const SIZE = 104;
    const R = SIZE / 2;

    wheel.width = SIZE;
    wheel.height = SIZE;
    wheel.style.width = SIZE + 'px';
    wheel.style.height = SIZE + 'px';
    wheel.parentElement.style.width = SIZE + 'px';
    wheel.parentElement.style.height = SIZE + 'px';

    pin.style.width = '12px';
    pin.style.height = '12px';
    pin.style.borderWidth = '2px';

    // Перерисовываем цветовой круг под новый размер 104x104
    const ctx = wheel.getContext('2d');
    ctx.clearRect(0, 0, SIZE, SIZE);
    for(let a = 0; a < 360; a++){
      ctx.beginPath();
      ctx.moveTo(R, R);
      ctx.arc(R, R, R, (a - 1) * Math.PI / 180, (a + 1) * Math.PI / 180);
      const g = ctx.createRadialGradient(R, R, 0, R, R, R);
      g.addColorStop(0, '#fff');
      g.addColorStop(1, `hsl(${a},100%,50%)`);
      ctx.fillStyle = g;
      ctx.fill();
    }

    // Калибруем выбор цвета по клику/тапу под радиус R=52
    let draggingWheel = false;
    const pickSmallWheel = e => {
      const rect = wheel.getBoundingClientRect();
      const p = e.touches ? e.touches[0] : e;
      const x = p.clientX - rect.left - R;
      const y = p.clientY - rect.top - R;
      let deg = Math.round(Math.atan2(y, x) * 180 / Math.PI);
      if(deg < 0) deg += 360;
      const satVal = Math.min(100, Math.round((Math.hypot(x, y) / R) * 100));
      if(typeof hsi === 'function') hsi(deg, satVal);
    };

    wheel.onpointerdown = e => { draggingWheel = true; wheel.setPointerCapture(e.pointerId); pickSmallWheel(e); };
    wheel.onpointermove = e => { if(draggingWheel) pickSmallWheel(e); };
    wheel.onpointerup = () => { draggingWheel = false; };

    // Калибруем позицию белого кружка-маркера при обновлении UI
    const prevUi = window.ui;
    window.ui = function(){
      prevUi();
      const s = fx.find(f => f.s);
      if(s){
        const rad = ((s.h || 0) * Math.PI) / 180;
        const dist = ((s.sat ?? 100) / 100) * R;
        pin.style.left = (R + Math.cos(rad) * dist) + 'px';
        pin.style.top = (R + Math.sin(rad) * dist) + 'px';
      }
    };
    if(typeof window.ui === 'function') window.ui();
  }, 250);
})();

// === ПЕРЕИМЕНОВАНИЕ КНОПКИ ВЫБОРА ПРИБОРА В SOLO (#selModeBtn) ===
(function(){
  const t = setInterval(() => {
    const btn = document.getElementById('selModeBtn');
    if(!btn) return;
    clearInterval(t);

    const syncLabel = () => {
      btn.textContent = window.multiSelectMode ? 'Multi' : 'Solo';
    };
    syncLabel();

    btn.addEventListener('click', () => {
      setTimeout(syncLabel, 20);
    });
  }, 200);
})();

// === РАЗДЕЛЕНИЕ РЕЖИМОВ НА ТРИ ВКЛАДКИ: CCT | HSI (КРУГ) | RGB (R-G-B ПОЛЗУНКИ) ===
(function(){
  const t = setInterval(() => {
    const btnCct = document.getElementById('mCCT');
    const btnHsi = document.getElementById('mHSI');
    const boxCct = document.getElementById('boxCCT');
    const boxHsi = document.getElementById('boxHSI');
    if(!btnCct || !btnHsi || !boxCct || !boxHsi || document.getElementById('mRGB')) return;
    clearInterval(t);

    // 1. Делаем кнопки вкладок компактными: CCT | HSI | RGB
    btnCct.textContent = 'CCT';
    btnHsi.textContent = 'HSI';
    [btnCct, btnHsi].forEach(b => { b.style.padding = '4px 8px'; b.style.fontSize = '11px'; });

    const btnRgb = document.createElement('button');
    btnRgb.id = 'mRGB';
    btnRgb.className = 'b';
    btnRgb.textContent = 'RGB';
    btnRgb.style.cssText = 'padding:4px 8px;font-size:11px';
    btnHsi.insertAdjacentElement('afterend', btnRgb);

    // 2. Создаём панель ползунков RGB (Red, Green, Blue 0..255)
    const boxRgb = document.createElement('div');
    boxRgb.id = 'boxRGB';
    boxRgb.style.cssText = 'display:none;flex-direction:column;gap:5px';
    boxRgb.innerHTML = `
      <div class="cg"><div class="ch"><span>RED</span><span id="rvVal">255</span></div><input type="range" id="rgbR" min="0" max="255" value="255" style="background:linear-gradient(90deg,#1c1c21,#ff3b30)"></div>
      <div class="cg"><div class="ch"><span>GREEN</span><span id="gvVal">0</span></div><input type="range" id="rgbG" min="0" max="255" value="0" style="background:linear-gradient(90deg,#1c1c21,#34c759)"></div>
      <div class="cg"><div class="ch"><span>BLUE</span><span id="bvVal">0</span></div><input type="range" id="rgbB" min="0" max="255" value="0" style="background:linear-gradient(90deg,#1c1c21,#007aff)"></div>
    `;
    boxHsi.insertAdjacentElement('afterend', boxRgb);

    const rSl = document.getElementById('rgbR');
    const gSl = document.getElementById('rgbG');
    const bSl = document.getElementById('rgbB');
    const rLb = document.getElementById('rvVal');
    const gLb = document.getElementById('gvVal');
    const bLb = document.getElementById('bvVal');

    // Конвертация RGB (0..255) -> Hue (0..360) и Sat (0..100)
    function rgbToHs(r, g, b){
      r /= 255; g /= 255; b /= 255;
      const max = Math.max(r, g, b), min = Math.min(r, g, b), d = max - min;
      let h = 0;
      const s = max === 0 ? 0 : Math.round((d / max) * 100);
      if(d !== 0){
        if(max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
        else if(max === g) h = ((b - r) / d + 2) * 60;
        else h = ((r - g) / d + 4) * 60;
      }
      return [Math.round(h) % 360, s];
    }

    const applyRgbSliders = () => {
      const r = +rSl.value, g = +gSl.value, b = +bSl.value;
      rLb.textContent = r; gLb.textContent = g; bLb.textContent = b;
      const [h, sat] = rgbToHs(r, g, b);
      fx.forEach(f => {
        if(f.s){
          f.mode = 'hsi';
          f.h = h;
          f.sat = sat;
        }
      });
      save(); ui(); rnd(); rndLayout();
    };

    rSl.oninput = applyRgbSliders;
    gSl.oninput = applyRgbSliders;
    bSl.oninput = applyRgbSliders;

    // 3. Переключение вкладок CCT | HSI | RGB без мгновенного изменения света
    const showTab = (tab) => {
      window.uiViewTab = tab;
      btnCct.classList.toggle('act', tab === 'cct');
      btnHsi.classList.toggle('act', tab === 'hsi');
      btnRgb.classList.toggle('act', tab === 'rgb');
      boxCct.style.display = tab === 'cct' ? 'flex' : 'none';
      boxHsi.style.display = tab === 'hsi' ? 'flex' : 'none';
      boxRgb.style.display = tab === 'rgb' ? 'flex' : 'none';
    };

    btnCct.onclick = () => showTab('cct');
    btnHsi.onclick = () => showTab('hsi');
    btnRgb.onclick = () => showTab('rgb');

    // Синхронизируем ползунки R/G/B при обновлении UI (если цвет выбран на круге HSI)
    const prevUi = window.ui;
    window.ui = function(){
      prevUi();
      const s = fx.find(f => f.s);
      if(s && typeof hsiRgb === 'function'){
        const [r, g, b] = hsiRgb(s.h || 0, s.sat ?? 100);
        if(document.activeElement !== rSl){ rSl.value = r; rLb.textContent = r; }
        if(document.activeElement !== gSl){ gSl.value = g; gLb.textContent = g; }
        if(document.activeElement !== bSl){ bSl.value = b; bLb.textContent = b; }
      }
      const activeTab = window.uiViewTab || (s && s.mode === 'hsi' ? 'hsi' : 'cct');
      btnCct.classList.toggle('act', activeTab === 'cct');
      btnHsi.classList.toggle('act', activeTab === 'hsi');
      btnRgb.classList.toggle('act', activeTab === 'rgb');
      boxCct.style.display = activeTab === 'cct' ? 'flex' : 'none';
      boxHsi.style.display = activeTab === 'hsi' ? 'flex' : 'none';
      boxRgb.style.display = activeTab === 'rgb' ? 'flex' : 'none';
    };
  }, 300);
})();

// === ПРЯМАЯ СИНХРОНИЗАЦИЯ ПОЛЗУНКОВ (HUE / SAT / RGB) С МАРКЕРОМ НА КРУГЕ ===
(function(){
  const t = setInterval(() => {
    const wheel = document.getElementById('cWheel');
    const pin = document.getElementById('wPin');
    const slHue = document.getElementById('hue');
    const slSat = document.getElementById('sat');
    const rSl = document.getElementById('rgbR');
    const gSl = document.getElementById('rgbG');
    const bSl = document.getElementById('rgbB');
    if(!wheel || !pin || !slHue || !slSat) return;
    clearInterval(t);

    const R = (wheel.width || 104) / 2;

    window.moveWheelPin = function(h, s){
      const deg = typeof h === 'number' ? h : (+slHue.value || 0);
      const satPct = typeof s === 'number' ? s : (+slSat.value || 100);
      const rad = (deg * Math.PI) / 180;
      const dist = (satPct / 100) * R;
      pin.style.left = (R + Math.cos(rad) * dist) + 'px';
      pin.style.top = (R + Math.sin(rad) * dist) + 'px';
    };

    const syncFromFixture = () => {
      const s = Array.isArray(fx) ? fx.find(f => f.s) : null;
      if(s){
        window.moveWheelPin(s.h || 0, s.sat ?? 100);
      } else {
        window.moveWheelPin(+slHue.value || 0, +slSat.value || 100);
      }
    };

    slHue.addEventListener('input', () => window.moveWheelPin(+slHue.value, +slSat.value));
    slSat.addEventListener('input', () => window.moveWheelPin(+slHue.value, +slSat.value));
    [rSl, gSl, bSl].forEach(sl => {
      if(sl) sl.addEventListener('input', syncFromFixture);
    });

    // Поддерживаем точную позицию маркера под радиус R=52 при переключении приборов и вкладок
    setInterval(syncFromFixture, 80);
    syncFromFixture();
  }, 300);
})();

// === ДОБАВЛЕНИЕ КИНОГЕЛЕЙ ROSCO В БЛОК ГЕЛЕЙ (#gelBox) ===
(function(){
  const t = setInterval(() => {
    const gelBox = document.getElementById('gelBox');
    if(!gelBox || document.getElementById('roscoAddedFlag')) return;
    clearInterval(t);

    const flag = document.createElement('span');
    flag.id = 'roscoAddedFlag';
    flag.style.display = 'none';
    gelBox.appendChild(flag);

    // Делаем сетку гелей в 4 колонки, чтобы Rosco поместились компактно без прокрутки
    gelBox.style.gridTemplateColumns = 'repeat(4, 1fr)';
    gelBox.style.gap = '3px';

    const roscoList = [
      { label: 'R02 Amber', c: 2900, t: 10, bg: '#d47a2a' },
      { label: 'R08 Gold',  c: 3400, t: 6,  bg: '#cfa038' },
      { label: 'R3407 ½CTO',c: 3800, t: 4,  bg: '#c96824' },
      { label: 'R3204 ½CTB',c: 4800, t: -4, bg: '#2e6eb5' },
      { label: 'R3308 +G',  t: 70,          bg: '#1e7a34' },
      { label: 'R3304 −G',  t: -70,         bg: '#961f7a' },
      { label: 'R51 Pink',  c: 4400, t: -25,bg: '#b84b82' },
      { label: 'R64 Steel', c: 7500, t: -12,bg: '#2b548c' }
    ];

    roscoList.forEach(g => {
      const b = document.createElement('button');
      b.className = 'gb';
      b.style.backgroundColor = g.bg;
      b.textContent = g.label;
      if(g.c !== undefined) b.dataset.c = String(g.c);
      if(g.t !== undefined) b.dataset.t = String(g.t);
      gelBox.appendChild(b);
    });
  }, 300);
})();

// === ОТДЕЛЬНАЯ ВКЛАДКА GEL (ROSCO) РЯДОМ С CCT | HSI | RGB ===
(function(){
  const t = setInterval(() => {
    const btnCct = document.getElementById('mCCT');
    const btnHsi = document.getElementById('mHSI');
    const btnRgb = document.getElementById('mRGB');
    const boxCct = document.getElementById('boxCCT');
    const boxHsi = document.getElementById('boxHSI');
    const boxRgb = document.getElementById('boxRGB');
    const gelBox = document.getElementById('gelBox');
    if(!btnCct || !btnHsi || !btnRgb || !boxCct || !boxHsi || !boxRgb || document.getElementById('mGEL')) return;
    clearInterval(t);

    // 1. Убираем ранее добавленные кнопки Rosco из CCT, оставляя в CCT только базовые 6 пресетов
    if(gelBox){
      gelBox.style.gridTemplateColumns = 'repeat(3, 1fr)';
      while(gelBox.children.length > 6){
        gelBox.lastElementChild.remove();
      }
    }

    // 2. Создаём кнопку вкладки GEL сразу после CCT
    const btnGel = document.createElement('button');
    btnGel.id = 'mGEL';
    btnGel.className = 'b';
    btnGel.textContent = 'GEL';
    btnGel.style.cssText = 'padding:4px 7px;font-size:11px';
    [btnCct, btnHsi, btnRgb].forEach(b => { b.style.padding = '4px 7px'; b.style.fontSize = '11px'; });
    btnCct.insertAdjacentElement('afterend', btnGel);

    // 3. Создаём контейнер вкладки GEL с полным набором фильтров Rosco (коррекция + художественные)
    const boxGel = document.createElement('div');
    boxGel.id = 'boxGEL';
    boxGel.style.cssText = 'display:none;flex-direction:column;gap:5px';
    boxGel.innerHTML = `
      <div style="font-size:10px;font-weight:800;color:#8e8e93">ROSCO CINEGEL • КОРРЕКЦИЯ</div>
      <div class="g3" id="roscoCorrGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px"></div>
      <div style="font-size:10px;font-weight:800;color:#8e8e93;margin-top:2px">ROSCO • ХУДОЖЕСТВЕННЫЕ</div>
      <div class="g3" id="roscoColorGrid" style="display:grid;grid-template-columns:repeat(3,1fr);gap:3px"></div>
    `;
    boxCct.insertAdjacentElement('afterend', boxGel);

    const corrGels = [
      { n: 'R3407 ½CTO', c: 3800, t: 4,   bg: '#c96824' },
      { n: 'R3408 ¼CTO', c: 4500, t: 2,   bg: '#d98a45' },
      { n: 'R3409 ⅛CTO', c: 5000, t: 1,   bg: '#e3a86b' },
      { n: 'R3204 ½CTB', c: 4800, t: -4,  bg: '#2e6eb5' },
      { n: 'R3206 ⅓CTB', c: 5100, t: -2,  bg: '#4b86c9' },
      { n: 'R3208 ¼CTB', c: 5300, t: -1,  bg: '#6ba0db' },
      { n: 'R3308 +G',   c: 5600, t: 70,  bg: '#1e7a34' },
      { n: 'R3313 −¼G',  c: 5600, t: -18, bg: '#9e4788' },
      { n: 'R3304 −G',   c: 5600, t: -70, bg: '#961f7a' }
    ];

    const colorGels = [
      { n: 'R02 Amber',  h: 28,  s: 78, bg: '#d97a26' },
      { n: 'R08 Gold',   h: 42,  s: 68, bg: '#cfa038' },
      { n: 'R101 Yellow',h: 55,  s: 95, bg: '#d4b819' },
      { n: 'R26 Red',    h: 358, s: 98, bg: '#c92424' },
      { n: 'R51 Pink',   h: 325, s: 55, bg: '#c75896' },
      { n: 'R49 Purple', h: 278, s: 90, bg: '#7b2cbf' },
      { n: 'R80 Blue',   h: 222, s: 96, bg: '#1d4ed8' },
      { n: 'R64 Steel',  h: 205, s: 65, bg: '#3b73a8' },
      { n: 'R89 Moss',   h: 132, s: 88, bg: '#1f8a3b' }
    ];

    const corrGrid = document.getElementById('roscoCorrGrid');
    corrGels.forEach(g => {
      const b = document.createElement('button');
      b.className = 'gb';
      b.style.backgroundColor = g.bg;
      b.textContent = g.n;
      b.onclick = () => {
        fx.forEach(f => { if(f.s){ f.mode = 'cct'; f.c = g.c; f.t = g.t; } });
        save(); ui(); rnd(); rndLayout();
      };
      corrGrid.appendChild(b);
    });

    const colorGrid = document.getElementById('roscoColorGrid');
    colorGels.forEach(g => {
      const b = document.createElement('button');
      b.className = 'gb';
      b.style.backgroundColor = g.bg;
      b.textContent = g.n;
      b.onclick = () => {
        fx.forEach(f => { if(f.s){ f.mode = 'hsi'; f.h = g.h; f.sat = g.s; } });
        if(window.moveWheelPin) window.moveWheelPin(g.h, g.s);
        save(); ui(); rnd(); rndLayout();
      };
      colorGrid.appendChild(b);
    });

    // 4. Переключение всех 4 вкладок: CCT | GEL | HSI | RGB (без мгновенного изменения света)
    const showAllTabs = (tab) => {
      window.uiViewTab = tab;
      btnCct.classList.toggle('act', tab === 'cct');
      btnGel.classList.toggle('act', tab === 'gel');
      btnHsi.classList.toggle('act', tab === 'hsi');
      btnRgb.classList.toggle('act', tab === 'rgb');
      boxCct.style.display = tab === 'cct' ? 'flex' : 'none';
      boxGel.style.display = tab === 'gel' ? 'flex' : 'none';
      boxHsi.style.display = tab === 'hsi' ? 'flex' : 'none';
      boxRgb.style.display = tab === 'rgb' ? 'flex' : 'none';
    };

    btnCct.onclick = () => showAllTabs('cct');
    btnGel.onclick = () => showAllTabs('gel');
    btnHsi.onclick = () => showAllTabs('hsi');
    btnRgb.onclick = () => showAllTabs('rgb');

    // Синхронизируем активную вкладку в цикле обновления UI
    setInterval(() => {
      if(!window.uiViewTab) return;
      const tab = window.uiViewTab;
      btnCct.classList.toggle('act', tab === 'cct');
      btnGel.classList.toggle('act', tab === 'gel');
      btnHsi.classList.toggle('act', tab === 'hsi');
      btnRgb.classList.toggle('act', tab === 'rgb');
      boxCct.style.display = tab === 'cct' ? 'flex' : 'none';
      boxGel.style.display = tab === 'gel' ? 'flex' : 'none';
      boxHsi.style.display = tab === 'hsi' ? 'flex' : 'none';
      boxRgb.style.display = tab === 'rgb' ? 'flex' : 'none';
    }, 120);
  }, 350);
})();

// === ВЫПАДАЮЩИЕ (СВОРАЧИВАЕМЫЕ) СЕКЦИИ FX И AUDIO / BPM ===
(function(){
  const t = setInterval(() => {
    const fxBox = document.getElementById('fxBox');
    if(!fxBox || !fxBox.parentElement || document.getElementById('fxAccordionBtn')) return;
    clearInterval(t);

    // 1. Делаем секцию FX выпадающей
    const fxSection = fxBox.parentElement;
    const fxHeader = fxSection.querySelector('h2');
    const fxBody = document.createElement('div');
    fxBody.id = 'fxAccordionBody';
    fxBody.style.cssText = 'display:none;flex-direction:column;gap:4px;margin-top:4px';

    while(fxBox.nextSibling){
      fxBody.appendChild(fxBox.nextSibling);
    }
    fxBody.prepend(fxBox);

    const fxToggle = document.createElement('button');
    fxToggle.id = 'fxAccordionBtn';
    fxToggle.className = 'b';
    fxToggle.style.cssText = 'width:100%;padding:4px 8px;font-size:10px;font-weight:800;display:flex;justify-content:space-between;align-items:center;border-radius:7px';
    fxToggle.innerHTML = '<span>⚡ FX: <b id="fxCurLabel" style="color:#ff9500">Static</b></span><span id="fxArr">▸</span>';

    if(fxHeader) fxHeader.replaceWith(fxToggle);
    else fxSection.prepend(fxToggle);
    fxSection.appendChild(fxBody);

    let fxOpen = false;
    fxToggle.onclick = () => {
      fxOpen = !fxOpen;
      fxBody.style.display = fxOpen ? 'flex' : 'none';
      document.getElementById('fxArr').textContent = fxOpen ? '▾' : '▸';
    };

    // Обновляем название активного эффекта на плашке FX
    setInterval(() => {
      const actBtn = fxBox.querySelector('button.act');
      const lbl = document.getElementById('fxCurLabel');
      if(actBtn && lbl) lbl.textContent = actBtn.textContent.trim();
    }, 150);

    // 2. Ищем блок Audio / BPM (из sound-bpm.js) в правой панели и делаем его выпадающим
    const rightP = document.querySelectorAll('.g-grid > .p')[2];
    if(rightP){
      const findAudioAndWrap = () => {
        if(document.getElementById('audioAccordionBtn')) return true;
        const audioWrap = [...rightP.children].find(el =>
          el !== fxSection &&
          el.id !== 'maWing' &&
          el.id !== 'maTopRow' &&
          /audio|bpm|sound|beat|микрофон|звук/i.test(el.id + ' ' + el.textContent)
        );
        if(!audioWrap) return false;

        const audHolder = document.createElement('div');
        audHolder.style.cssText = 'border-top:1px solid rgba(255,255,255,.14);padding-top:4px;display:flex;flex-direction:column;gap:4px';

        const audToggle = document.createElement('button');
        audToggle.id = 'audioAccordionBtn';
        audToggle.className = 'b';
        audToggle.style.cssText = 'width:100%;padding:4px 8px;font-size:10px;font-weight:800;display:flex;justify-content:space-between;align-items:center;border-radius:7px';
        audToggle.innerHTML = '<span>🎵 AUDIO / BPM</span><span id="audArr">▸</span>';

        const audBody = document.createElement('div');
        audBody.id = 'audioAccordionBody';
        audBody.style.cssText = 'display:none;flex-direction:column;gap:4px';

        audioWrap.parentElement.insertBefore(audHolder, audioWrap);
        audBody.appendChild(audioWrap);
        audHolder.append(audToggle, audBody);

        let audOpen = false;
        audToggle.onclick = () => {
          audOpen = !audOpen;
          audBody.style.display = audOpen ? 'flex' : 'none';
          document.getElementById('audArr').textContent = audOpen ? '▾' : '▸';
        };
        return true;
      };

      if(!findAudioAndWrap()){
        const audWait = setInterval(() => { if(findAudioAndWrap()) clearInterval(audWait); }, 300);
      }
    }
  }, 350);
})();

// === ПЕРЕНОС FX В РЯД ВКЛАДОК: CCT | GEL | HSI | RGB | FX ===
(function(){
  const t = setInterval(() => {
    const btnCct = document.getElementById('mCCT');
    const btnGel = document.getElementById('mGEL');
    const btnHsi = document.getElementById('mHSI');
    const btnRgb = document.getElementById('mRGB');
    const boxCct = document.getElementById('boxCCT');
    const boxGel = document.getElementById('boxGEL');
    const boxHsi = document.getElementById('boxHSI');
    const boxRgb = document.getElementById('boxRGB');
    const fxBody = document.getElementById('fxAccordionBody');
    const fxToggle = document.getElementById('fxAccordionBtn');

    if(!btnCct || !btnGel || !btnHsi || !btnRgb || !boxCct || !boxGel || !boxHsi || !boxRgb || !fxBody || document.getElementById('mFX')) return;
    clearInterval(t);

    // 1. Делаем все 5 вкладок максимально компактными в одну линию
    [btnCct, btnGel, btnHsi, btnRgb].forEach(b => {
      b.style.padding = '3px 6px';
      b.style.fontSize = '10px';
    });

    const btnFx = document.createElement('button');
    btnFx.id = 'mFX';
    btnFx.className = 'b';
    btnFx.textContent = 'FX';
    btnFx.style.cssText = 'padding:3px 6px;font-size:10px';
    btnRgb.insertAdjacentElement('afterend', btnFx);

    // 2. Переносим содержимое FX (кнопки эффектов + Скорость + Fade) сразу после панели RGB
    const oldFxSection = fxToggle ? fxToggle.parentElement : fxBody.parentElement;
    fxBody.id = 'boxFX';
    fxBody.style.cssText = 'display:none;flex-direction:column;gap:5px';
    boxRgb.insertAdjacentElement('afterend', fxBody);
    if(oldFxSection) oldFxSection.remove();

    // 3. Обновляем переключение всех 5 вкладок: CCT | GEL | HSI | RGB | FX
    const showFiveTabs = (tab) => {
      window.uiViewTab = tab;
      btnCct.classList.toggle('act', tab === 'cct');
      btnGel.classList.toggle('act', tab === 'gel');
      btnHsi.classList.toggle('act', tab === 'hsi');
      btnRgb.classList.toggle('act', tab === 'rgb');
      btnFx.classList.toggle('act', tab === 'fx');

      boxCct.style.display = tab === 'cct' ? 'flex' : 'none';
      boxGel.style.display = tab === 'gel' ? 'flex' : 'none';
      boxHsi.style.display = tab === 'hsi' ? 'flex' : 'none';
      boxRgb.style.display = tab === 'rgb' ? 'flex' : 'none';
      fxBody.style.display = tab === 'fx' ? 'flex' : 'none';
    };

    btnCct.onclick = () => showFiveTabs('cct');
    btnGel.onclick = () => showFiveTabs('gel');
    btnHsi.onclick = () => showFiveTabs('hsi');
    btnRgb.onclick = () => showFiveTabs('rgb');
    btnFx.onclick  = () => showFiveTabs('fx');

    // Синхронизируем отображение вкладок и подсвечиваем кнопку FX, если эффект активен
    setInterval(() => {
      const s = Array.isArray(fx) ? fx.find(f => f.s) : null;
      const hasFx = s && s.e && s.e !== 'none';
      if(window.uiViewTab !== 'fx'){
        btnFx.style.color = hasFx ? '#ff9500' : '#fff';
        btnFx.style.borderColor = hasFx ? '#ff9500' : 'rgba(255,255,255,.16)';
      } else {
        btnFx.style.color = '#fff';
      }

      if(!window.uiViewTab) return;
      const tab = window.uiViewTab;
      btnCct.classList.toggle('act', tab === 'cct');
      btnGel.classList.toggle('act', tab === 'gel');
      btnHsi.classList.toggle('act', tab === 'hsi');
      btnRgb.classList.toggle('act', tab === 'rgb');
      btnFx.classList.toggle('act', tab === 'fx');

      boxCct.style.display = tab === 'cct' ? 'flex' : 'none';
      boxGel.style.display = tab === 'gel' ? 'flex' : 'none';
      boxHsi.style.display = tab === 'hsi' ? 'flex' : 'none';
      boxRgb.style.display = tab === 'rgb' ? 'flex' : 'none';
      fxBody.style.display = tab === 'fx' ? 'flex' : 'none';
    }, 100);
  }, 400);
})();

// === КНОПКА EDIT В КЛАВИАТУРЕ MA2 ===
(function(){
  const t = setInterval(() => {
    const sysRow = document.getElementById('maSysRow');
    if(!sysRow || document.getElementById('maEditBtn')) return;
    clearInterval(t);

    window.maEditMode = false;
    sysRow.style.gridTemplateColumns = 'repeat(5,1fr)';
    sysRow.style.gap = '2px';

    const editBtn = document.createElement('button');
    editBtn.id = 'maEditBtn'; editBtn.className = 'b'; editBtn.textContent = 'EDIT';
    editBtn.style.cssText = 'padding:4px 2px;font-size:9.5px;font-weight:800;text-align:center;border-radius:6px;line-height:1.1;min-height:22px;color:#5ac8fa';
    [...sysRow.children].forEach(b => { b.style.padding = '4px 2px'; b.style.fontSize = '9.5px'; });
    const boBtn = document.getElementById('maBoBtn');
    if(boBtn) sysRow.insertBefore(editBtn, boBtn); else sysRow.appendChild(editBtn);

    const st = document.createElement('style');
    st.textContent = 'body.ma-edit-active #fl .b, body.ma-edit-active #layoutCanvas > div:not(#marqueeBox), body.ma-edit-active #cueList .b, body.ma-edit-active #execBank .b, body.ma-edit-active #grpList .b, body.ma-edit-active #sv, body.ma-edit-active #fv { outline: 1.5px dashed #5ac8fa !important; cursor: alias !important; }';
    document.head.appendChild(st);

    const mod = document.createElement('div');
    mod.id = 'maUniversalEditModal'; mod.className = 'modal';
    const box = document.createElement('div');
    box.className = 'mbox'; box.style.cssText = 'width:330px;gap:7px';
    const hdr = document.createElement('h2'); hdr.style.cssText = 'color:#5ac8fa;font-size:12px';
    const fBox = document.createElement('div'); fBox.style.cssText = 'display:flex;flex-direction:column;gap:6px';
    const btnRow = document.createElement('div'); btnRow.style.cssText = 'display:flex;gap:6px;margin-top:4px';
    const bCancel = document.createElement('button'); bCancel.className = 'b'; bCancel.textContent = 'Отмена';
    bCancel.style.cssText = 'flex:1;text-align:center;padding:6px';
    const bSave = document.createElement('button'); bSave.className = 'b'; bSave.textContent = 'Сохранить';
    bSave.style.cssText = 'flex:1;text-align:center;padding:6px;background:#34c759!important;color:#000!important;font-weight:800';
    btnRow.append(bCancel, bSave); box.append(hdr, fBox, btnRow); mod.appendChild(box); document.body.appendChild(mod);

    let onCommit = null;
    const closeMod = () => { mod.classList.remove('open'); onCommit = null; };
    bCancel.onclick = closeMod;
    bSave.onclick = () => { if(onCommit) onCommit(); closeMod(); };

    function addField(label, val, type, opts){
      const row = document.createElement('div'); row.style.cssText = 'display:flex;gap:6px;align-items:center';
      const sp = document.createElement('span'); sp.style.cssText = 'width:95px;font-size:12px;color:#8e8e93'; sp.textContent = label;
      let inp;
      if(opts){
        inp = document.createElement('select');
        opts.forEach(([v, tx]) => { const o = document.createElement('option'); o.value = v; o.textContent = tx; if(String(v) === String(val)) o.selected = true; inp.appendChild(o); });
      } else {
        inp = document.createElement('input'); inp.type = type || 'text'; if(type === 'number') inp.step = 'any'; inp.value = val;
      }
      inp.className = 'inp'; inp.style.cssText = 'padding:5px 7px;font-size:13px;flex:1';
      row.append(sp, inp); fBox.appendChild(row); return inp;
    }

    function openEd(title, buildFn, commitFn){
      hdr.textContent = 'EDIT: ' + title; fBox.innerHTML = '';
      const refs = buildFn(); onCommit = () => commitFn(refs); mod.classList.add('open');
      const first = fBox.querySelector('input,select'); if(first){ first.focus(); if(first.select) first.select(); }
      fBox.onkeydown = e => { e.stopPropagation(); if(e.key === 'Enter'){ e.preventDefault(); bSave.click(); } if(e.key === 'Escape'){ e.preventDefault(); closeMod(); } };
    }

    function editFixture(f){
      if(!f) return;
      openEd(f.n, () => ({
        nm: addField('Имя:', f.n, 'text'), ad: addField('DMX Адрес:', f.a, 'number'), dm: addField('Dimmer (%):', f.d, 'number'),
        md: addField('Режим:', f.mode || 'cct', null, [['cct','CCT'],['hsi','HSI / RGB']]), cc: addField('CCT (K):', f.c, 'number'),
        tn: addField('±Green:', f.t || 0, 'number'), hu: addField('Hue (0-360):', f.h || 0, 'number'), st: addField('Sat (%):', f.sat ?? 100, 'number'),
        ef: addField('FX:', f.e || 'none', null, [['none','Static'],['fire','Огонь'],['pap','Вспышки'],['pls','Пульс'],['tv','ТВ'],['cop','Полиция']])
      }), r => {
        if(r.nm.value.trim()) f.n = r.nm.value.trim();
        f.a = Math.max(1, Math.min(512, +r.ad.value || f.a)); f.d = Math.max(0, Math.min(100, +r.dm.value));
        f.mode = r.md.value; f.c = Math.max(1500, Math.min(20000, +r.cc.value || f.c)); f.t = Math.max(-100, Math.min(100, +r.tn.value || 0));
        f.h = ((+r.hu.value || 0) % 360 + 360) % 360; f.sat = Math.max(0, Math.min(100, +r.st.value)); f.e = r.ef.value;
        if(window.moveWheelPin) window.moveWheelPin(f.h, f.sat); save(); ui(); rnd(); rndLayout(); if(window.renderSidusPatch) window.renderSidusPatch();
      });
    }
    window.setEditMode = function(val){
      if(val){ if(window.maDeleteMode && window.setDeleteMode) window.setDeleteMode(false); if(window.maStoreMode && window.setStoreMode) window.setStoreMode(false); }
      window.maEditMode = val; document.body.classList.toggle('ma-edit-active', val);
      editBtn.style.backgroundColor = val ? '#5ac8fa' : ''; editBtn.style.color = val ? '#000' : '#5ac8fa'; editBtn.textContent = val ? 'PICK..' : 'EDIT';
    };

    editBtn.onclick = () => setEditMode(!window.maEditMode);
    window.addEventListener('keydown', e => {
      if(['INPUT','SELECT','TEXTAREA'].includes(document.activeElement.tagName)) return;
      if(e.code === 'KeyE' && !e.ctrlKey && !e.metaKey && !e.repeat){ e.preventDefault(); setEditMode(!window.maEditMode); }
      else if(e.key === 'Escape' && window.maEditMode){ setEditMode(false); }
    });

    document.addEventListener('click', e => {
      if(!window.maEditMode || e.target === editBtn) return;

      const flEl = document.getElementById('fl');
      if(flEl && flEl.contains(e.target)){
        const card = e.target.closest('.b');
        if(card){ e.stopImmediatePropagation(); e.preventDefault(); const idx = [...flEl.children].indexOf(card); setEditMode(false); if(idx >= 0 && fx[idx]) editFixture(fx[idx]); return; }
      }

      const canvas = document.getElementById('layoutCanvas');
      if(canvas && canvas.contains(e.target)){
        const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
        const node = nodes.find(n => n === e.target || n.contains(e.target));
        if(node){ e.stopImmediatePropagation(); e.preventDefault(); const idx = nodes.indexOf(node); setEditMode(false); if(idx >= 0 && fx[idx]) editFixture(fx[idx]); return; }
      }

      const cueList = document.getElementById('cueList');
      if(cueList && cueList.contains(e.target)){
        const card = e.target.closest('.b');
        if(card && !card.textContent.includes('+ STORE')){
          e.stopImmediatePropagation(); e.preventDefault(); const idx = [...cueList.children].indexOf(card); setEditMode(false); const c = cues[idx];
          if(c){
            const curH = typeof c.hold === 'number' ? c.hold : (window.cueHoldTime || 1.2);
            openEd('Cue #' + (idx+1), () => ({ nm: addField('Имя:', c.name || ('STEP '+(idx+1)), 'text'), fd: addField('Fade (с):', c.fade, 'number'), hl: addField('Шаг (с):', curH, 'number') }), r => {
              if(r.nm.value.trim()) c.name = r.nm.value.trim(); c.fade = Math.max(0, parseFloat(r.fd.value) || 0); c.hold = Math.max(0, parseFloat(r.hl.value) || 0); saveCues(); rndCues();
            });
          }
          return;
        }
      }

      const execBank = document.getElementById('execBank');
      if(execBank && execBank.contains(e.target)){
        const btn = e.target.closest('button');
        if(btn){
          e.stopImmediatePropagation(); e.preventDefault(); const idx = [...execBank.children].indexOf(btn); setEditMode(false); const s = window.execSlots && window.execSlots[idx];
          if(s){
            const isSeq = Array.isArray(s.seq) && s.seq.length > 0;
            openEd('Exec #' + (idx+1), () => ({ nm: addField('Имя:', s.name, 'text'), fd: !isSeq ? addField('Fade (с):', s.fade, 'number') : null }), r => {
              if(r.nm.value.trim()) s.name = r.nm.value.trim(); if(r.fd) s.fade = Math.max(0, parseFloat(r.fd.value) || 0);
              localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots)); if(window.renderExecBank) window.renderExecBank();
            });
          }
          return;
        }
      }

      const grpList = document.getElementById('grpList');
      if(grpList && grpList.contains(e.target)){
        const gBtn = e.target.closest('button');
        if(gBtn){
          e.stopImmediatePropagation(); e.preventDefault(); const idx = [...grpList.children].indexOf(gBtn); setEditMode(false); const g = groups[idx];
          if(g){ openEd(g.name, () => ({ nm: addField('Имя группы:', g.name, 'text') }), r => { if(r.nm.value.trim()) g.name = r.nm.value.trim(); saveGrp(); rndGrp(); }); }
          return;
        }
      }

      if(e.target.id === 'sv' || e.target.id === 'fv'){
        e.stopImmediatePropagation(); e.preventDefault(); const isSpd = e.target.id === 'sv'; setEditMode(false);
        openEd(isSpd ? 'Скорость FX' : 'Fade', () => ({ v: addField(isSpd ? 'Скорость (%):' : 'Fade (с):', isSpd ? sp : fd, 'number') }), r => {
          const val = parseFloat(r.v.value);
          if(!isNaN(val)){
            if(isSpd){ sp = Math.min(100, Math.max(1, Math.round(val))); spd.value = sp; document.getElementById('sv').textContent = sp + '%'; }
            else { fd = Math.max(0, val); fad.value = Math.min(30, Math.round(fd * 10)); document.getElementById('fv').textContent = fd.toFixed(1) + 's'; }
          }
        });
      }
    }, true);
  }, 500);
})();

// === ВСПЛЫВАЮЩЕЕ ОКНО ПРИ НАВЕДЕНИИ НА ПРИБОР (СПИСОК И LAYOUT VIEW) ===
(function(){
  if(document.getElementById('fxHoverTip')) return;

  const tip = document.createElement('div');
  tip.id = 'fxHoverTip';
  tip.style.cssText = 'display:none;position:fixed;z-index:500;pointer-events:none;background:rgba(22,22,28,0.96);border:1px solid #484854;border-radius:9px;padding:7px 10px;box-shadow:0 8px 24px rgba(0,0,0,0.85);font-size:11px;color:#f2f2f7;min-width:175px;line-height:1.4;backdrop-filter:blur(6px)';
  document.body.appendChild(tip);

  function showTipFor(f, cx, cy){
    if(!f || (typeof dragging !== 'undefined' && dragging)){ tip.style.display = 'none'; return; }
    const pr = typeof getProf === 'function' ? getProf(f.p) : { name: f.p, ch: 8 };
    const uTag = (window.netCfg && window.netCfg.proto === 'sacn') ? (+window.netCfg.univ + 1) : (window.netCfg ? window.netCfg.univ : 0);
    const addrStr = `U${uTag}.${String(f.a).padStart(3,'0')}–${String(f.a + pr.ch - 1).padStart(3,'0')} (${pr.ch}ch)`;
    const modeStr = f.mode === 'hsi'
      ? `HSI ${f.h || 0}° • Sat ${f.sat ?? 100}%`
      : `CCT ${f.c}K • Tint ${f.t > 0 ? '+' + f.t : (f.t || 0)}`;
    const fxStr = (f.e && f.e !== 'none') ? `<div style="color:#ff9500;font-weight:700">⚡ FX: ${f.e.toUpperCase()}</div>` : '';

    tip.innerHTML = `<div style="font-weight:800;font-size:12px;color:#fff">${f.n}</div><div style="color:#8e8e93;font-size:10px">${pr.name}</div><div style="color:#34c759;font-family:monospace;font-weight:700;margin-top:2px">${addrStr}</div><div>Dimmer: <b style="color:#ff9500">${f.d}%</b> • ${modeStr}</div>${fxStr}`;
    tip.style.display = 'block';

    const left = Math.min(window.innerWidth - tip.offsetWidth - 10, cx + 14);
    const top = Math.min(window.innerHeight - tip.offsetHeight - 10, cy + 14);
    tip.style.left = Math.max(8, left) + 'px';
    tip.style.top = Math.max(8, top) + 'px';
  }

  document.addEventListener('mousemove', e => {
    const flEl = document.getElementById('fl');
    if(flEl && flEl.contains(e.target)){
      const card = e.target.closest('.b');
      if(card){
        const idx = [...flEl.children].indexOf(card);
        if(idx >= 0 && fx[idx]){ showTipFor(fx[idx], e.clientX, e.clientY); return; }
      }
    }

    const canvas = document.getElementById('layoutCanvas');
    if(canvas && canvas.contains(e.target)){
      const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
      const node = nodes.find(n => n === e.target || n.contains(e.target));
      if(node){
        const idx = nodes.indexOf(node);
        if(idx >= 0 && fx[idx]){ showTipFor(fx[idx], e.clientX, e.clientY); return; }
      }
    }

    tip.style.display = 'none';
  });

  document.addEventListener('mouseleave', () => { tip.style.display = 'none'; });
})();

// === РАСШИРЕНИЕ ОКНА EDIT ДЛЯ ПРИБОРА (СМЕНА МОДЕЛИ/ПРОФИЛЯ И UNIVERSE) ===
(function(){
  const t = setInterval(() => {
    const mod = document.getElementById('maUniversalEditModal');
    if(!mod || document.getElementById('edUpgradeFlag')) return;
    clearInterval(t);

    const flag = document.createElement('span');
    flag.id = 'edUpgradeFlag';
    flag.style.display = 'none';
    mod.appendChild(flag);

    const fBox = mod.querySelector('.mbox > div');
    const bSave = [...mod.querySelectorAll('button')].find(b => b.textContent.includes('Сохранить'));
    if(!fBox || !bSave) return;

    // При каждом открытии редактора прибора добавляем сверху выбор Профиля (модели) и Universe
    const obs = new MutationObserver(() => {
      if(!mod.classList.contains('open')) return;
      if(document.getElementById('edFxProfSel')) return;

      const addrInp = document.getElementById('edFxAddr');
      const nameInp = document.getElementById('edFxName');
      if(!addrInp || !nameInp) return;

      const targetFx = fx.find(item => item.n === nameInp.value && String(item.a) === String(addrInp.value)) || fx.find(item => item.s);
      if(!targetFx) return;

      // Собираем все профили из LIB
      const allProfs = typeof LIB !== 'undefined' ? Object.values(LIB).flat() : [];
      if(allProfs.length){
        const rowP = document.createElement('div');
        rowP.style.cssText = 'display:flex;gap:6px;align-items:center';
        const spP = document.createElement('span');
        spP.style.cssText = 'width:95px;font-size:12px;color:#8e8e93';
        spP.textContent = 'Модель:';
        const selP = document.createElement('select');
        selP.id = 'edFxProfSel';
        selP.className = 'inp';
        selP.style.cssText = 'padding:5px 7px;font-size:12px;flex:1';

        allProfs.forEach(p => {
          const opt = document.createElement('option');
          opt.value = p.id;
          opt.textContent = `${p.name} (${p.ch} ch)`;
          if(p.id === targetFx.p) opt.selected = true;
          selP.appendChild(opt);
        });

        rowP.append(spP, selP);
        nameInp.parentElement.insertAdjacentElement('afterend', rowP);
      }

      // Поле Universe перед DMX-адресом
      if(window.netCfg){
        const rowU = document.createElement('div');
        rowU.style.cssText = 'display:flex;gap:6px;align-items:center';
        const spU = document.createElement('span');
        spU.style.cssText = 'width:95px;font-size:12px;color:#8e8e93';
        spU.textContent = 'Universe:';
        const inpU = document.createElement('input');
        inpU.id = 'edFxUnivInp';
        inpU.type = 'number';
        inpU.min = '0';
        inpU.max = '63';
        inpU.value = window.netCfg.univ ?? 0;
        inpU.className = 'inp';
        inpU.style.cssText = 'padding:5px 7px;font-size:13px;flex:1';

        rowU.append(spU, inpU);
        addrInp.parentElement.insertAdjacentElement('beforebegin', rowU);
      }

      // Сохраняем выбранную модель и Universe при нажатии "Сохранить"
      bSave.addEventListener('click', () => {
        const selP = document.getElementById('edFxProfSel');
        if(selP && selP.value){
          targetFx.p = selP.value;
        }
        const inpU = document.getElementById('edFxUnivInp');
        if(inpU && window.netCfg){
          window.netCfg.univ = Math.max(0, Math.min(63, +inpU.value || 0));
          localStorage.setItem('gd_net_cfg', JSON.stringify(window.netCfg));
          if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'NET', cfg: window.netCfg }));
          }
        }
        if(typeof save === 'function') save();
        if(typeof ui === 'function') ui();
        if(typeof rnd === 'function') rnd();
        if(typeof rndLayout === 'function') rndLayout();
        if(window.renderSidusPatch) window.renderSidusPatch();
      }, { once: true });
    });

    obs.observe(mod, { attributes: true, attributeFilter: ['class'] });
  }, 600);
})();

// === МГНОВЕННОЕ СРАБАТЫВАНИЕ EDIT ПО ТАПУ / КЛИКУ (БЕЗ ОЖИДАНИЯ ОТПУСКАНИЯ) ===
(function(){
  document.addEventListener('pointerdown', e => {
    if(!window.maEditMode) return;
    const editBtn = document.getElementById('maEditBtn');
    if(editBtn && (e.target === editBtn || editBtn.contains(e.target))) return;

    const targetZones = [
      document.getElementById('fl'),
      document.getElementById('layoutCanvas'),
      document.getElementById('cueList'),
      document.getElementById('execBank'),
      document.getElementById('grpList'),
      document.getElementById('sv'),
      document.getElementById('fv')
    ].filter(Boolean);

    const hitZone = targetZones.find(z => z === e.target || z.contains(e.target));
    if(!hitZone) return;

    // Останавливаем перетаскивание Layout View и сразу вызываем click для открытия EDIT
    e.stopImmediatePropagation();
    e.preventDefault();
    const origEl = e.target;
    setTimeout(() => {
      origEl.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true, view: window }));
    }, 0);
  }, true);
})();

// === КНОПКА RDM НАД КЛАВИАТУРОЙ MA2 + МОДАЛЬНОЕ ОКНО СКАНЕРА RDM ===
(function(){
  const t = setInterval(() => {
    const wing = document.getElementById('maWing');
    if(!wing || document.getElementById('btnMaRdm')) return;
    clearInterval(t);

    // 1. Создаём компактную кнопку RDM
    const rdmBtn = document.createElement('button');
    rdmBtn.id = 'btnMaRdm';
    rdmBtn.className = 'b';
    rdmBtn.textContent = '🔍 RDM';
    rdmBtn.title = 'Поиск и настройка приборов по Art-RDM';
    rdmBtn.style.cssText = 'padding:4px 6px;font-size:10px;font-weight:800;text-align:center;border-radius:7px;color:#34c759;border-color:rgba(52,199,89,0.5)';

    const topRow = document.getElementById('maTopRow');
    if(topRow){
      topRow.style.gridTemplateColumns = '1fr auto 1fr';
      topRow.insertBefore(rdmBtn, topRow.children[1]);
    } else {
      rdmBtn.style.width = '100%';
      rdmBtn.style.marginBottom = '4px';
      wing.parentElement.insertBefore(rdmBtn, wing);
    }

    // 2. Создаём модальное окно RDM Discovery, доступное из любого режима
    const mod = document.createElement('div');
    mod.id = 'maRdmModal';
    mod.className = 'modal';
    const box = document.createElement('div');
    box.className = 'mbox';
    box.style.cssText = 'width:520px;max-width:95vw;gap:8px';

    const hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center';
    const title = document.createElement('h2');
    title.style.cssText = 'color:#34c759;font-size:12px';
    title.textContent = '🔍 ART-RDM DISCOVERY & DMX ADDRESSING';

    const actWrap = document.createElement('div');
    actWrap.style.cssText = 'display:flex;gap:6px';
    const rescanBtn = document.createElement('button');
    rescanBtn.className = 'b';
    rescanBtn.textContent = '↻ Сканировать';
    rescanBtn.style.cssText = 'padding:4px 9px;font-size:11px;font-weight:800;color:#34c759';
    const closeBtn = document.createElement('button');
    closeBtn.className = 'b';
    closeBtn.textContent = '✕';
    closeBtn.style.cssText = 'padding:4px 8px;font-size:11px';
    actWrap.append(rescanBtn, closeBtn);
    hdr.append(title, actWrap);

    const statusLbl = document.createElement('div');
    statusLbl.style.cssText = 'font-size:11px;color:#8e8e93';
    statusLbl.textContent = 'Нажмите «Сканировать» для поиска RDM-устройств в сети...';

    const listBox = document.createElement('div');
    listBox.id = 'maRdmListBox';
    listBox.style.cssText = 'display:flex;flex-direction:column;gap:5px;max-height:280px;overflow-y:auto;background:#121216;padding:8px;border-radius:9px;border:1px solid #2c2c34';

    box.append(hdr, statusLbl, listBox);
    mod.appendChild(box);
    document.body.appendChild(mod);

    closeBtn.onclick = () => mod.classList.remove('open');

    function drawRdmModalList(){
      const list = window.rdmFoundList || [];
      listBox.innerHTML = '';
      if(!list.length){
        statusLbl.textContent = 'Ожидание ответов ArtTodData / ArtRdm (проверьте, что Art-Net нода поддерживает RDM)...';
        return;
      }
      statusLbl.textContent = 'Найдено RDM-приборов: ' + list.length;
      list.forEach(dev => {
        const uidFmt = (dev.uid.match(/.{1,4}/g) || [dev.uid]).join(':');
        const row = document.createElement('div');
        row.style.cssText = 'display:grid;grid-template-columns:110px 1fr 105px 54px 76px;gap:6px;align-items:center;background:#1c1c22;padding:5px 7px;border-radius:7px;border:1px solid #2e2e36;font-size:11px';

        const uEl = document.createElement('span');
        uEl.style.cssText = 'font-family:monospace;font-size:10px;color:#5ac8fa';
        uEl.textContent = uidFmt;

        const nEl = document.createElement('span');
        nEl.style.cssText = 'font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        nEl.textContent = dev.label + (dev.ch ? ' (' + dev.ch + 'ch)' : '');

        const aBox = document.createElement('div');
        aBox.style.cssText = 'display:flex;gap:3px;align-items:center';
        const aInp = document.createElement('input');
        aInp.type = 'number'; aInp.min = '1'; aInp.max = '512'; aInp.value = dev.addr;
        aInp.style.cssText = 'width:46px;background:#0b0b0e;color:#34c759;border:1px solid #3a3a45;border-radius:5px;padding:3px;font-size:11px;font-weight:800;text-align:center';
        aInp.onkeydown = e => e.stopPropagation();
        const setB = document.createElement('button');
        setB.className = 'b'; setB.textContent = 'Set';
        setB.style.cssText = 'padding:3px 6px;font-size:10px;font-weight:800';
        setB.onclick = () => {
          if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'RDM_SET_ADDR', uid: dev.uid, addr: +aInp.value || 1, univ: dev.univ }));
          }
        };
        aBox.append(aInp, setB);

        const idB = document.createElement('button');
        idB.className = 'b' + (dev.idOn ? ' act' : '');
        idB.textContent = '💡 ID';
        idB.style.cssText = 'padding:3px 5px;font-size:10px;text-align:center';
        idB.onclick = () => {
          if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'RDM_IDENTIFY', uid: dev.uid, univ: dev.univ }));
          }
        };

        const addB = document.createElement('button');
        addB.className = 'b';
        addB.textContent = '+ В Патч';
        addB.style.cssText = 'padding:3px 6px;font-size:10px;font-weight:800;color:#ff9500;text-align:center';
        addB.onclick = () => {
          const allP = typeof LIB !== 'undefined' ? Object.values(LIB).flat() : [];
          const match = allP.find(p => p.ch === dev.ch) || allP[0] || { id: 'arri_1' };
          fx.push({ id: Date.now(), n: dev.label, a: dev.addr, p: match.id, mode: 'cct', d: 0, cd: 0, c: 5600, t: 0, h: 0, sat: 100, e: 'none', s: 1, lx: 40, ly: 40 });
          save(); ui(); rnd(); rndLayout();
          if(window.renderSidusPatch) window.renderSidusPatch();
        };

        row.append(uEl, nEl, aBox, idB, addB);
        listBox.appendChild(row);
      });
    }

    const triggerScan = () => {
      window.rdmFoundList = [];
      drawRdmModalList();
      if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
        ws.send(JSON.stringify({ type: 'RDM_SCAN', univ: window.netCfg ? window.netCfg.univ : 0 }));
      }
    };

    rdmBtn.onclick = () => { mod.classList.add('open'); triggerScan(); };
    rescanBtn.onclick = triggerScan;

    setInterval(() => {
      if(typeof ws === 'undefined' || !ws || ws._maRdmHooked) return;
      ws._maRdmHooked = true;
      ws.addEventListener('message', ev => {
        try {
          const d = JSON.parse(ev.data);
          if(d.type === 'RDM_LIST'){
            window.rdmFoundList = d.devices || [];
            if(mod.classList.contains('open')) drawRdmModalList();
          }
        } catch(e){}
      });
    }, 300);
  }, 500);
})();

// === ПЕРЕНОС THRU, AT, +, -, BACKSPACE, CLR НИЖЕ ЦИФРОВОГО БЛОКА MA2 ===
(function(){
  const t = setInterval(() => {
    const pad = document.getElementById('maPad');
    if(!pad || pad.children.length < 16 || document.getElementById('maCmdRow')) return;
    clearInterval(t);

    // Собираем все существующие кнопки по их data-k
    const byKey = {};
    [...pad.children].forEach(b => {
      if(b.dataset && b.dataset.k) byKey[b.dataset.k] = b;
    });

    const digits = ['1','2','3','4','5','6','7','8','9','0'];
    const cmds = ['THRU','AT','+','-','⌫','CLR'];

    if(!digits.every(k => byKey[k]) || !cmds.every(k => byKey[k])) return;

    // 1. В самом #maPad оставляем строго 2 ряда по 5 цифр: 1-5 и 6-0
    pad.innerHTML = '';
    pad.style.gridTemplateColumns = 'repeat(5, 1fr)';
    pad.style.gap = '3px';
    digits.forEach(k => {
      const b = byKey[k];
      b.style.padding = '4px 0';
      b.style.fontSize = '11px';
      b.style.fontWeight = '700';
      pad.appendChild(b);
    });

    // 2. Ниже чисел создаём отдельный ряд командных клавиш: THRU | AT | + | - | ⌫ | CLR
    const cmdRow = document.createElement('div');
    cmdRow.id = 'maCmdRow';
    cmdRow.style.cssText = 'display:grid;grid-template-columns:repeat(6, 1fr);gap:3px;margin-top:2px';
    cmds.forEach(k => {
      const b = byKey[k];
      b.style.padding = '4px 2px';
      b.style.fontSize = '10px';
      b.style.fontWeight = '800';
      cmdRow.appendChild(b);
    });

    pad.insertAdjacentElement('afterend', cmdRow);
  }, 350);
})();

// === UI АВТОПОИСКА ART-NET НОД В ОКНЕ НАСТРОЕК СЕТИ (#netBadge) ===
(function(){
  const t = setInterval(() => {
    const badge = document.getElementById('netBadge');
    const ipInp = document.getElementById('inpNetIp');
    const univInp = document.getElementById('inpNetUniv');
    if(!badge || !ipInp || !univInp || document.getElementById('artNodesBox')) return;
    clearInterval(t);

    const mbox = ipInp.closest('.mbox');
    if(!mbox) return;

    const wrap = document.createElement('div');
    wrap.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#121216;border:1px solid #2c2c34;border-radius:9px;padding:7px';

    const top = document.createElement('div');
    top.style.cssText = 'display:flex;justify-content:space-between;align-items:center';
    const lbl = document.createElement('span');
    lbl.style.cssText = 'font-size:10px;font-weight:800;color:#8e8e93';
    lbl.textContent = 'НАЙДЕННЫЕ ART-NET НОДЫ';
    const scanB = document.createElement('button');
    scanB.className = 'b';
    scanB.textContent = '🔍 Найти ноды';
    scanB.style.cssText = 'padding:3px 8px;font-size:10px;font-weight:800;color:#5ac8fa';
    top.append(lbl, scanB);

    const listBox = document.createElement('div');
    listBox.id = 'artNodesBox';
    listBox.style.cssText = 'display:flex;flex-direction:column;gap:4px;max-height:110px;overflow-y:auto';
    listBox.innerHTML = '<span style="font-size:11px;color:#636366">Нажмите «Найти ноды» для сканирования сети...</span>';

    wrap.append(top, listBox);
    mbox.insertBefore(wrap, mbox.lastElementChild);

    window.foundArtNodes = [];

    function drawArtNodes(){
      const list = window.foundArtNodes || [];
      listBox.innerHTML = '';
      if(!list.length){
        listBox.innerHTML = '<span style="font-size:11px;color:#8e8e93">Ноды пока не ответили (проверьте подсеть Wi-Fi/Ethernet)...</span>';
        return;
      }
      list.forEach(n => {
        const row = document.createElement('button');
        row.className = 'b';
        row.style.cssText = 'padding:5px 8px;font-size:11px;display:flex;justify-content:space-between;align-items:center;border-radius:7px';
        row.innerHTML = `<span style="font-weight:800;color:#fff">${n.name}</span><span style="font-family:monospace;color:#34c759;font-weight:700">${n.ip} • U${n.univ}</span>`;
        row.onclick = () => {
          ipInp.value = n.ip;
          univInp.value = n.univ;
          const artBtn = document.getElementById('btnProtoArt');
          if(artBtn) artBtn.click();
        };
        listBox.appendChild(row);
      });
    }

    const requestPoll = () => {
      listBox.innerHTML = '<span style="font-size:11px;color:#5ac8fa">Сканирование сети (ArtPoll)...</span>';
      if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
        ws.send(JSON.stringify({ type: 'ART_POLL' }));
      }
    };

    scanB.onclick = requestPoll;
    badge.addEventListener('click', () => setTimeout(requestPoll, 50));

    setInterval(() => {
      if(typeof ws === 'undefined' || !ws || ws._artPollHooked) return;
      ws._artPollHooked = true;
      ws.addEventListener('message', ev => {
        try {
          const d = JSON.parse(ev.data);
          if(d.type === 'ART_NODES'){
            window.foundArtNodes = d.nodes || [];
            drawArtNodes();
          }
        } catch(e){}
      });
    }, 300);
  }, 400);
})();


// === ЭТАЛОННЫЙ ДВИЖОК FX (ОТ «ПАМ-ПАМ» НА 1% ДО «СТРОБ» НА 100%) ===
(function(){
  const t = setInterval(() => {
    const fxBox = document.getElementById('fxBox');
    const slSpd = document.getElementById('spd');
    const slFad = document.getElementById('fad');
    const lblSpd = document.getElementById('sv');
    const lblFad = document.getElementById('fv');
    if(!fxBox || !slSpd || !slFad || document.getElementById('fxWaveBtn')) return;
    clearInterval(t);

    // 1. Добавляем новые режимы FX
    [
      { id: 'fxWaveBtn', code: 'chase',   label: 'Волна ➔' },
      { id: 'fxRevBtn',  code: 'rev',     label: 'Реверс ⬅' },
      { id: 'fxBncBtn',  code: 'bounce',  label: 'Пинг-Понг' },
      { id: 'fxChsBtn',  code: 'chaos',   label: 'Хаос 🎲' },
      { id: 'fxRnbBtn',  code: 'rainbow', label: 'Радуга 🌈' },
      { id: 'fxStrBtn',  code: 'strobe',  label: 'Стробо ⚡' }
    ].forEach(item => {
      const b = document.createElement('button');
      b.id = item.id; b.className = 'b fx'; b.dataset.fx = item.code; b.textContent = item.label;
      b.style.cssText = 'padding:3px 4px;font-size:10px;font-weight:700;min-height:22px;border-radius:6px';
      fxBox.appendChild(b);
    });

    // 2. Ползунки Мин (Low) и Макс (High)
    window.fxMinPct = +(localStorage.getItem('gd_fx_min') ?? 15);
    window.fxMaxPct = +(localStorage.getItem('gd_fx_max') ?? 100);

    const limitsRow = document.createElement('div');
    limitsRow.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:6px;margin-top:2px';
    limitsRow.innerHTML = '<div class="cg"><div class="ch"><span>Мин (Low)</span><span id="fxMinVal" style="color:#5ac8fa">' + window.fxMinPct + '%</span></div><input type="range" id="fxMinInp" min="0" max="100" value="' + window.fxMinPct + '"></div><div class="cg"><div class="ch"><span>Макс (High)</span><span id="fxMaxVal" style="color:#ff9500">' + window.fxMaxPct + '%</span></div><input type="range" id="fxMaxInp" min="0" max="100" value="' + window.fxMaxPct + '"></div>';
    slFad.parentElement.insertAdjacentElement('afterend', limitsRow);

    const minInp = document.getElementById('fxMinInp');
    const maxInp = document.getElementById('fxMaxInp');
    minInp.oninput = e => {
      window.fxMinPct = Math.min(+maxInp.value, +e.target.value);
      minInp.value = window.fxMinPct;
      document.getElementById('fxMinVal').textContent = window.fxMinPct + '%';
      localStorage.setItem('gd_fx_min', window.fxMinPct);
    };
    maxInp.oninput = e => {
      window.fxMaxPct = Math.max(+minInp.value, +e.target.value);
      maxInp.value = window.fxMaxPct;
      document.getElementById('fxMaxVal').textContent = window.fxMaxPct + '%';
      localStorage.setItem('gd_fx_max', window.fxMaxPct);
    };

    slSpd.addEventListener('input', () => { if(lblSpd) lblSpd.textContent = slSpd.value + '%'; });
    slFad.addEventListener('input', () => { if(lblFad) lblFad.textContent = ((+slFad.value || 0) / 10).toFixed(1) + 's'; });

    // 3. Единый фазовый аккумулятор: 1% = 0.65 Гц ("пам... пам..."), 100% = 18 Гц ("строб")
    let phase = 0;
    let lastTs = performance.now();
    const chaosState = new Map();

    setInterval(() => {
      const now = performance.now();
      const dt = Math.min(0.1, (now - lastTs) / 1000);
      lastTs = now;

      if(+(document.getElementById('spd')?.value ?? 50) === 0) return; const spdPct = Math.max(1, Math.min(100, +(document.getElementById('spd')?.value || 50)));
      const normSpd = (spdPct - 1) / 99;
      const rate = 0.65 + Math.pow(normSpd, 1.8) * 17.35; // от 0.65 шага/сек до 18 шагов/сек
      phase += dt * rate;

      if(typeof fx === 'undefined' || !Array.isArray(fx)) return;
      const activeFx = fx.filter(f => f.e && f.e !== 'none');
      if(!activeFx.length) return;

      const fadeSec = (+(document.getElementById('fad')?.value || 2)) / 10;
      const low = (window.fxMinPct ?? 15) / 100;
      const high = (window.fxMaxPct ?? 100) / 100;
      const span = Math.max(0, high - low);

      const ch = {};
      const masterM = typeof m === 'number' ? m / 100 : 1;
      const isBo = typeof bo !== 'undefined' && bo;
      const nodes = typeof layoutCanvas !== 'undefined' ? [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox') : [];

      const groupsByEff = {};
      activeFx.forEach(item => { (groupsByEff[item.e] = groupsByEff[item.e] || []).push(item); });
      Object.values(groupsByEff).forEach(arr => arr.sort((a, b) => (a.selOrder || 9999) - (b.selOrder || 9999)));

      fx.forEach((f, idx) => {
        if(!f.e || f.e === 'none') return;
        const grp = groupsByEff[f.e] || [f];
        const n = Math.max(1, grp.length);
        const i = Math.max(0, grp.indexOf(f));

        let norm = 1.0, hueOvr = null, copBlue = null;

        if(f.e === 'chase' || f.e === 'rev' || f.e === 'bounce'){
          let pos = phase % n;
          if(f.e === 'rev') pos = (n - 1) - pos;
          if(f.e === 'bounce'){
            const spn = Math.max(1, n - 1);
            const cyc = phase % (spn * 2);
            pos = cyc <= spn ? cyc : (spn * 2 - cyc);
          }
          let dist = Math.abs(i - pos);
          if(f.e !== 'bounce') dist = Math.min(dist, n - dist);
          norm = fadeSec <= 0.05 ? (dist < 0.48 ? 1.0 : 0.0) : Math.exp(-(dist * dist) / Math.pow(0.32 + fadeSec * 0.5, 2));
        } else if(f.e === 'pls'){
          norm = 0.5 + 0.5 * Math.sin(phase * Math.PI * 2 + (i * 0.6));
        } else if(f.e === 'strobe'){
          const p = phase % 1;
          norm = fadeSec <= 0.05 ? (p < 0.35 ? 1.0 : 0.0) : (0.5 + 0.5 * Math.cos(p * Math.PI * 2));
        } else if(f.e === 'rainbow'){
          hueOvr = Math.round(((phase * 90) + (i * (360 / n))) % 360);
          norm = 1.0;
        } else if(f.e === 'chaos' || f.e === 'fire' || f.e === 'tv' || f.e === 'pap'){
          const tick = Math.floor(phase);
          const sub = phase % 1;
          const key = f.id + '_' + f.e;
          let st = chaosState.get(key);
          if(!st || st.tick !== tick){
            const prev = st ? st.cur : 0.5;
            let nxt = Math.random();
            if(f.e === 'pap') nxt = Math.random() > 0.75 ? 1.0 : 0.0;
            if(f.e === 'fire') nxt = 0.45 + Math.random() * 0.55;
            st = { tick, prev, nxt, cur: prev };
            chaosState.set(key, st);
          }
          const k = (fadeSec <= 0.05 || f.e === 'pap') ? 1.0 : Math.min(1, sub / Math.min(1, fadeSec * 0.5 + 0.08));
          st.cur = st.prev + (st.nxt - st.prev) * k;
          norm = st.cur;
        } else if(f.e === 'cop'){
          copBlue = Math.sin(phase * Math.PI * 2) > 0;
          norm = 1.0;
        }

        const mult = low + span * Math.max(0, Math.min(1, norm));
        const baseDim = f.d > 0 ? f.d : 100;
        const outPct = isBo ? 0 : Math.round(baseDim * mult);
        const d = Math.round((outPct / 100) * masterM * 255);

        const nd = nodes[idx];
        if(nd && (typeof dragging === 'undefined' || !dragging)){
          nd.style.opacity = String(Math.max(0.16, outPct / 100));
          if(copBlue !== null && nd.firstElementChild){
            const cHex = copBlue ? '#007aff' : '#ff3b30';
            nd.firstElementChild.style.background = cHex;
            nd.style.boxShadow = '0 0 18px ' + cHex;
          } else if(hueOvr !== null && nd.firstElementChild){
            nd.firstElementChild.style.background = 'hsl(' + hueOvr + ', 100%, 50%)';
            nd.style.boxShadow = '0 0 16px hsl(' + hueOvr + ', 100%, 50%)';
          }
        }

        const pr = typeof getProf === 'function' ? getProf(f.p) : { ch: 8, minK: 1500, maxK: 20000 };
        const useHsi = copBlue !== null || hueOvr !== null || f.mode === 'hsi';
        const hue = copBlue !== null ? (copBlue ? 220 : 0) : (hueOvr !== null ? hueOvr : (f.h || 0));
        const sat = (copBlue !== null || hueOvr !== null) ? 100 : (f.sat ?? 100);
        const [r, g, b] = useHsi && typeof hsiRgb === 'function' ? hsiRgb(hue, sat) : (typeof cctRgb === 'function' ? cctRgb(f.c || 5600) : [255,255,255]);
        const c = Math.min(pr.maxK || 20000, Math.max(pr.minK || 1500, f.c || 5600));
        const cb = (pr.maxK > pr.minK) ? Math.round(((c - pr.minK) / (pr.maxK - pr.minK)) * 255) : 0;
        const tb = (f.t || 0) === 0 ? 132 : Math.round((((f.t || 0) + 100) / 200) * 255);
        const xf = useHsi ? 255 : 0;
        const wV = useHsi ? 0 : 255;

        if(['arri_1','arri_spx','ap_600c','nan_pavo','nan_evoke','lb_mat','lb_gem'].includes(f.p) || (f.p.startsWith('ast_m_') && (!f.p.includes('cct') && !f.p.includes('dim')))){
          ch[f.a] = d; ch[f.a+1] = cb; ch[f.a+2] = tb; ch[f.a+3] = xf; ch[f.a+4] = r; ch[f.a+5] = g; ch[f.a+6] = b; ch[f.a+7] = wV;
        } else if(['arri_2','ap_s3','nan_forza'].includes(f.p)){
          ch[f.a] = d; ch[f.a+1] = cb; ch[f.a+2] = tb;
        } else {
          ch[f.a] = d;
        }
      });

      if(typeof ws !== 'undefined' && ws && ws.readyState === 1 && Object.keys(ch).length > 0){
        ws.send(JSON.stringify({ type: 'SET', ch }));
      }
    }, 25);
  }, 400);
})();

// === ПОРЯДОК ВЫБОРА ПРИБОРОВ (SELECTION ORDER: 1, 2, 3...) ДЛЯ FX ===
(function(){
  window.selQueue = [];

  function syncSelectionOrder(){
    if(typeof fx === 'undefined' || !Array.isArray(fx)) return;
    window.selQueue = window.selQueue.filter(id => fx.some(f => f.id === id && f.s));
    fx.forEach(f => {
      if(f.s && !window.selQueue.includes(f.id)) window.selQueue.push(f.id);
    });
    fx.forEach(f => {
      const pos = window.selQueue.indexOf(f.id);
      f.selOrder = pos >= 0 ? (pos + 1) : 9999;
    });
  }

  const tWing = setInterval(() => {
    const wing = document.getElementById('maWing');
    if(!wing || wing._orderHooked) return;
    wing._orderHooked = true;
    clearInterval(tWing);

    wing.addEventListener('click', e => {
      const btn = e.target.closest('button');
      if(!btn || btn.dataset.k !== 'PLEASE') return;
      const cmdEl = document.getElementById('maCmd');
      if(!cmdEl) return;
      const raw = cmdEl.textContent.replace(/^CMD:\s*/, '').replace(/_$/, '').trim();
      if(!raw) return;

      const [selP] = raw.split('AT');
      if(selP){
        const orderedIds = [];
        let md = '+';
        selP.split(/([+-])/).forEach(tok => {
          if(tok === '+' || tok === '-'){ md = tok; return; }
          if(!tok) return;
          if(tok.includes('THRU')){
            const [a, z] = tok.split('THRU').map(Number);
            if(a && z){
              const step = a <= z ? 1 : -1;
              for(let i = a; step > 0 ? i <= z : i >= z; i += step){
                const fObj = fx[i - 1];
                if(!fObj) continue;
                if(md === '+'){ if(!orderedIds.includes(fObj.id)) orderedIds.push(fObj.id); }
                else { const rm = orderedIds.indexOf(fObj.id); if(rm >= 0) orderedIds.splice(rm, 1); }
              }
            }
          } else {
            const fObj = fx[Number(tok) - 1];
            if(fObj){
              if(md === '+'){ if(!orderedIds.includes(fObj.id)) orderedIds.push(fObj.id); }
              else { const rm = orderedIds.indexOf(fObj.id); if(rm >= 0) orderedIds.splice(rm, 1); }
            }
          }
        });
        if(orderedIds.length) window.selQueue = orderedIds;
      }
      setTimeout(syncSelectionOrder, 10);
    }, true);
  }, 300);

  setInterval(() => {
    syncSelectionOrder();
    const canvas = document.getElementById('layoutCanvas');
    if(!canvas || (typeof dragging !== 'undefined' && dragging)) return;
    const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
    const multiCount = window.selQueue.length;

    fx.forEach((f, i) => {
      const nd = nodes[i];
      if(!nd) return;
      let badge = nd.querySelector('.ma-sel-ord');
      if(f.s && multiCount > 1 && f.selOrder < 9999){
        if(!badge){
          badge = document.createElement('span');
          badge.className = 'ma-sel-ord';
          badge.style.cssText = 'position:absolute;top:-6px;right:-6px;background:#ff9500;color:#000;font-size:9px;font-weight:900;min-width:15px;height:15px;line-height:15px;border-radius:8px;padding:0 3px;text-align:center;box-shadow:0 1px 4px rgba(0,0,0,.8);pointer-events:none;z-index:10';
          nd.appendChild(badge);
        }
        badge.textContent = String(f.selOrder);
      } else if(badge){
        badge.remove();
      }
    });
  }, 70);
})();

// === СКРЫТИЕ КНОПКИ "+ ПРИБОР" В ЛЕВОЙ ПАНЕЛИ (ОСТАЁТСЯ ТОЛЬКО В PATCH) ===
(function(){
  const st = document.createElement('style');
  st.textContent = '#btnAdd { display: none !important; }';
  document.head.appendChild(st);
})();

// === РЕЖИМЫ КАК В SIDUS LINK PRO: LIVE (ВЫСТУПЛЕНИЕ) И EDIT (РЕДАКТИРОВАНИЕ) ===
(function(){
  const t = setInterval(() => {
    const modeBar = document.getElementById('sidusModeSwitch');
    const layoutCanvas = document.getElementById('layoutCanvas');
    if(!modeBar || !layoutCanvas || document.getElementById('btnModeLive')) return;
    clearInterval(t);

    window.sidusLockMode = localStorage.getItem('gd_sidus_mode') || 'edit';

    // 1. Добавляем кнопку 🔒 LIVE в переключатель режимов (LIVE | SET | PATCH)
    modeBar.style.gridTemplateColumns = '1fr 1fr 1fr';
    const btnSet = document.getElementById('btnModeSet');
    const btnPatch = document.getElementById('btnModePatch');
    if(btnSet) btnSet.textContent = '✏️ EDIT';

    const btnLive = document.createElement('button');
    btnLive.id = 'btnModeLive';
    btnLive.className = 'b';
    btnLive.textContent = '🔒 LIVE';
    btnLive.style.cssText = 'padding:6px 4px;font-size:11px;font-weight:900;text-align:center';
    modeBar.prepend(btnLive);

    // 2. CSS-блокировка перетаскивания и скрытие кнопок записи в режиме LIVE
    const st = document.createElement('style');
    st.textContent = `
      body.sidus-live #btnRecCue,
      body.sidus-live #btnUpdCue,
      body.sidus-live #btnClearCues,
      body.sidus-live #btnNewGrp,
      body.sidus-live #btnArrCircle,
      body.sidus-live #btnArrLine,
      body.sidus-live #btnArrSquare,
      body.sidus-live #btnArrHoriz,
      body.sidus-live #btnArrVert,
      body.sidus-live #btnArrRand,
      body.sidus-live #btnAutoArrange,
      body.sidus-live #cueList button:last-child {
        display: none !important;
      }
      body.sidus-live #layoutCanvas > div:not(#marqueeBox) {
        cursor: pointer !important;
      }
    `;
    document.head.appendChild(st);

    // 3. Перехватываем попытку перетащить прибор на плане в режиме LIVE (оставляем только мгновенный выбор)
    layoutCanvas.addEventListener('pointerdown', e => {
      if(window.sidusLockMode !== 'live') return;
      if(window.maEditMode || window.maDeleteMode) return;
      const nodes = [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox');
      const node = nodes.find(n => n === e.target || n.contains(e.target));
      if(!node) return;
      const idx = nodes.indexOf(node);
      if(idx >= 0 && fx[idx]){
        e.stopImmediatePropagation();
        e.preventDefault();
        if(window.multiSelectMode) fx[idx].s = !fx[idx].s;
        else { fx.forEach(x => x.s = 0); fx[idx].s = 1; }
        save(); ui(); rnd(); rndLayout();
      }
    }, true);

    // Блокируем mousedown/touchstart перетаскивания в режиме LIVE
    ['mousedown', 'touchstart'].forEach(evName => {
      layoutCanvas.addEventListener(evName, e => {
        if(window.sidusLockMode !== 'live') return;
        const nodes = [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox');
        if(nodes.some(n => n === e.target || n.contains(e.target))){
          e.stopImmediatePropagation();
        }
      }, true);
    });

    // Блокируем перезапись пустых слотов EXEC в режиме LIVE (разрешён только запуск уже записанных)
    const execBank = document.getElementById('execBank');
    if(execBank){
      execBank.addEventListener('click', e => {
        if(window.sidusLockMode !== 'live') return;
        const btn = e.target.closest('button');
        if(!btn) return;
        const idx = [...execBank.children].indexOf(btn);
        if(idx >= 0 && (!window.execSlots || !window.execSlots[idx])){
          e.stopImmediatePropagation();
          e.preventDefault();
        }
      }, true);
    }

    window.applySidusMode = function(mode){
      window.sidusLockMode = mode;
      localStorage.setItem('gd_sidus_mode', mode);
      const isLive = mode === 'live';
      document.body.classList.toggle('sidus-live', isLive);

      btnLive.classList.toggle('act', isLive);
      btnLive.style.backgroundColor = isLive ? '#34c759' : '';
      btnLive.style.color = isLive ? '#000' : '#fff';

      if(btnSet){
        btnSet.classList.toggle('act', mode === 'edit');
        btnSet.style.backgroundColor = '';
        btnSet.style.color = '';
      }

      // Если включили LIVE из режима PATCH — возвращаем на экран площадки SET
      if(isLive && btnPatch && btnPatch.classList.contains('act') && btnSet){
        btnSet.click();
        btnLive.classList.add('act');
        btnLive.style.backgroundColor = '#34c759';
        btnLive.style.color = '#000';
        btnSet.classList.remove('act');
      }
    };

    btnLive.onclick = () => window.applySidusMode('live');
    if(btnSet){
      const origSet = btnSet.onclick;
      btnSet.onclick = () => {
        if(origSet) origSet();
        window.applySidusMode('edit');
      };
    }

    window.applySidusMode(window.sidusLockMode);
  }, 450);
})();



// === РЕАЛИСТИЧНОЕ ОТОБРАЖЕНИЕ КОРПУСОВ ПРИБОРОВ НА LAYOUT VIEW + ЖИВЫЕ ЭФФЕКТЫ ===
(function(){
  const t = setInterval(() => {
    const canvas = document.getElementById('layoutCanvas');
    if(!canvas || !window.rndLayout) return;
    clearInterval(t);

    function detectShape(f){
      const id = (f.p || '').toLowerCase();
      const nm = (f.n || '').toLowerCase();
      if(id.startsWith('ast_') || id.includes('pavo') || id.includes('px') || nm.includes('titan') || nm.includes('tube') || nm.includes('helios')) return 'tube';
      if(id.startsWith('bl_') || nm.includes('blind') || nm.includes('блайндер')) return 'blinder';
      if(id.includes('forza') || id.includes('evoke') || id.includes('300x') || id.includes('600c') || id.includes('ap_s') || nm.includes('storm') || nm.includes('forza') || nm.includes('fresnel')) return 'spot';
      return 'panel';
    }

    function buildFixtureVisual(f, shape, glow, isOn){
      const coreGlow = isOn ? glow : 'rgba(55,55,65,0.45)';
      const outerHalo = isOn ? `0 0 ${Math.max(8, Math.round(f.d / 3.5))}px ${glow}` : 'none';

      if(shape === 'tube'){
        const vert = !!f.rot90;
        if(vert){
          return `<div class="fx-emitter" style="position:relative;width:16px;height:66px;margin:0 auto 4px;background:#16161a;border:1.5px solid #484852;border-radius:8px;padding:4px 2px;display:flex;flex-direction:column;justify-content:center;box-shadow:inset 0 0 4px #000">
            <div class="fx-bulb" style="width:100%;height:100%;border-radius:5px;background:${coreGlow};box-shadow:${outerHalo};transition:background 0.05s"></div>
          </div>`;
        }
        return `<div class="fx-emitter" style="position:relative;width:96px;height:16px;margin:2px auto 5px;background:#16161a;border:1.5px solid #484852;border-radius:8px;padding:2px 5px;display:flex;align-items:center;box-shadow:inset 0 0 4px #000">
          <div class="fx-bulb" style="width:100%;height:100%;border-radius:5px;background:${coreGlow};box-shadow:${outerHalo};transition:background 0.05s"></div>
        </div>`;
      }

      if(shape === 'spot'){
        return `<div class="fx-emitter" style="position:relative;width:44px;height:44px;margin:0 auto 4px;background:radial-gradient(circle,#2c2c34 55%,#141418 100%);border:2px solid #52525e;border-radius:50%;display:flex;align-items:center;justify-content:center;box-shadow:0 2px 6px rgba(0,0,0,0.8)">
          <div style="position:absolute;inset:4px;border-radius:50%;border:1px dashed rgba(255,255,255,0.18)"></div>
          <div class="fx-bulb" style="width:28px;height:28px;border-radius:50%;background:${coreGlow};box-shadow:${outerHalo};transition:background 0.05s"></div>
        </div>`;
      }

      if(shape === 'blinder'){
        const cells = f.p === 'bl_6' ? 6 : (f.p === 'bl_4' ? 4 : 2);
        const cols = cells >= 4 ? (cells / 2) : 2;
        let bulbs = '';
        for(let k = 0; k < cells; k++){
          bulbs += `<div class="fx-bulb" style="width:14px;height:14px;border-radius:50%;background:${coreGlow};box-shadow:${outerHalo};border:1px solid rgba(255,255,255,0.2)"></div>`;
        }
        return `<div class="fx-emitter" style="display:grid;grid-template-columns:repeat(${cols},1fr);gap:3px;width:fit-content;margin:0 auto 4px;padding:4px 6px;background:#141418;border:1.5px solid #484852;border-radius:6px">${bulbs}</div>`;
      }

      // LED Panel (SkyPanel / LiteMat / Gemini) с П-образной лирой
      return `<div class="fx-emitter" style="position:relative;width:68px;height:36px;margin:0 auto 4px;background:#18181e;border:2px solid #52525e;border-radius:6px;padding:3px;box-shadow:0 2px 5px rgba(0,0,0,0.75)">
        <div style="position:absolute;left:-5px;right:-5px;top:4px;bottom:-3px;border:1.5px solid #63636e;border-top:none;border-radius:0 0 7px 7px;pointer-events:none"></div>
        <div class="fx-bulb" style="width:100%;height:100%;border-radius:3px;background:${coreGlow};box-shadow:${outerHalo};transition:background 0.05s"></div>
      </div>`;
    }

    const baseRndLayout = window.rndLayout;
    window.rndLayout = function(){
      baseRndLayout();
      const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');

      fx.forEach((f, idx) => {
        const node = nodes[idx];
        if(!node) return;
        const shape = detectShape(f);
        const [r, g, b] = f.mode === 'hsi' && typeof hsiRgb === 'function'
          ? hsiRgb(f.h || 0, f.sat ?? 100)
          : (typeof cctRgb === 'function' ? cctRgb(f.c || 5600) : [255,255,255]);
        const glow = `rgba(${Math.round(r)},${Math.round(g)},${Math.round(b)},${0.45 + (f.d / 100) * 0.55})`;
        const isOn = f.d > 0 && !(typeof bo !== 'undefined' && bo);

        node.style.background = 'rgba(24,24,30,0.88)';
        node.style.backdropFilter = 'blur(4px)';
        node.style.padding = '6px 7px';
        node.style.borderRadius = '11px';
        node.style.width = shape === 'tube' ? (f.rot90 ? '64px' : '116px') : (shape === 'spot' ? '82px' : '94px');

        node.innerHTML = `
          ${buildFixtureVisual(f, shape, glow, isOn)}
          <div style="font-size:10px;font-weight:800;color:#f2f2f7;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;pointer-events:none">${f.n}</div>
          <div style="font-size:9px;color:#aeaeb2;pointer-events:none">${f.d}% • ${f.mode === 'hsi' ? (f.h + '°') : (f.c + 'K')}</div>
        `;

        // Правый клик по трубке поворачивает её (горизонтально / вертикально)
        if(shape === 'tube'){
          node.oncontextmenu = e => {
            e.preventDefault();
            f.rot90 = !f.rot90;
            if(typeof save === 'function') save();
            window.rndLayout();
          };
        }
      });
    };

    // Синхронизируем динамические эффекты (Радуга, Полиция, Волна, Огонь) напрямую с колбами приборов (.fx-bulb)
    setInterval(() => {
      if(typeof fx === 'undefined' || !Array.isArray(fx)) return;
      const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
      fx.forEach((f, idx) => {
        const nd = nodes[idx];
        if(!nd) return;
        const bulbs = nd.querySelectorAll('.fx-bulb');
        if(!bulbs.length) return;

        // Если активен эффект FX, синхронизируем цвет колбы с внешним свечением карточки
        if(f.e && f.e !== 'none'){
          const sh = nd.style.boxShadow;
          const mCol = sh && sh.match(/(rgba?\([^)]+\)|hsl\([^)]+\)|#[0-9a-fA-F]{3,8})/);
          if(mCol && mCol[1]){
            bulbs.forEach(bEl => {
              bEl.style.background = mCol[1];
              bEl.style.boxShadow = `0 0 12px ${mCol[1]}`;
            });
          }
        }
      });
    }, 35);

    window.rndLayout();
  }, 450);
})();


// === ЧИСТЫЙ LAYOUT VIEW (БЕЗ ФЕРМ) + ПОРЯДОК ВЫБОРА (1, 2, 3...) ===
(function(){
  localStorage.removeItem('gd_trusses');
  const t = setInterval(() => {
    const canvas = document.getElementById('layoutCanvas');
    if(!canvas || !window.rndLayout) return;
    clearInterval(t);

    const st = document.createElement('style');
    st.textContent = '#layoutCanvas > div:not(#marqueeBox) { padding: 4px 6px !important; border-radius: 9px !important; }';
    document.head.appendChild(st);

    const prevRndLayout = window.rndLayout;
    window.rndLayout = function(){
      prevRndLayout();
      const sc = (window.layoutScale || 1) * 0.85;
      const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
      const multiCount = Array.isArray(window.selQueue) ? window.selQueue.length : 0;

      fx.forEach((f, idx) => {
        const nd = nodes[idx];
        if(!nd) return;
        nd.style.transform = `scale(${sc})`;
        nd.style.transformOrigin = 'center center';

        let badge = nd.querySelector('.ma-sel-ord');
        if(f.s && multiCount > 1 && f.selOrder && f.selOrder < 9999){
          if(!badge){
            badge = document.createElement('span');
            badge.className = 'ma-sel-ord';
            badge.style.cssText = 'position:absolute;top:-7px;right:-7px;background:#ff9500;color:#000;font-size:10px;font-weight:900;min-width:16px;height:16px;line-height:16px;border-radius:8px;padding:0 4px;text-align:center;box-shadow:0 2px 5px rgba(0,0,0,.9);pointer-events:none;z-index:30';
            nd.appendChild(badge);
          }
          badge.textContent = String(f.selOrder);
        } else if(badge){
          badge.remove();
        }
      });
    };

    window.rndLayout();
  }, 450);
})();

// === СКОРОСТЬ 0% = ПРИБОРЫ РОВНО ГОРЯТ (ПАУЗА ЭФФЕКТА) ===
(function(){
  const t = setInterval(() => {
    const slSpd = document.getElementById('spd');
    const lblSpd = document.getElementById('sv');
    if(!slSpd) return;
    clearInterval(t);

    slSpd.min = '0';

    slSpd.addEventListener('input', () => {
      const v = Math.max(0, Math.min(100, +slSpd.value));
      if(lblSpd) lblSpd.textContent = v === 0 ? '0% (Стоп)' : (v + '%');
    });

    // На 0% удерживаем ровное свечение приборов без мерцания и сдвига
    setInterval(() => {
      const spdVal = +(document.getElementById('spd')?.value ?? 50);
      if(spdVal !== 0 || typeof fx === 'undefined' || !Array.isArray(fx)) return;

      const activeFx = fx.filter(f => f.e && f.e !== 'none');
      if(!activeFx.length) return;

      const ch = {};
      const masterM = typeof m === 'number' ? m / 100 : 1;
      const isBo = typeof bo !== 'undefined' && bo;
      const nodes = typeof layoutCanvas !== 'undefined' ? [...layoutCanvas.children].filter(el => el.id !== 'marqueeBox') : [];

      fx.forEach((f, idx) => {
        if(!f.e || f.e === 'none') return;
        const baseDim = f.d > 0 ? f.d : 100;
        const outPct = isBo ? 0 : baseDim;
        const d = Math.round((outPct / 100) * masterM * 255);

        const nd = nodes[idx];
        if(nd) nd.style.opacity = '1';

        const pr = typeof getProf === 'function' ? getProf(f.p) : { ch: 8, minK: 1500, maxK: 20000 };
        const useHsi = f.mode === 'hsi';
        const [r, g, b] = useHsi && typeof hsiRgb === 'function' ? hsiRgb(f.h || 0, f.sat ?? 100) : (typeof cctRgb === 'function' ? cctRgb(f.c || 5600) : [255,255,255]);
        const c = Math.min(pr.maxK || 20000, Math.max(pr.minK || 1500, f.c || 5600));
        const cb = (pr.maxK > pr.minK) ? Math.round(((c - pr.minK) / (pr.maxK - pr.minK)) * 255) : 0;
        const tb = (f.t || 0) === 0 ? 132 : Math.round((((f.t || 0) + 100) / 200) * 255);
        const xf = useHsi ? 255 : 0;
        const wV = useHsi ? 0 : 255;

        if(['arri_1','arri_spx','ap_600c','nan_pavo','nan_evoke','lb_mat','lb_gem'].includes(f.p) || (f.p.startsWith('ast_m_') && (!f.p.includes('cct') && !f.p.includes('dim')))){
          ch[f.a] = d; ch[f.a+1] = cb; ch[f.a+2] = tb; ch[f.a+3] = xf; ch[f.a+4] = r; ch[f.a+5] = g; ch[f.a+6] = b; ch[f.a+7] = wV;
        } else if(['arri_2','ap_s3','nan_forza'].includes(f.p)){
          ch[f.a] = d; ch[f.a+1] = cb; ch[f.a+2] = tb;
        } else {
          ch[f.a] = d;
        }
      });

      if(typeof ws !== 'undefined' && ws && ws.readyState === 1 && Object.keys(ch).length > 0){
        ws.send(JSON.stringify({ type: 'SET', ch }));
      }
    }, 33);
  }, 450);
})();


// === КОМПАКТНЫЕ КНОПКИ РЕЖИМОВ: LIVE | EDIT | PATCH ===
(function(){
  const st = document.createElement('style');
  st.textContent = `
    #sidusModeSwitch {
      padding: 2px !important;
      gap: 3px !important;
      border-radius: 7px !important;
    }
    #sidusModeSwitch .b {
      padding: 3px 4px !important;
      font-size: 9.5px !important;
      min-height: 22px !important;
      height: 22px !important;
      border-radius: 5px !important;
      line-height: 1 !important;
      display: inline-flex !important;
      align-items: center !important;
      justify-content: center !important;
    }
  `;
  document.head.appendChild(st);
})();

// === ПЕРЕНОС ART-NET И MIDI/AKAI ПОД КНОПКУ RDM НАД КЛАВИАТУРОЙ MA2 ===
(function(){
  const t = setInterval(() => {
    const wing = document.getElementById('maWing');
    const net = document.getElementById('netBadge');
    const midi = document.getElementById('midiBadge');
    const topCenter = document.getElementById('topCenterBadges');
    if(!wing || !net || !midi) return;
    clearInterval(t);
    if(document.getElementById('maConnRow')) return;

    // Создаём компактную строку подключений прямо между верхним рядом (Голос/RDM/Backup) и клавиатурой MA2
    const connRow = document.createElement('div');
    connRow.id = 'maConnRow';
    connRow.style.cssText = 'display:grid;grid-template-columns:1fr auto;gap:4px;margin-bottom:4px;align-items:stretch';

    [net, midi].forEach(el => {
      el.style.padding = '3px 6px';
      el.style.fontSize = '9.5px';
      el.style.borderRadius = '7px';
      el.style.justifyContent = 'center';
      el.style.minHeight = '22px';
    });

    connRow.append(net, midi);
    wing.parentElement.insertBefore(connRow, wing);

    // Если в верхней шапке остались дополнительные бейджи (например, Akai/BPM), переносим и их или прячем пустой центр
    if(topCenter){
      [...topCenter.children].forEach(extra => {
        extra.style.padding = '3px 6px';
        extra.style.fontSize = '9.5px';
        extra.style.borderRadius = '7px';
        connRow.appendChild(extra);
      });
      connRow.style.gridTemplateColumns = `repeat(${connRow.children.length}, auto)`;
      if(!topCenter.children.length) topCenter.remove();
    }
  }, 550);
})();

// === КОМПАКТНАЯ КНОПКА ГОЛОСОВЫХ КОМАНД В РЯДУ НАД КЛАВИАТУРОЙ MA2 ===
(function(){
  const t = setInterval(() => {
    const topRow = document.getElementById('maTopRow');
    if(!topRow) return;
    clearInterval(t);

    topRow.style.gap = '3px';
    topRow.style.marginBottom = '3px';
    topRow.style.alignItems = 'center';

    const voiceBox = topRow.firstElementChild;
    if(voiceBox){
      voiceBox.style.minHeight = '22px';
      voiceBox.style.height = '22px';
      voiceBox.style.padding = '0';
      const vBtn = voiceBox.tagName === 'BUTTON' ? voiceBox : voiceBox.querySelector('button');
      if(vBtn){
        vBtn.style.padding = '3px 6px';
        vBtn.style.fontSize = '9.5px';
        vBtn.style.minHeight = '22px';
        vBtn.style.height = '22px';
        vBtn.style.lineHeight = '1';
        vBtn.style.borderRadius = '6px';
        // Если текст слишком длинный, делаем лаконичным
        if(vBtn.textContent.length > 10){
          vBtn.textContent = '🎤 Голос';
        }
      }
    }

    // Выравниваем все кнопки в #maTopRow под единую высоту 22px
    topRow.querySelectorAll('button').forEach(b => {
      b.style.minHeight = '22px';
      b.style.height = '22px';
      b.style.padding = '3px 6px';
      b.style.fontSize = '9.5px';
      b.style.lineHeight = '1';
      b.style.borderRadius = '6px';
    });
  }, 550);
})();

// === ВЫРАВНИВАНИЕ КНОПКИ ГОЛОСА ПО РАЗМЕРУ С RDM И BACKUP (1:1:1) ===
(function(){
  const t = setInterval(() => {
    const topRow = document.getElementById('maTopRow');
    const rdmBtn = document.getElementById('btnMaRdm');
    if(!topRow || !rdmBtn) return;
    clearInterval(t);

    // Делаем все 3 колонки одинаковой ширины (1fr 1fr 1fr)
    topRow.style.gridTemplateColumns = 'repeat(3, 1fr)';
    topRow.style.gap = '4px';

    const sameCss = 'width:100%;height:22px;min-height:22px;padding:3px 4px;font-size:9.5px;font-weight:800;line-height:1;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;white-space:nowrap;overflow:hidden;text-overflow:ellipsis';

    // Приводим кнопку голоса (и её обёртку, если есть) к тому же размеру, что и RDM
    const voiceWrap = topRow.firstElementChild;
    if(voiceWrap){
      voiceWrap.style.width = '100%';
      voiceWrap.style.height = '22px';
      voiceWrap.style.minHeight = '22px';
      const vBtn = voiceWrap.tagName === 'BUTTON' ? voiceWrap : voiceWrap.querySelector('button');
      if(vBtn){
        vBtn.style.cssText = sameCss;
        if(vBtn.textContent.trim().length > 9) vBtn.textContent = '🎤 Голос';
      }
    }

    rdmBtn.style.cssText = sameCss + ';color:#34c759;border-color:rgba(52,199,89,0.5)';

    const bWrap = document.getElementById('maBackupWrap');
    const bBtn = document.getElementById('btnMaBackup');
    if(bWrap) bWrap.style.width = '100%';
    if(bBtn) bBtn.style.cssText = sameCss + ';border-color:#ff9500;color:#ff9500';
  }, 600);
})();

// === ТЕКСТОВЫЙ И ГОЛОСОВОЙ ВВОД КОМАНД НАД КЛАВИАТУРОЙ MA2 ===
(function(){
  const t = setInterval(() => {
    const topRow = document.getElementById('maTopRow');
    const wing = document.getElementById('maWing');
    if(!topRow || !wing || document.getElementById('maTextCmdRow')) return;
    clearInterval(t);

    // 1. Создаём компактную строку текстового ввода команд с кнопкой отправки
    const cmdRow = document.createElement('div');
    cmdRow.id = 'maTextCmdRow';
    cmdRow.style.cssText = 'display:flex;gap:3px;margin-bottom:3px;align-items:center';

    const txtInp = document.createElement('input');
    txtInp.id = 'maTextCmdInp';
    txtInp.type = 'text';
    txtInp.placeholder = 'Команда (напр: 1 thru 3 at 80, 3200k, огонь, bo)...';
    txtInp.style.cssText = 'flex:1;height:22px;background:#0b0b0e;color:#34c759;border:1px solid #32323a;border-radius:6px;padding:0 7px;font-size:10.5px;font-family:monospace;outline:none';

    const runBtn = document.createElement('button');
    runBtn.id = 'maTextCmdRun';
    runBtn.className = 'b';
    runBtn.textContent = '➔';
    runBtn.title = 'Выполнить текстовую команду (Enter)';
    runBtn.style.cssText = 'height:22px;min-height:22px;padding:0 8px;font-size:10px;font-weight:900;border-radius:6px;color:#ff9500';

    cmdRow.append(txtInp, runBtn);
    topRow.insertAdjacentElement('afterend', cmdRow);

    // Универсальный интерпретатор текстовых и голосовых команд
    window.execTextOrVoiceCommand = function(rawText){
      const s = String(rawText || '').trim().toLowerCase();
      if(!s) return;

      // Если в voice-cmd.js есть глобальный парсер — вызываем его
      if(typeof window.parseVoiceCommand === 'function'){
        window.parseVoiceCommand(s);
      }

      // 1. Системные команды: Blackout / Clear / Full / Zero
      if(/^(bo|blackout|блэкаут|блекаут|зтм|темно)$/.test(s)){
        const boB = document.getElementById('bo');
        if(boB) boB.click();
        return;
      }
      if(/^(clear|clr|сброс|очистить)$/.test(s)){
        const clrB = document.getElementById('maClearBtn');
        if(clrB) clrB.click();
        return;
      }

      // 2. Выбор приборов по имени или номерам: "1 thru 3", "1+2", "все", "solo"
      if(s.includes('все') || s.includes('all')){
        fx.forEach(f => f.s = 1);
      } else {
        const rangeM = s.match(/(\d+)\s*(?:thru|до|-)\s*(\d+)/);
        if(rangeM){
          const a = Math.min(+rangeM[1], +rangeM[2]), z = Math.max(+rangeM[1], +rangeM[2]);
          fx.forEach((f, i) => f.s = (i + 1 >= a && i + 1 <= z) ? 1 : 0);
        } else {
          // Проверка совпадения по имени прибора
          const matchedByName = fx.filter(f => f.n && s.includes(f.n.toLowerCase()));
          if(matchedByName.length){
            fx.forEach(f => f.s = matchedByName.includes(f) ? 1 : 0);
          } else {
            const numM = s.match(/^(\d+)(?:\s+at|\s+на|\s+\d+%|$)/);
            if(numM){
              const idx = +numM[1] - 1;
              if(fx[idx]) fx.forEach((f, i) => f.s = (i === idx ? 1 : 0));
            }
          }
        }
      }

      // 3. Яркость: "at 80", "на 50%", "full", "100%", "zero", "выкл"
      if(/\b(full|фул|макс)\b/.test(s)){
        fx.forEach(f => { if(f.s) f.d = 100; });
      } else if(/\b(zero|ноль|выкл|off)\b/.test(s)){
        fx.forEach(f => { if(f.s) f.d = 0; });
      } else {
        const dimM = s.match(/(?:at|на|диммер|dim)?\s*(\d{1,3})\s*%?$/);
        if(dimM && !s.endsWith('k')){
          const v = Math.max(0, Math.min(100, +dimM[1]));
          fx.forEach(f => { if(f.s) f.d = v; });
        }
      }

      // 4. Температура CCT (например "3200k", "5600", "тёплый", "холодный")
      const kM = s.match(/(\d{4,5})\s*k?\b/);
      if(kM){
        const kv = Math.max(1500, Math.min(20000, +kM[1]));
        fx.forEach(f => { if(f.s){ f.mode = 'cct'; f.c = kv; } });
      } else if(/т[её]пл|warm|tungsten/.test(s)){
        fx.forEach(f => { if(f.s){ f.mode = 'cct'; f.c = 3200; } });
      } else if(/холод|cold|daylight/.test(s)){
        fx.forEach(f => { if(f.s){ f.mode = 'cct'; f.c = 5600; } });
      }

      // 5. Цвета HSI / RGB
      const colorsMap = [
        [/красн|red/, 0], [/оранж|orange/, 28], [/ж[её]лт|yellow/, 55],
        [/зел[её]н|green/, 125], [/голуб|cyan/, 185], [/син|blue/, 225],
        [/фиолет|purple/, 278], [/розов|pink|magenta/, 320]
      ];
      colorsMap.forEach(([re, hue]) => {
        if(re.test(s)) fx.forEach(f => { if(f.s){ f.mode = 'hsi'; f.h = hue; f.sat = 100; } });
      });

      // 6. Эффекты FX
      const fxMap = [
        [/огон|fire/, 'fire'], [/вспыш|pap/, 'pap'], [/пульс|pls|pulse/, 'pls'],
        [/тв|tv/, 'tv'], [/полиц|cop/, 'cop'], [/волн|chase/, 'chase'],
        [/реверс|rev/, 'rev'], [/пинг|bounce/, 'bounce'], [/хаос|chaos/, 'chaos'],
        [/радуг|rainbow/, 'rainbow'], [/строб|strobe/, 'strobe'], [/статик|стоп|static|none/, 'none']
      ];
      fxMap.forEach(([re, code]) => {
        if(re.test(s)) fx.forEach(f => { if(f.s) f.e = code; });
      });

      if(typeof save === 'function') save();
      if(typeof ui === 'function') ui();
      if(typeof rnd === 'function') rnd();
      if(typeof rndLayout === 'function') rndLayout();
    };

    const submitTextCmd = () => {
      const val = txtInp.value.trim();
      if(!val) return;
      window.execTextOrVoiceCommand(val);
      txtInp.value = '';
    };

    runBtn.onclick = submitTextCmd;
    txtInp.onkeydown = e => {
      e.stopPropagation();
      if(e.key === 'Enter'){ e.preventDefault(); submitTextCmd(); }
      if(e.key === 'Escape'){ txtInp.value = ''; txtInp.blur(); }
    };
  }, 550);
})();

// === КОМПАКТНАЯ СТРОКА ART-NET И MIDI ПОД КЛАВИАТУРОЙ MA2 ===
(function(){
  const t = setInterval(() => {
    const connRow = document.getElementById('maConnRow');
    const net = document.getElementById('netBadge');
    const midi = document.getElementById('midiBadge');
    if(!connRow) return;
    clearInterval(t);

    connRow.style.gap = '3px';
    connRow.style.marginBottom = '3px';
    connRow.style.minHeight = '18px';
    connRow.style.height = '19px';

    [net, midi, ...connRow.children].forEach(el => {
      if(!el) return;
      el.style.padding = '1px 5px';
      el.style.fontSize = '8.5px';
      el.style.minHeight = '18px';
      el.style.height = '19px';
      el.style.borderRadius = '5px';
      el.style.gap = '3px';
      el.style.lineHeight = '1';
      el.querySelectorAll('span, button').forEach(sub => {
        sub.style.fontSize = '8.5px';
        sub.style.padding = '1px 3px';
      });
    });
  }, 600);
})();

// === СИМВОЛЬНЫЕ КНОПКИ АВТОРАССТАНОВКИ БЕЗ БУКВ ===
(function(){
  const t = setInterval(() => {
    const gridBtn = document.getElementById('btnAutoArrange');
    if(!gridBtn) return;
    clearInterval(t);

    const map = [
      ['btnArrCircle', '◯', 'Круг'],
      ['btnArrLine',   '↗', 'По возрастанию адреса'],
      ['btnArrSquare', '⊞', 'Квадрат'],
      ['btnArrHoriz',  '↔', 'Горизонтально'],
      ['btnArrVert',   '↕', 'Вертикально'],
      ['btnArrRand',   '🎲', 'Хаос'],
      ['btnAutoArrange','▦', 'Сетка']
    ];

    map.forEach(([id, sym, tip]) => {
      const b = document.getElementById(id);
      if(!b) return;
      b.textContent = sym;
      b.title = tip;
      b.style.padding = '3px 7px';
      b.style.fontSize = '12px';
      b.style.minWidth = '26px';
      b.style.textAlign = 'center';
      b.style.lineHeight = '1';
    });
  }, 450);
})();

// === КНОПКИ ПОВОРОТА ПРИБОРОВ НА 90°, 45°, 30° НА LAYOUT VIEW ===
(function(){
  const t = setInterval(() => {
    const gridBtn = document.getElementById('btnAutoArrange');
    const canvas = document.getElementById('layoutCanvas');
    if(!gridBtn || !canvas || document.getElementById('btnRot90')) return;
    clearInterval(t);

    const rotWrap = document.createElement('div');
    rotWrap.id = 'rotFixturesBar';
    rotWrap.style.cssText = 'display:flex;gap:3px;align-items:center';

    [90, 45, 30].forEach(deg => {
      const b = document.createElement('button');
      b.id = 'btnRot' + deg;
      b.className = 'b';
      b.textContent = '↻' + deg + '°';
      b.title = 'Повернуть выбранные приборы на ' + deg + '°';
      b.style.cssText = 'padding:3px 6px;font-size:10px;font-weight:800;min-width:34px;text-align:center;line-height:1;color:#5ac8fa';
      b.onclick = () => {
        if(typeof fx === 'undefined' || !fx.length) return;
        const sel = fx.filter(f => f.s);
        const list = sel.length ? sel : fx;
        list.forEach(f => {
          f.angle = ((f.angle || 0) + deg) % 360;
        });
        if(typeof save === 'function') save();
        if(typeof rndLayout === 'function') rndLayout();
      };
      rotWrap.appendChild(b);
    });

    gridBtn.insertAdjacentElement('afterend', rotWrap);

    // Применяем сохранённый угол поворота (f.angle) к корпусу прибора (.fx-emitter) при перерисовке Layout View
    const prevRndLayout = window.rndLayout;
    if(prevRndLayout){
      window.rndLayout = function(){
        prevRndLayout();
        const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
        fx.forEach((f, idx) => {
          const nd = nodes[idx];
          if(!nd || !f.angle) return;
          const emitter = nd.querySelector('.fx-emitter');
          if(emitter){
            emitter.style.transform = `rotate(${f.angle}deg)`;
            emitter.style.transition = 'transform 0.15s ease';
          }
        });
      };
      window.rndLayout();
    }
  }, 500);
})();

// === ОДНА КНОПКА ПОВОРОТА 45° В ОБЩЕМ РЯДУ СИМВОЛОВ ===
(function(){
  const t = setInterval(() => {
    const r45 = document.getElementById('btnRot45');
    const r90 = document.getElementById('btnRot90');
    const r30 = document.getElementById('btnRot30');
    const gridBtn = document.getElementById('btnAutoArrange');
    const rotWrap = document.getElementById('rotFixturesBar');
    if(!r45 || !gridBtn) return;
    clearInterval(t);

    if(r90) r90.remove();
    if(r30) r30.remove();

    r45.textContent = '↻45°';
    r45.style.padding = '3px 6px';
    r45.style.fontSize = '11px';
    r45.style.minWidth = '32px';

    gridBtn.insertAdjacentElement('afterend', r45);
    if(rotWrap) rotWrap.remove();
  }, 550);
})();

// === ПЕРЕНОС КНОПКИ ↻45° ВНУТРЬ КОНТЕЙНЕРА РАССТАНОВКИ ===
(function(){
  const t = setInterval(() => {
    const r45 = document.getElementById('btnRot45');
    const randBtn = document.getElementById('btnArrRand');
    if(!r45 || !randBtn || !randBtn.parentElement) return;
    clearInterval(t);

    r45.style.padding = '3px 7px';
    r45.style.fontSize = '11px';
    r45.style.minWidth = '30px';
    randBtn.parentElement.appendChild(r45);
  }, 600);
})();

// === ЕДИНЫЙ РЯД НАД LAYOUT VIEW: РАССТАНОВКА + СЕТКА + ↻45° + МАСШТАБ (− % + БЕЗ ЛУП) ===
(function(){
  const t = setInterval(() => {
    const randBtn = document.getElementById('btnArrRand');
    const gridBtn = document.getElementById('btnAutoArrange');
    const r45 = document.getElementById('btnRot45');
    const zOut = document.getElementById('btnZoomOut');
    const zLbl = document.getElementById('lblZoom');
    const zIn = document.getElementById('btnZoomIn');
    if(!randBtn || !gridBtn || !zOut || !zIn) return;
    clearInterval(t);

    const box = randBtn.parentElement;
    const oldZoomBox = zOut.parentElement;

    // Убираем лупы, оставляем чистые компактные символы "−" и "+"
    zOut.textContent = '−';
    zIn.textContent = '+';

    // Помещаем Сетку (▦), поворот (↻45°) и масштаб (−, 100%, +) в общий ряд
    box.appendChild(gridBtn);
    if(r45) box.appendChild(r45);
    box.appendChild(zOut);
    if(zLbl){
      zLbl.style.fontSize = '10px';
      zLbl.style.minWidth = '30px';
      zLbl.style.fontWeight = '800';
      box.appendChild(zLbl);
    }
    box.appendChild(zIn);

    if(oldZoomBox && oldZoomBox !== box && !oldZoomBox.children.length){
      oldZoomBox.remove();
    }

    // Единый компактный стиль для всех кнопок в этом ряду
    box.style.gap = '3px';
    box.style.alignItems = 'center';
    box.querySelectorAll('button').forEach(b => {
      b.style.padding = '3px 6px';
      b.style.fontSize = '11px';
      b.style.minWidth = '25px';
      b.style.height = '22px';
      b.style.minHeight = '22px';
      b.style.lineHeight = '1';
      b.style.borderRadius = '6px';
      b.style.display = 'inline-flex';
      b.style.alignItems = 'center';
      b.style.justifyContent = 'center';
    });
  }, 600);
})();

// === ЦЕНТРИРОВАНИЕ РЯДА КНОПОК НАД LAYOUT VIEW ===
(function(){
  const t = setInterval(() => {
    const randBtn = document.getElementById('btnArrRand');
    const canvas = document.getElementById('layoutCanvas');
    if(!randBtn || !canvas || !canvas.previousElementSibling) return;
    clearInterval(t);

    const header = canvas.previousElementSibling;
    const box = randBtn.parentElement;

    // Убираем заголовок "Layout View • План площадки", чтобы кнопки встали строго по центру
    const h2 = header.querySelector('h2');
    if(h2) h2.style.display = 'none';

    header.style.justifyContent = 'center';
    header.style.alignItems = 'center';
    header.style.width = '100%';

    box.style.justifyContent = 'center';
    box.style.margin = '0 auto';
  }, 650);
})();


// === ВОЗВРАТ DIMMER ВПРАВО + ПЕРЕНОС GRAND MASTER СЛЕВА ОТ LAYOUT VIEW С ФУНКЦИЯМИ ===
(function(){
  const t = setInterval(() => {
    const grid = document.querySelector('.g-grid');
    const oldDim = document.getElementById('dim');
    const gmCol = document.getElementById('sidusGmCol');
    const centerP = document.querySelectorAll('.g-grid > .p')[1];
    if(!grid || !oldDim || !gmCol || !centerP || gmCol._movedLeft) return;
    clearInterval(t);
    gmCol._movedLeft = true;

    // 1. Возвращаем горизонтальный DIMMER в правую панель
    if(oldDim.parentElement) oldDim.parentElement.style.display = 'flex';

    // 2. Перестраиваем сетку: [Левая панель 240px] [GRAND MASTER 50px] [Layout View 1fr] [Правая панель 320px]
    grid.style.gridTemplateColumns = '240px 50px 1fr 320px';
    grid.style.gap = '7px';

    // 3. Переносим колонку GRAND MASTER влево от Layout View
    gmCol.style.width = '50px';
    grid.insertBefore(gmCol, centerP);

    // 4. Добавляем функциональные кнопки (100%, 75%, 50%, 25%, 0%, ⚡) под фейдером GRAND MASTER
    const oldFull = document.getElementById('sidusGmFullBtn');
    const fnBox = document.createElement('div');
    fnBox.style.cssText = 'display:flex;flex-direction:column;gap:2.5px;width:100%';
    fnBox.innerHTML = `
      <button class="b" data-gmp="100" style="width:100%;padding:2.5px 0;font-size:8.5px;font-weight:800;text-align:center;border-radius:5px;color:#ff9500">100%</button>
      <button class="b" data-gmp="75"  style="width:100%;padding:2.5px 0;font-size:8.5px;font-weight:700;text-align:center;border-radius:5px">75%</button>
      <button class="b" data-gmp="50"  style="width:100%;padding:2.5px 0;font-size:8.5px;font-weight:700;text-align:center;border-radius:5px">50%</button>
      <button class="b" data-gmp="25"  style="width:100%;padding:2.5px 0;font-size:8.5px;font-weight:700;text-align:center;border-radius:5px">25%</button>
      <button class="b" data-gmp="0"   style="width:100%;padding:2.5px 0;font-size:8.5px;font-weight:800;text-align:center;border-radius:5px;color:#ff453a">0%</button>
      <button class="b" id="sidusGmFlash" style="width:100%;padding:3px 0;font-size:9px;font-weight:900;text-align:center;border-radius:5px;background:#ff9500!important;color:#000!important" title="Вспышка Grand Master 100%">⚡</button>
    `;

    if(oldFull) oldFull.replaceWith(fnBox);
    else gmCol.appendChild(fnBox);

    const setGmPct = pct => {
      const v = Math.max(0, Math.min(100, Math.round(pct)));
      m = v;
      const oldMs = document.getElementById('ms');
      const oldMv = document.getElementById('mv');
      if(oldMs) oldMs.value = v;
      if(oldMv) oldMv.textContent = v + '%';
      if(window.renderSidusGm) window.renderSidusGm(v);
      if(window.pushSync) window.pushSync();
    };

    fnBox.querySelectorAll('button[data-gmp]').forEach(b => {
      b.onclick = () => setGmPct(+b.dataset.gmp);
    });

    const gmFlash = document.getElementById('sidusGmFlash');
    let gmBak = 100, gmFlashing = false;
    gmFlash.addEventListener('pointerdown', e => {
      e.preventDefault();
      gmFlash.setPointerCapture(e.pointerId);
      gmBak = typeof m === 'number' ? m : 100;
      gmFlashing = true;
      setGmPct(100);
    });
    const endGmFlash = () => {
      if(!gmFlashing) return;
      gmFlashing = false;
      setGmPct(gmBak);
    };
    gmFlash.addEventListener('pointerup', endGmFlash);
    gmFlash.addEventListener('pointercancel', endGmFlash);
  }, 550);
})();

// === ВОССТАНОВЛЕНИЕ ЦЕНТРАЛЬНОЙ ЧАСТИ (LAYOUT VIEW) В РЕЖИМАХ LIVE И EDIT ===
(function(){
  const t = setInterval(() => {
    const grid = document.querySelector('.g-grid');
    const gmCol = document.getElementById('sidusGmCol');
    const layoutCanvas = document.getElementById('layoutCanvas');
    const centerP = layoutCanvas ? layoutCanvas.parentElement : null;
    const panels = grid ? [...grid.querySelectorAll(':scope > .p')] : [];
    const leftP = panels[0];
    const rightP = panels[2];

    if(!grid || !gmCol || !centerP || !leftP || !rightP) return;
    clearInterval(t);

    function enforceLayoutColumns(){
      const isPatch = document.getElementById('centerPatchView')?.style.display === 'flex';
      if(isPatch){
        gmCol.style.display = 'none';
        rightP.style.display = 'none';
        centerP.style.display = 'flex';
        grid.style.gridTemplateColumns = '240px 1fr';
      } else {
        gmCol.style.display = 'flex';
        centerP.style.display = 'flex';
        rightP.style.display = 'flex';
        layoutCanvas.style.display = 'block';
        // Строгий порядок элементов в сетке: Left -> GrandMaster -> Center -> Right
        if(gmCol.nextElementSibling !== centerP){
          grid.insertBefore(gmCol, centerP);
        }
        grid.style.gridTemplateColumns = '240px 50px 1fr 320px';
      }
    }

    enforceLayoutColumns();

    ['btnModeLive', 'btnModeSet', 'btnModePatch'].forEach(id => {
      const b = document.getElementById(id);
      if(b) b.addEventListener('click', () => setTimeout(enforceLayoutColumns, 20));
    });
  }, 400);
})();

// === ВЫПАДАЮЩИЕ АККОРДЕОНЫ: ПРИБОРЫ И ГРУППЫ В ЛЕВОЙ ПАНЕЛИ ===
(function(){
  const t = setInterval(() => {
    const tabBar = document.getElementById('leftTabsBar');
    const tabFixBtn = document.getElementById('tabFixBtn');
    const tabGrpBtn = document.getElementById('tabGrpBtn');
    const fixBody = document.getElementById('fixTabBody');
    const grpBody = document.getElementById('grpTabBody');
    if(!tabBar || !tabFixBtn || !tabGrpBtn || !fixBody || !grpBody || document.getElementById('fixAccArrow')) return;
    clearInterval(t);

    const leftP = tabBar.parentElement;

    // 1. Добавляем стрелочки-индикаторы на заголовки Приборы и Группы
    const fixArrow = document.createElement('span');
    fixArrow.id = 'fixAccArrow';
    fixArrow.textContent = '▾';
    fixArrow.style.cssText = 'font-size:11px;margin-left:6px;color:#5ac8fa';
    tabFixBtn.lastElementChild.appendChild(fixArrow);

    const grpArrow = document.createElement('span');
    grpArrow.id = 'grpAccArrow';
    grpArrow.textContent = '▸';
    grpArrow.style.cssText = 'font-size:11px;margin-left:6px;color:#8e8e93';
    tabGrpBtn.lastElementChild.appendChild(grpArrow);

    // 2. Размещаем каждый заголовок строго над своим выпадающим списком
    tabBar.insertAdjacentElement('afterend', tabFixBtn);
    tabFixBtn.insertAdjacentElement('afterend', fixBody);
    fixBody.insertAdjacentElement('afterend', tabGrpBtn);
    tabGrpBtn.insertAdjacentElement('afterend', grpBody);
    tabBar.remove();

    let fixOpen = true;
    let grpOpen = false;

    const syncAccState = () => {
      fixBody.style.display = fixOpen ? 'flex' : 'none';
      fixBody.style.flex = fixOpen ? '1' : '0';
      tabFixBtn.classList.toggle('act', fixOpen);
      tabFixBtn.style.color = fixOpen ? '#5ac8fa' : '#fff';
      fixArrow.textContent = fixOpen ? '▾' : '▸';
      fixArrow.style.color = fixOpen ? '#5ac8fa' : '#8e8e93';

      grpBody.style.display = grpOpen ? 'flex' : 'none';
      grpBody.style.flex = grpOpen ? '0 1 auto' : '0';
      grpBody.style.maxHeight = '38%';
      tabGrpBtn.classList.toggle('act', grpOpen);
      tabGrpBtn.style.color = grpOpen ? '#5ac8fa' : '#fff';
      grpArrow.textContent = grpOpen ? '▾' : '▸';
      grpArrow.style.color = grpOpen ? '#5ac8fa' : '#8e8e93';
    };

    tabFixBtn.onclick = () => { fixOpen = !fixOpen; syncAccState(); };
    tabGrpBtn.onclick = () => { grpOpen = !grpOpen; syncAccState(); };

    // При сохранении выделенных приборов в новую группу через STORE автоматически раскрываем Группы
    document.addEventListener('click', e => {
      if(window.maStoreMode && (e.target === tabGrpBtn || tabGrpBtn.contains(e.target))){
        grpOpen = true;
        setTimeout(syncAccState, 30);
      }
    }, true);

    syncAccState();
  }, 450);
})();

// === УМЕНЬШЕНИЕ КНОПОК ЗАГОЛОВКОВ "ПРИБОРЫ" И "ГРУППЫ" ===
(function(){
  const st = document.createElement('style');
  st.textContent = `
    #tabFixBtn, #tabGrpBtn {
      padding: 2px 7px !important;
      font-size: 10px !important;
      min-height: 20px !important;
      height: 20px !important;
      border-radius: 5px !important;
      line-height: 1 !important;
    }
    #cntFixBadge, #cntGrpBadge {
      font-size: 9.5px !important;
    }
  `;
  document.head.appendChild(st);
})();

// === УДАЛЕНИЕ НАДПИСИ GAFFERDESK PRO (И ПУСТОЙ ВЕРХНЕЙ ПАНЕЛИ) ===
(function(){
  const t = setInterval(() => {
    const bar = document.querySelector('.topbar');
    if(!bar) return;
    clearInterval(t);

    // Удаляем заголовок/логотип GafferDesk
    [...bar.children].forEach(el => {
      if(/gaffer/i.test(el.textContent)){
        el.remove();
      }
    });

    // Если в верхней панели больше не осталось видимых элементов — скрываем саму полосу .topbar
    setTimeout(() => {
      const visibleChildren = [...bar.children].filter(el => el.offsetParent !== null && el.textContent.trim() !== '');
      if(visibleChildren.length === 0){
        bar.style.display = 'none';
      }
    }, 600);
  }, 300);
})();

// === ПОЛНЫЙ КОНТРОЛЛЕР AKAI APC MINI (64 ПЭДА + 8 СЦЕН + 9 ФЕЙДЕРОВ) В ЦЕНТРЕ В РЕЖИМЕ LIVE ===
(function(){
  const t = setInterval(() => {
    const canvas = document.getElementById('layoutCanvas');
    if(!canvas || !canvas.parentElement || document.getElementById('akaiCenterConsole')) return;
    clearInterval(t);

    const centerP = canvas.parentElement;
    const akai = document.createElement('div');
    akai.id = 'akaiCenterConsole';
    akai.style.cssText = 'display:none;flex-direction:column;gap:4px;background:linear-gradient(180deg,#1a1a20,#101014);border:1px solid #353540;border-radius:9px;padding:5px 7px;user-select:none;flex-shrink:0';

    const matrix = document.createElement('div');
    matrix.id = 'akaiMatrix64';
    matrix.style.cssText = 'display:grid;grid-template-columns:repeat(8,1fr) 26px;gap:2.5px';

    const faders = document.createElement('div');
    faders.id = 'akaiFaders9';
    faders.style.cssText = 'display:grid;grid-template-columns:repeat(8,1fr) 1.05fr;gap:3px;margin-top:2px';

    akai.append(matrix, faders);
    centerP.appendChild(akai);

    const applySelFx = fn => {
      if(typeof fx === 'undefined' || !Array.isArray(fx)) return;
      fn();
      if(typeof save === 'function') save();
      if(typeof ui === 'function') ui();
      if(typeof rnd === 'function') rnd();
      if(typeof rndLayout === 'function') rndLayout();
    };

    const r3 = [
      ['2700K','#c85214',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.c=2700;f.t=0}})],
      ['3200K','#d97724',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.c=3200;f.t=0}})],
      ['4300K','#e0a96d',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.c=4300;f.t=0}})],
      ['5600K','#3a7bd5',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.c=5600;f.t=0}})],
      ['6500K','#1e5aa8',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.c=6500;f.t=0}})],
      ['+1/2G','#248a3d',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.t=35}})],
      ['-1/2G','#a8288c',()=>fx.forEach(f=>{if(f.s){f.mode='cct';f.t=-35}})],
      ['R02','#d97a26',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=28;f.sat=78}})]
    ];
    const r4 = [
      ['RED','#ff3b30',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=0;f.sat=100}})],
      ['ORNG','#ff9500',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=28;f.sat=100}})],
      ['YEL','#ffcc00',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=55;f.sat=100}})],
      ['GRN','#34c759',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=125;f.sat=100}})],
      ['CYAN','#5ac8fa',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=185;f.sat=100}})],
      ['BLUE','#007aff',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=225;f.sat=100}})],
      ['PURP','#af52de',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=278;f.sat=100}})],
      ['PINK','#ff2d55',()=>fx.forEach(f=>{if(f.s){f.mode='hsi';f.h=325;f.sat=90}})]
    ];
    const r5 = [['STATIC','none'],['ОГОНЬ','fire'],['ВСПЫШ','pap'],['ПУЛЬС','pls'],['ТВ','tv'],['КОП','cop'],['ВОЛНА','chase'],['РЕВЕРС','rev']];
    const r6 = [['ПИНГ','bounce'],['ХАОС','chaos'],['РАДУГА','rainbow'],['СТРОБ','strobe'],['FULL','_100'],['50%','_50'],['ZERO','_0'],['B.O.','_bo']];

    for(let r = 0; r < 8; r++){
      for(let c = 0; c < 8; c++){
        const idx = r * 8 + c;
        const pad = document.createElement('button');
        pad.id = 'akM64_' + idx; pad.className = 'b';
        pad.style.cssText = 'height:17px;min-height:17px;padding:1px 2px;font-size:8px;font-weight:800;text-align:center;border-radius:4px;line-height:1;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        if(r === 0){ pad.textContent = 'EX ' + (c + 1); pad.onclick = () => { const b = document.getElementById('execBank'); if(b && b.children[c]) b.children[c].click(); }; }
        else if(r === 1 && c < 4){ const exI = 8 + c; pad.textContent = 'EX ' + (exI + 1); pad.onclick = () => { const b = document.getElementById('execBank'); if(b && b.children[exI]) b.children[exI].click(); }; }
        else if(r === 1 && c >= 4){ const gI = c - 4; pad.textContent = 'GRP ' + (gI + 1); pad.onclick = () => { const gl = document.getElementById('grpList'); if(gl && gl.children[gI]) gl.children[gI].click(); }; }
        else if(r === 2){ const [lbl, col, fn] = r3[c]; pad.textContent = lbl; pad.style.borderColor = col; pad.onclick = () => applySelFx(fn); }
        else if(r === 3){ const [lbl, col, fn] = r4[c]; pad.textContent = lbl; pad.style.borderColor = col; pad.onclick = () => applySelFx(fn); }
        else if(r === 4){ const [lbl, code] = r5[c]; pad.textContent = lbl; pad.dataset.fxcode = code; pad.onclick = () => applySelFx(() => fx.forEach(f => { if(f.s) f.e = code; })); }
        else if(r === 5){
          const [lbl, code] = r6[c]; pad.textContent = lbl; if(!code.startsWith('_')) pad.dataset.fxcode = code;
          pad.onclick = () => {
            if(code === '_100') applySelFx(() => fx.forEach(f => { if(f.s) f.d = 100; }));
            else if(code === '_50') applySelFx(() => fx.forEach(f => { if(f.s) f.d = 50; }));
            else if(code === '_0') applySelFx(() => fx.forEach(f => { if(f.s) f.d = 0; }));
            else if(code === '_bo'){ const boB = document.getElementById('bo'); if(boB) boB.click(); }
            else applySelFx(() => fx.forEach(f => { if(f.s) f.e = code; }));
          };
        } else {
          const fxIdx = (r - 6) * 8 + c; pad.textContent = 'FX ' + (fxIdx + 1);
          pad.onclick = () => {
            if(typeof fx === 'undefined' || !fx[fxIdx]) return;
            if(window.multiSelectMode) fx[fxIdx].s = !fx[fxIdx].s; else { fx.forEach(x => x.s = 0); fx[fxIdx].s = 1; }
            if(typeof ui === 'function') ui(); if(typeof rnd === 'function') rnd(); if(typeof rndLayout === 'function') rndLayout();
          };
        }
        matrix.appendChild(pad);
      }
      const scBtn = document.createElement('button');
      scBtn.id = 'akScn_' + r; scBtn.className = 'b'; scBtn.textContent = 'C' + (r + 1);
      scBtn.style.cssText = 'height:17px;min-height:17px;padding:0;font-size:8px;font-weight:900;text-align:center;border-radius:9px;line-height:1;color:#ff9500';
      scBtn.onclick = () => { if(typeof runCue === 'function' && Array.isArray(cues) && cues[r]) runCue(r); };
      matrix.appendChild(scBtn);
    }
    for(let i = 0; i < 9; i++){
      const isM = i === 8;
      const cell = document.createElement('div');
      cell.style.cssText = `display:flex;flex-direction:column;align-items:center;gap:1px;background:${isM?'#201c16':'#15151a'};border:1px solid ${isM?'rgba(255,149,0,0.45)':'#2a2a32'};border-radius:5px;padding:2px 3px`;
      const top = document.createElement('div'); top.style.cssText = 'width:100%;display:flex;justify-content:space-between;font-size:7.5px';
      const nm = document.createElement('span'); nm.id = 'ak9Nm_' + i; nm.style.cssText = `font-weight:800;color:${isM?'#ff9500':'#aeaeb2'};overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:65%`; nm.textContent = isM ? 'MASTER' : ('CH ' + (i + 1));
      const vl = document.createElement('span'); vl.id = 'ak9Vl_' + i; vl.style.cssText = 'font-weight:800;color:#fff;font-variant-numeric:tabular-nums'; vl.textContent = isM ? '100%' : '0%';
      top.append(nm, vl);

      const trk = document.createElement('div'); trk.style.cssText = 'position:relative;width:100%;height:34px;background:#09090c;border-radius:4px;border:1px solid #2e2e38;overflow:hidden;cursor:ns-resize;touch-action:none';
      const fill = document.createElement('div'); fill.id = 'ak9Fl_' + i; fill.style.cssText = `position:absolute;left:0;right:0;bottom:0;height:${isM?'100%':'0%'};background:${isM?'linear-gradient(180deg,#ff9f0a,#ff6b00)':'linear-gradient(180deg,#34c759,#248a3d)'};opacity:0.85`;
      const cap = document.createElement('div'); cap.id = 'ak9Cp_' + i; cap.style.cssText = `position:absolute;left:2px;right:2px;bottom:${isM?'27px':'0px'};height:6px;background:#f2f2f7;border-radius:2px;box-shadow:0 1px 3px rgba(0,0,0,.9)`;
      trk.append(fill, cap); cell.append(top, trk); faders.appendChild(cell);

      const applyY = clientY => {
        const r = trk.getBoundingClientRect();
        const pct = Math.max(0, Math.min(100, Math.round((1 - (clientY - r.top) / r.height) * 100)));
        if(isM){ m = pct; const msEl = document.getElementById('ms'); if(msEl) msEl.value = pct; if(window.renderSidusGm) window.renderSidusGm(pct); if(window.pushSync) window.pushSync(); }
        else if(Array.isArray(fx) && fx[i]){ fx[i].d = pct; if(typeof save === 'function') save(); if(typeof ui === 'function') ui(); if(typeof rnd === 'function') rnd(); if(typeof rndLayout === 'function') rndLayout(); }
      };
      let drg = false;
      trk.addEventListener('pointerdown', e => { drg = true; trk.setPointerCapture(e.pointerId); applyY(e.clientY); });
      trk.addEventListener('pointermove', e => { if(drg) applyY(e.clientY); });
      trk.addEventListener('pointerup', () => { drg = false; }); trk.addEventListener('pointercancel', () => { drg = false; });
    }

    setInterval(() => {
      const isLive = window.sidusLockMode === 'live' && document.getElementById('centerPatchView')?.style.display !== 'flex';
      akai.style.display = isLive ? 'flex' : 'none';
      if(!isLive) return;

      const bank = document.getElementById('execBank'), selFx = Array.isArray(fx) ? fx.find(x => x.s) : null;
      for(let i = 0; i < 12; i++){
        const p = document.getElementById('akM64_' + i), sl = window.execSlots && window.execSlots[i], eb = bank && bank.children[i];
        if(!p) continue;
        if(sl){ const act = eb && eb.classList.contains('act'); p.textContent = sl.name; p.style.opacity = '1'; p.style.backgroundColor = act ? '#34c759' : '#24242c'; p.style.color = act ? '#000' : '#fff'; }
        else { p.textContent = 'EX ' + (i + 1); p.style.opacity = '0.35'; p.style.backgroundColor = '#141418'; p.style.color = '#8e8e93'; }
      }
      for(let g = 0; g < 4; g++){
        const p = document.getElementById('akM64_' + (12 + g)), grp = Array.isArray(groups) ? groups[g] : null;
        if(!p) continue;
        if(grp){ p.textContent = grp.name; p.style.opacity = '1'; p.style.color = '#5ac8fa'; }
        else { p.textContent = 'GRP ' + (g + 1); p.style.opacity = '0.35'; p.style.color = '#8e8e93'; }
      }
      for(let k = 32; k < 48; k++){
        const p = document.getElementById('akM64_' + k); if(!p) continue;
        if(p.dataset.fxcode){ const isC = selFx && (selFx.e || 'none') === p.dataset.fxcode; p.style.backgroundColor = isC ? '#ff9500' : ''; p.style.color = isC ? '#000' : '#fff'; }
        else if(k === 47){ const isB = !!window.bo; p.style.backgroundColor = isB ? '#ff3b30' : ''; p.style.color = isB ? '#fff' : '#ff453a'; }
      }
      for(let fI = 0; fI < 16; fI++){
        const p = document.getElementById('akM64_' + (48 + fI)), fObj = Array.isArray(fx) ? fx[fI] : null; if(!p) continue;
        if(fObj){ p.textContent = fObj.n; p.style.opacity = '1'; p.style.backgroundColor = fObj.s ? '#007aff' : (fObj.d > 0 ? '#2c2c36' : '#18181e'); p.style.color = '#fff'; }
        else { p.textContent = 'FX ' + (fI + 1); p.style.opacity = '0.28'; p.style.backgroundColor = '#141418'; p.style.color = '#8e8e93'; }
      }
      for(let sI = 0; sI < 8; sI++){
        const sb = document.getElementById('akScn_' + sI), cObj = Array.isArray(cues) ? cues[sI] : null; if(!sb) continue;
        if(cObj){ const isC = typeof curCue === 'number' && curCue === sI; sb.style.opacity = '1'; sb.style.backgroundColor = isC ? '#ff9500' : '#24242c'; sb.style.color = isC ? '#000' : '#ff9500'; }
        else { sb.style.opacity = '0.3'; sb.style.backgroundColor = '#141418'; }
      }
      for(let i = 0; i < 9; i++){
        const nm = document.getElementById('ak9Nm_' + i), vl = document.getElementById('ak9Vl_' + i), fl = document.getElementById('ak9Fl_' + i), cp = document.getElementById('ak9Cp_' + i);
        if(!nm || !vl || !fl || !cp) continue;
        if(i === 8){ const mv = typeof m === 'number' ? Math.round(m) : 100; vl.textContent = mv + '%'; fl.style.height = mv + '%'; cp.style.bottom = `calc(${mv}% - ${Math.round((mv / 100) * 6)}px)`; }
        else {
          const fObj = Array.isArray(fx) ? fx[i] : null;
          if(fObj){ nm.textContent = (i + 1) + '.' + fObj.n; vl.textContent = fObj.d + '%'; fl.style.height = fObj.d + '%'; cp.style.bottom = `calc(${fObj.d}% - ${Math.round((fObj.d / 100) * 6)}px)`; }
          else { nm.textContent = 'CH ' + (i + 1); vl.textContent = '-'; fl.style.height = '0%'; cp.style.bottom = '0px'; }
        }
      }
    }, 60);
  }, 550);
})();


// === ЧИСТОЕ РАЗДЕЛЕНИЕ ЦЕНТРА В РЕЖИМЕ LIVE: 50% ПЛОТ + 50% AKAI (БЕЗ МИГАНИЯ) ===
(function(){
  const t = setInterval(() => {
    const akai = document.getElementById('akaiCenterConsole');
    const matrix = document.getElementById('akaiMatrix64');
    const faders = document.getElementById('akaiFaders9');
    const canvas = document.getElementById('layoutCanvas');
    if(!akai || !matrix || !faders || !canvas) return;
    clearInterval(t);

    akai.style.padding = '5px 8px';
    akai.style.gap = '5px';
    akai.style.minHeight = '0';

    matrix.style.flex = '1.3';
    matrix.style.gridTemplateColumns = 'repeat(8, 1fr) 32px';
    matrix.style.gridTemplateRows = 'repeat(8, 1fr)';
    matrix.style.gap = '3px';
    matrix.style.minHeight = '0';

    matrix.querySelectorAll('button').forEach(b => {
      b.style.height = '100%';
      b.style.minHeight = '18px';
      b.style.fontSize = '9.5px';
      b.style.borderRadius = '5px';
      b.style.padding = '1px 3px';
    });

    faders.style.flex = '1';
    faders.style.minHeight = '65px';
    faders.style.maxHeight = '105px';
    faders.style.gap = '4px';
    [...faders.children].forEach(cell => {
      cell.style.padding = '3px 4px';
      cell.style.gap = '2px';
      if(cell.firstElementChild) cell.firstElementChild.style.fontSize = '9px';
      const trk = cell.lastElementChild;
      if(trk){
        trk.style.height = 'auto';
        trk.style.flex = '1';
        const cap = trk.lastElementChild;
        if(cap) cap.style.height = '9px';
      }
    });

    let lastStateKey = '';
    setInterval(() => {
      const isPatch = document.getElementById('centerPatchView')?.style.display === 'flex';
      const isLive = window.sidusLockMode === 'live';
      const stateKey = isPatch ? 'patch' : (isLive ? 'live' : 'edit');
      if(stateKey === lastStateKey) return;
      lastStateKey = stateKey;

      const layoutHdr = canvas.previousElementSibling;
      if(isPatch){
        canvas.style.display = 'none';
        akai.style.display = 'none';
        if(layoutHdr) layoutHdr.style.display = 'none';
      } else if(isLive){
        canvas.style.display = 'block';
        canvas.style.flex = '1 1 48%';
        canvas.style.minHeight = '0';
        akai.style.display = 'flex';
        akai.style.flex = '1 1 52%';
        if(layoutHdr) layoutHdr.style.display = 'none';
      } else {
        canvas.style.display = 'block';
        canvas.style.flex = '1 1 auto';
        akai.style.display = 'none';
        if(layoutHdr) layoutHdr.style.display = 'flex';
      }
    }, 80);
  }, 600);
})();

// === КНОПКА ZOOM TO FIT (⛶) В ПАНЕЛИ LAYOUT VIEW ===
(function(){
  const t = setInterval(() => {
    const zIn = document.getElementById('btnZoomIn');
    const canvas = document.getElementById('layoutCanvas');
    if(!zIn || !canvas || document.getElementById('btnZoomFit')) return;
    clearInterval(t);

    const fitBtn = document.createElement('button');
    fitBtn.id = 'btnZoomFit';
    fitBtn.className = 'b';
    fitBtn.textContent = '⛶';
    fitBtn.title = 'Zoom to Fit (Вписать все приборы в экран)';
    fitBtn.style.cssText = 'padding:3px 6px;font-size:11px;min-width:25px;height:22px;min-height:22px;line-height:1;border-radius:6px;display:inline-flex;align-items:center;justify-content:center;color:#5ac8fa;font-weight:800';

    zIn.insertAdjacentElement('afterend', fitBtn);

    window.zoomToFitLayout = function(){
      if(typeof fx === 'undefined' || !Array.isArray(fx) || !fx.length) return;
      const W = Math.max(180, canvas.clientWidth);
      const H = Math.max(120, canvas.clientHeight);

      // Находим текущие границы всех приборов
      let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
      fx.forEach(f => {
        const x = Number(f.lx) || 0;
        const y = Number(f.ly) || 0;
        if(x < minX) minX = x;
        if(y < minY) minY = y;
        if(x + 95 > maxX) maxX = x + 95;
        if(y + 55 > maxY) maxY = y + 55;
      });

      const spanW = Math.max(60, maxX - minX);
      const spanH = Math.max(40, maxY - minY);
      const pad = 16;

      // Вычисляем оптимальный масштаб под текущее окно
      const targetScale = Math.min(1.25, Math.max(0.55, Math.min((W - pad * 2) / spanW, (H - pad * 2) / spanH)));
      window.layoutScale = Math.round(targetScale * 100) / 100;
      localStorage.setItem('gd_layout_scale', window.layoutScale);
      const lbl = document.getElementById('lblZoom');
      if(lbl) lbl.textContent = Math.round(window.layoutScale * 100) + '%';

      // Центрируем все приборы внутри видимого поля
      const scaledW = spanW * window.layoutScale;
      const scaledH = spanH * window.layoutScale;
      const offsetX = Math.max(pad, Math.round((W - scaledW) / 2));
      const offsetY = Math.max(pad, Math.round((H - scaledH) / 2));

      fx.forEach(f => {
        f.lx = Math.round(offsetX + ((Number(f.lx) || 0) - minX) * window.layoutScale);
        f.ly = Math.round(offsetY + ((Number(f.ly) || 0) - minY) * window.layoutScale);
      });

      if(typeof save === 'function') save();
      if(typeof rndLayout === 'function') rndLayout();
    };

    fitBtn.onclick = window.zoomToFitLayout;
  }, 650);
})();

// === ОФОРМЛЕНИЕ GRAND MASTER И НИЖНЕЙ СЕКЦИИ В СТИЛЕ SIDUS LINK PRO 2.0 ===
(function(){
  const t = setInterval(() => {
    const gmCol = document.getElementById('sidusGmCol');
    const gmTrack = document.getElementById('sidusGmTrack');
    const gmFill = document.getElementById('sidusGmFill');
    const gmThumb = document.getElementById('sidusGmThumb');
    const gmVal = document.getElementById('sidusGmVal');
    const dock = document.querySelector('.cue-dock');
    const bank = document.getElementById('execBank');
    const shelf = document.getElementById('cueShelf');
    if(!gmCol || !gmTrack || !gmFill || !dock || !bank || document.getElementById('sidus2BottomWrap')) return;
    clearInterval(t);

    // 1. Стиль Sidus Link Pro 2.0 для вертикального Grand Master (белый закруглённый бар + плашка процентов)
    gmCol.style.cssText = 'background:#18181d;border-radius:10px;padding:6px 5px;border:1px solid #2e2e36;display:flex;flex-direction:column;align-items:center;justify-content:space-between;gap:5px;user-select:none;width:54px';
    if(gmVal){
      gmVal.style.cssText = 'font-size:11px;font-weight:900;color:#111113;background:#e5e5ea;padding:3px 0;width:100%;text-align:center;border-radius:6px;font-variant-numeric:tabular-nums';
    }
    gmTrack.style.cssText = 'position:relative;width:36px;flex:1;min-height:90px;background:#101014;border-radius:10px;border:1px solid #2c2c34;overflow:hidden;cursor:ns-resize;touch-action:none';
    gmFill.style.cssText = 'position:absolute;left:0;right:0;bottom:0;height:100%;background:linear-gradient(180deg,#ffffff,#d1d1d6);border-radius:8px;transition:height 0.04s linear';
    if(gmThumb) gmThumb.style.display = 'none';

    const prevRenderGm = window.renderSidusGm;
    window.renderSidusGm = function(pct){
      if(prevRenderGm) prevRenderGm(pct);
      const v = Math.max(0, Math.min(100, Math.round(pct)));
      gmFill.style.height = v + '%';
      if(gmVal){
        gmVal.textContent = v + '%';
        gmVal.style.background = v === 0 ? '#ff3b30' : '#e5e5ea';
        gmVal.style.color = v === 0 ? '#fff' : '#111113';
      }
    };
    window.renderSidusGm(typeof m === 'number' ? m : 100);

    // 2. Нижняя панель Sidus Link Pro 2.0: Ярус 1 (цветные пады 1..12) + Ярус 2 (матрица Cue & Timing / Status / Action)
    const bottomWrap = document.createElement('div');
    bottomWrap.id = 'sidus2BottomWrap';
    bottomWrap.style.cssText = 'display:flex;flex-direction:column;gap:4px;background:#16161b;border:1px solid #2e2e36;border-radius:10px;padding:5px 8px;flex-shrink:0';

    // Ярус 1: 12 ярких цветных кнопок 1..12 как на фото Sidus Link Pro 2.0
    const padColors = ['#e63946','#2563eb','#84cc16','#4f46e5','#2dd4bf','#eab308','#22c55e','#f87171','#38bdf8','#3b82f6','#a855f7','#93c5fd'];
    const numStrip = document.createElement('div');
    numStrip.id = 'sidus2NumPads';
    numStrip.style.cssText = 'display:grid;grid-template-columns:repeat(12,1fr) auto;gap:4px;align-items:center';

    for(let i = 0; i < 12; i++){
      const pb = document.createElement('button');
      pb.id = 's2Pad_' + i;
      pb.className = 'b';
      pb.textContent = String(i + 1);
      pb.style.cssText = `height:26px;min-height:26px;padding:0;font-size:13px;font-weight:900;text-align:center;border-radius:6px;background:${padColors[i]}!important;color:#fff!important;border:1.5px solid rgba(255,255,255,0.22);text-shadow:0 1px 2px rgba(0,0,0,0.6)`;
      pb.onclick = () => {
        if(bank.children[i]) bank.children[i].click();
      };
      numStrip.appendChild(pb);
    }

    // Кнопка All / Off справа от падов 1..12
    const offAllBtn = document.getElementById('execOnOffBtn') || document.createElement('button');
    offAllBtn.className = 'b';
    offAllBtn.style.cssText = 'height:26px;min-height:26px;padding:0 10px;font-size:10px;font-weight:900;border-radius:6px;background:#24242c;color:#fff';
    numStrip.appendChild(offAllBtn);

    // Ярус 2: Матрица Cue & Timing / Status / Action в стиле Sidus Link Pro 2.0
    const matrixRow = document.createElement('div');
    matrixRow.style.cssText = 'display:grid;grid-template-columns:76px repeat(8,1fr) auto;gap:4px;align-items:stretch';

    const labelsCol = document.createElement('div');
    labelsCol.style.cssText = 'display:flex;flex-direction:column;justify-content:space-between;font-size:9px;font-weight:700;color:#8e8e93;padding:2px 0';
    labelsCol.innerHTML = '<span>Cue & Timing</span><span>Status</span><span>Action</span>';
    matrixRow.appendChild(labelsCol);

    const slotHeaderColors = ['#b93838','#9e7b2f','#2b7a58','#a67c2e','#a84438','#2e6eb5','#6b46c1','#2f855a'];
    for(let c = 0; c < 8; c++){
      const col = document.createElement('div');
      col.id = 's2CueCol_' + c;
      col.style.cssText = 'display:flex;flex-direction:column;gap:2px;background:#101014;border:1px solid #26262e;border-radius:6px;padding:2px';

      const topCard = document.createElement('div');
      topCard.id = 's2Top_' + c;
      topCard.style.cssText = `height:18px;border-radius:4px;background:${slotHeaderColors[c]};color:#fff;font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center;padding:0 3px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;cursor:pointer`;
      topCard.textContent = 'Empty';

      const midStat = document.createElement('div');
      midStat.id = 's2Mid_' + c;
      midStat.style.cssText = 'height:14px;border-radius:3px;background:#1c1c22;color:#aeaeb2;font-size:8.5px;font-weight:700;display:flex;align-items:center;justify-content:center';
      midStat.textContent = '-';

      const actBtn = document.createElement('button');
      actBtn.id = 's2Act_' + c;
      actBtn.className = 'b';
      actBtn.style.cssText = 'height:18px;min-height:18px;padding:0;font-size:9px;font-weight:900;text-align:center;border-radius:4px;background:#eab308!important;color:#000!important;border:none';
      actBtn.textContent = 'Next';

      const triggerSlot = () => {
        if(typeof runCue === 'function' && Array.isArray(cues) && cues[c]) runCue(c);
        else if(bank.children[c]) bank.children[c].click();
      };
      topCard.onclick = triggerSlot;
      actBtn.onclick = triggerSlot;

      col.append(topCard, midStat, actBtn);
      matrixRow.appendChild(col);
    }

    // Правый блок управления Cue (REC, UPD, GO, AUTO, Шаг) переносим в правую часть матрицы
    const rightCtrl = document.createElement('div');
    rightCtrl.style.cssText = 'display:flex;flex-direction:column;justify-content:space-between;gap:2px;padding-left:2px';
    if(shelf){
      const btns = [...shelf.querySelectorAll('button')];
      const topMini = document.createElement('div');
      topMini.style.cssText = 'display:flex;gap:3px';
      btns.slice(0, 4).forEach(b => {
        b.style.height = '22px'; b.style.minHeight = '22px'; b.style.padding = '0 6px'; b.style.fontSize = '9.5px';
        topMini.appendChild(b);
      });
      rightCtrl.appendChild(topMini);

      const stepBox = document.getElementById('cueStepBox');
      if(stepBox){
        stepBox.style.height = '24px';
        rightCtrl.appendChild(stepBox);
      }
      shelf.style.display = 'none';
    }
    matrixRow.appendChild(rightCtrl);

    bottomWrap.append(numStrip, matrixRow);
    dock.parentElement.insertBefore(bottomWrap, dock);
    dock.style.display = 'none';

    // Синхронизация падов 1..12 и карточек Cue & Timing в реальном времени
    setInterval(() => {
      for(let i = 0; i < 12; i++){
        const pb = document.getElementById('s2Pad_' + i);
        const eb = bank.children[i];
        const hasSlot = window.execSlots && window.execSlots[i];
        if(!pb) continue;
        const isAct = eb && eb.classList.contains('act');
        pb.style.opacity = hasSlot ? '1' : '0.45';
        pb.style.boxShadow = isAct ? '0 0 12px #fff, inset 0 0 0 2px #fff' : 'none';
        pb.title = hasSlot ? window.execSlots[i].name : ('Слот EXEC ' + (i + 1));
      }

      for(let c = 0; c < 8; c++){
        const topEl = document.getElementById('s2Top_' + c);
        const midEl = document.getElementById('s2Mid_' + c);
        const actEl = document.getElementById('s2Act_' + c);
        const cueObj = Array.isArray(cues) ? cues[c] : null;
        const exObj = window.execSlots && window.execSlots[c];
        if(!topEl || !midEl || !actEl) continue;

        if(cueObj){
          const isCur = typeof curCue === 'number' && curCue === c;
          topEl.textContent = (cueObj.name || ('Cue ' + (c + 1))) + ' (' + cueObj.fade + 's)';
          topEl.style.opacity = '1';
          midEl.textContent = isCur ? 'ACTIVE' : ('Hold ' + (cueObj.hold ?? 1.2) + 's');
          midEl.style.color = isCur ? '#34c759' : '#aeaeb2';
          actEl.textContent = isCur ? 'Active' : 'Next';
          actEl.style.background = isCur ? '#34c759' : '#eab308';
        } else if(exObj){
          topEl.textContent = exObj.name;
          topEl.style.opacity = '0.9';
          midEl.textContent = 'Exec';
          actEl.textContent = 'Go';
          actEl.style.background = '#d97706';
        } else {
          topEl.textContent = '—';
          topEl.style.opacity = '0.28';
          midEl.textContent = '-';
          actEl.textContent = 'Next';
          actEl.style.opacity = '0.35';
        }
      }
    }, 80);
  }, 600);
})();

// === ФИНАЛЬНАЯ ПОЛИРОВКА: УБИРАЕМ LIVE/AKAI + ЧИСТЫЙ РЯД НАД КЛАВИАТУРОЙ MA2 ===
(function(){
  const t = setInterval(() => {
    const modeBar = document.getElementById('sidusModeSwitch');
    const wing = document.getElementById('maWing');
    if(!modeBar || !wing) return;
    clearInterval(t);

    // 1. Убираем LIVE и виртуальную консоль Akai — оставляем только EDIT | PATCH
    localStorage.setItem('gd_sidus_mode', 'edit');
    window.sidusLockMode = 'edit';
    document.body.classList.remove('sidus-live');

    const btnLive = document.getElementById('btnModeLive');
    if(btnLive) btnLive.remove();
    modeBar.style.gridTemplateColumns = '1fr 1fr';

    const akaiConsole = document.getElementById('akaiCenterConsole');
    if(akaiConsole) akaiConsole.remove();

    const canvas = document.getElementById('layoutCanvas');
    if(canvas){
      canvas.style.display = 'block';
      canvas.style.flex = '1 1 auto';
      if(canvas.previousElementSibling) canvas.previousElementSibling.style.display = 'flex';
    }

    // 2. Убираем дубликат Backup и выравниваем блок над клавиатурой MA2
    const allBackups = [...document.querySelectorAll('#maBackupWrap, #btnMaBackup')];
    const rightP = wing.parentElement;
    if(rightP){
      [...rightP.children].forEach(el => {
        if(el.id !== 'maTopRow' && /backup/i.test(el.textContent) && !el.contains(wing)){
          el.remove();
        }
      });
    }

    // Гарантируем порядок над клавиатурой MA2: [Голос | RDM | Backup] -> [Текстовая команда] -> [Art-Net | MIDI] -> [MA2 Wing]
    const topRow = document.getElementById('maTopRow');
    const txtRow = document.getElementById('maTextCmdRow');
    const connRow = document.getElementById('maConnRow');
    const rdmBtn = document.getElementById('btnMaRdm');
    const bWrap = document.getElementById('maBackupWrap');

    if(topRow){
      topRow.style.display = 'grid';
      topRow.style.gridTemplateColumns = 'repeat(3, 1fr)';
      topRow.style.gap = '4px';
      topRow.style.marginBottom = '3px';
      if(rdmBtn && rdmBtn.parentElement !== topRow) topRow.appendChild(rdmBtn);
      if(bWrap && bWrap.parentElement !== topRow) topRow.appendChild(bWrap);
      rightP.insertBefore(topRow, wing);
    }
    if(txtRow){
      txtRow.style.marginBottom = '3px';
      rightP.insertBefore(txtRow, wing);
    }
    if(connRow){
      connRow.style.marginBottom = '3px';
      rightP.insertBefore(connRow, wing);
    }

    // 3. Делаем верхний ряд кнопок над плотом максимально компактным, чтобы не упирался в края
    const randBtn = document.getElementById('btnArrRand');
    if(randBtn && randBtn.parentElement){
      const box = randBtn.parentElement;
      box.style.gap = '2px';
      box.querySelectorAll('button').forEach(b => {
        b.style.padding = '2px 4px';
        b.style.minWidth = '22px';
        b.style.fontSize = '10.5px';
      });
    }
  }, 650);
})();

// === УНИВЕРСАЛЬНЫЙ РЕЖИМ DELETE (CTRL+D) В СТИЛЕ GRANDMA2 (ВКЛЮЧАЯ ОКНО AKAI И CUES) ===
(function(){
  const t = setInterval(() => {
    const delBtn = document.getElementById('maDelBtn');
    if(!delBtn || delBtn._ma2UniversalDel) return;
    clearInterval(t);
    delBtn._ma2UniversalDel = true;

    const st = document.createElement('style');
    st.textContent = `
      body.ma-del-active #sidus2NumPads button[id^="s2Pad_"],
      body.ma-del-active div[id^="s2CueCol_"],
      body.ma-del-active button[id^="akM64_"],
      body.ma-del-active #apcGrid button,
      body.ma-del-active #apcFaders button,
      body.ma-del-active #grpList .b,
      body.ma-del-active #fl .b {
        outline: 1.5px dashed #ff3b30 !important;
        cursor: crosshair !important;
      }
      body.ma-del-active:not(.sidus-live-mode) #layoutCanvas > div:not(#marqueeBox) {
        outline: 1.5px dashed #ff3b30 !important;
        cursor: crosshair !important;
      }
    `;
    document.head.appendChild(st);

    window.addEventListener('keydown', e => {
      if((e.ctrlKey || e.metaKey) && (e.code === 'KeyD' || (e.key && ['d','D','в','В'].includes(e.key)))){
        e.preventDefault();
        e.stopImmediatePropagation();
        if(window.setDeleteMode) window.setDeleteMode(!window.maDeleteMode);
      } else if(e.key === 'Escape' && window.maDeleteMode){
        if(window.setDeleteMode) window.setDeleteMode(false);
      }
    }, true);

    document.addEventListener('click', e => {
      if(!window.maDeleteMode) return;
      if(e.target === delBtn || delBtn.contains(e.target)) return;

      // 1. Окно маппинга AKAI APC MINI MK2 (#apcGrid и #apcFaders)
      const apcGrid = document.getElementById('apcGrid');
      if(apcGrid && apcGrid.contains(e.target)){
        const btn = e.target.closest('button');
        if(btn){
          e.stopImmediatePropagation(); e.preventDefault();
          const m = btn.textContent.match(/P(\d+)/i);
          const note = m ? +m[1] : (btn.dataset.note !== undefined ? +btn.dataset.note : -1);
          if(note >= 0 && window.apcMap && window.apcMap.notes && window.apcMap.notes[note]){
            delete window.apcMap.notes[note];
            if(window.saveApcMap) window.saveApcMap();
            if(window.renderApcGrid) window.renderApcGrid();
            if(window.syncApcClean) window.syncApcClean(true);
            const bar = document.getElementById('apcAssignBar');
            if(bar) bar.style.display = 'none';
          }
          window.setDeleteMode(false);
          return;
        }
      }

      const apcFaders = document.getElementById('apcFaders');
      if(apcFaders && apcFaders.contains(e.target)){
        const btn = e.target.closest('button');
        if(btn){
          e.stopImmediatePropagation(); e.preventDefault();
          const fIdx = [...apcFaders.children].indexOf(btn);
          const cc = fIdx >= 0 ? (48 + fIdx) : -1;
          if(cc >= 0 && window.apcMap && window.apcMap.cc && window.apcMap.cc[cc]){
            delete window.apcMap.cc[cc];
            if(window.saveApcMap) window.saveApcMap();
            if(window.renderApcGrid) window.renderApcGrid();
          }
          window.setDeleteMode(false);
          return;
        }
      }

      // 2. Виртуальная матрица Akai APC mini в центре (#akM64_0..63)
      const akPad = e.target.closest('button[id^="akM64_"]');
      if(akPad){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = +akPad.id.replace('akM64_', '');
        if(idx >= 0){
          if(idx < 12 && window.execSlots && window.execSlots[idx]){
            window.execSlots[idx] = null;
            localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));
            if(window.renderExecBank) window.renderExecBank();
          }
          if(window.apcMap && window.apcMap.notes && window.apcMap.notes[idx]){
            delete window.apcMap.notes[idx];
            if(window.saveApcMap) window.saveApcMap();
            if(window.syncApcClean) window.syncApcClean(true);
          }
        }
        window.setDeleteMode(false);
        return;
      }

      // 3. Нижние цветные пады 1..12 (#s2Pad_0..11)
      const padBtn = e.target.closest('button[id^="s2Pad_"]');
      if(padBtn){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = +padBtn.id.replace('s2Pad_', '');
        if(idx >= 0 && window.execSlots && window.execSlots[idx]){
          window.execSlots[idx] = null;
          localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));
          if(window.renderExecBank) window.renderExecBank();
        }
        window.setDeleteMode(false);
        return;
      }

      // 4. Карточки Cue & Timing / Status / Action в нижней матрице (#s2CueCol_0..7)
      const cueCol = e.target.closest('div[id^="s2CueCol_"]');
      if(cueCol){
        e.stopImmediatePropagation(); e.preventDefault();
        const idx = +cueCol.id.replace('s2CueCol_', '');
        if(idx >= 0){
          if(typeof cues !== 'undefined' && Array.isArray(cues) && cues[idx]){
            cues.splice(idx, 1);
            if(typeof curCue === 'number' && curCue >= cues.length) curCue = cues.length - 1;
            localStorage.setItem('gd_v4_cues', JSON.stringify(cues));
            if(typeof saveCues === 'function') saveCues();
            if(typeof rndCues === 'function') rndCues();
            if(typeof pushSync === 'function') pushSync();
          } else if(window.execSlots && window.execSlots[idx]){
            window.execSlots[idx] = null;
            localStorage.setItem('gd_exec_slots', JSON.stringify(window.execSlots));
            if(window.renderExecBank) window.renderExecBank();
          }
        }
        window.setDeleteMode(false);
        return;
      }

      // 5. Приборы на Layout View (только в режиме EDIT, в LIVE защищены)
      const canvas = document.getElementById('layoutCanvas');
      if(canvas && canvas.contains(e.target) && window.sidusLockMode !== 'live'){
        const nodes = [...canvas.children].filter(el => el.id !== 'marqueeBox');
        const node = nodes.find(n => n === e.target || n.contains(e.target));
        if(node){
          e.stopImmediatePropagation(); e.preventDefault();
          const idx = nodes.indexOf(node);
          if(idx >= 0 && typeof fx !== 'undefined' && Array.isArray(fx) && fx[idx]){
            fx.splice(idx, 1);
            if(typeof save === 'function') save();
            if(typeof ui === 'function') ui();
            if(typeof rnd === 'function') rnd();
            if(typeof rndLayout === 'function') rndLayout();
            if(window.renderSidusPatch) window.renderSidusPatch();
          }
          window.setDeleteMode(false);
          return;
        }
      }
    }, true);
  }, 400);
})();

// === ЭКСПОРТ ШОУ В GRANDMA2 И GRANDMA3 (.MVR + .XML МАКРОСЫ) ===
(function(){
  const escXml = s => String(s ?? '').replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/"/g,'&quot;');

  function dlBlob(name, blob){
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = name;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1500);
  }

  // Компактный сборщик ZIP (Store) для генерации настоящего .mvr архива без зависимостей
  function buildMvrZip(xmlText){
    const enc = new TextEncoder();
    const fnBytes = enc.encode('GeneralSceneDescription.xml');
    const data = enc.encode(xmlText);
    const crcTable = new Uint32Array(256);
    for(let i = 0; i < 256; i++){
      let c = i;
      for(let k = 0; k < 8; k++) c = (c & 1) ? (0xedb88320 ^ (c >>> 1)) : (c >>> 1);
      crcTable[i] = c;
    }
    let crc = 0xffffffff;
    for(let i = 0; i < data.length; i++) crc = crcTable[(crc ^ data[i]) & 0xff] ^ (crc >>> 8);
    crc = (crc ^ 0xffffffff) >>> 0;

    const lfh = new Uint8Array(30 + fnBytes.length);
    const dv1 = new DataView(lfh.buffer);
    dv1.setUint32(0, 0x04034b50, true); dv1.setUint16(4, 20, true);
    dv1.setUint32(14, crc, true); dv1.setUint32(18, data.length, true); dv1.setUint32(22, data.length, true);
    dv1.setUint16(26, fnBytes.length, true);
    lfh.set(fnBytes, 30);

    const cdh = new Uint8Array(46 + fnBytes.length);
    const dv2 = new DataView(cdh.buffer);
    dv2.setUint32(0, 0x02014b50, true); dv2.setUint16(4, 20, true); dv2.setUint16(6, 20, true);
    dv2.setUint32(16, crc, true); dv2.setUint32(20, data.length, true); dv2.setUint32(24, data.length, true);
    dv2.setUint16(28, fnBytes.length, true);
    cdh.set(fnBytes, 46);

    const eocd = new Uint8Array(22);
    const dv3 = new DataView(eocd.buffer);
    dv3.setUint32(0, 0x06054b50, true);
    dv3.setUint16(8, 1, true); dv3.setUint16(10, 1, true);
    dv3.setUint32(12, cdh.length, true);
    dv3.setUint32(16, lfh.length + data.length, true);

    return new Blob([lfh, data, cdh, eocd], { type: 'application/octet-stream' });
  }

  window.exportToMA2 = function(){
    const list = Array.isArray(fx) ? fx : [];
    const grps = Array.isArray(groups) ? groups : [];
    const seq = Array.isArray(cues) ? cues : [];
    const univ = (window.netCfg && Number(window.netCfg.univ) >= 0) ? (Number(window.netCfg.univ) + 1) : 1;

    // 1. grandMA2 XML Layer Patch
    let patchXml = '<?xml version="1.0" encoding="utf-8"?>\n<MA xmlns:xsi="http://w3.org" xmlns="http://malighting.de" xsi:schemaLocation="http://malighting.de http://malighting.de" major_vers="3" minor_vers="9" stream_vers="60">\n  <Layer name="GafferDesk_Patch">\n';
    list.forEach((f, idx) => {
      const fixId = idx + 1;
      const x = ((Number(f.lx) || 0) / 50).toFixed(2);
      const y = (-(Number(f.ly) || 0) / 50).toFixed(2);
      patchXml += `    <Fixture fix_id="${fixId}" name="${escXml(f.n)}">\n      <SubFixture index="0">\n        <Patch>${univ}.${Number(f.a) || 1}</Patch>\n        <AbsolutePosition x="${x}" y="${y}" z="0.00" />\n      </SubFixture>\n    </Fixture>\n`;
    });
    patchXml += '  </Layer>\n</MA>';
    dlBlob('GafferDesk_MA2_Patch.xml', new Blob([patchXml], { type: 'application/xml' }));

    // 2. grandMA2 Macro для групп и Cues
    let lines = [];
    lines.push('ClearAll');
    grps.forEach((g, gi) => {
      const ids = (g.ids || []).map(id => list.findIndex(x => x.id === id) + 1).filter(n => n > 0);
      if(ids.length){
        lines.push(`Fixture ${ids.join(' + ')}`);
        lines.push(`Store Group ${gi + 1} "${escXml(g.name)}" /o`);
        lines.push('ClearAll');
      }
    });
    seq.forEach((c, ci) => {
      lines.push('ClearAll');
      (c.st || []).forEach(s => {
        const fixId = list.findIndex(x => x.id === s.id) + 1;
        if(fixId > 0 && Number(s.d) > 0){
          lines.push(`Fixture ${fixId} At ${Math.round(Number(s.d))}`);
        }
      });
      const fade = Number(c.fade ?? 0.3).toFixed(1);
      lines.push(`Store Cue ${ci + 1} "${escXml(c.name || ('Cue ' + (ci + 1)))}" Fade ${fade} /o`);
    });
    lines.push('ClearAll');

    let macroXml = '<?xml version="1.0" encoding="utf-8"?>\n<MA xmlns="http://malighting.de" major_vers="3" minor_vers="9" stream_vers="60">\n  <Macro index="1" name="GafferDesk_BuildShow">\n';
    lines.forEach((cmd, i) => {
      macroXml += `    <Macroline index="${i + 1}">\n      <text>${escXml(cmd)}</text>\n    </Macroline>\n`;
    });
    macroXml += '  </Macro>\n</MA>';
    setTimeout(() => dlBlob('GafferDesk_MA2_Macro.xml', new Blob([macroXml], { type: 'application/xml' })), 350);
  };

  window.exportToMA3 = function(){
    const list = Array.isArray(fx) ? fx : [];
    const grps = Array.isArray(groups) ? groups : [];
    const seq = Array.isArray(cues) ? cues : [];
    const univ = (window.netCfg && Number(window.netCfg.univ) >= 0) ? (Number(window.netCfg.univ) + 1) : 1;

    // 1. Стандартный MVR (GeneralSceneDescription.xml внутри .mvr)
    let mvrXml = '<?xml version="1.0" encoding="UTF-8"?>\n<GeneralSceneDescription verMajor="1" verMinor="6" provider="GafferDeskPro" providerVersion="1.0">\n  <Scene>\n    <Layers>\n      <Layer name="GafferDesk_Rig" uuid="11111111-1111-1111-1111-111111111111">\n        <ChildList>\n';
    list.forEach((f, idx) => {
      const fixId = idx + 1;
      const dmxAbs = (univ - 1) * 512 + (Number(f.a) || 1);
      const xMm = Math.round((Number(f.lx) || 0) * 20);
      const yMm = Math.round(-(Number(f.ly) || 0) * 20);
      const uid = '00000000-0000-4000-8000-' + String(fixId).padStart(12, '0');
      mvrXml += `          <Fixture name="${escXml(f.n)}" uuid="${uid}">\n            <Matrix>{1,0,0}{0,1,0}{0,0,1}{${xMm},${yMm},0}</Matrix>\n            <FixtureID>${fixId}</FixtureID>\n            <Addresses>\n              <Address break="0">${dmxAbs}</Address>\n            </Addresses>\n          </Fixture>\n`;
    });
    mvrXml += '        </ChildList>\n      </Layer>\n    </Layers>\n  </Scene>\n</GeneralSceneDescription>';
    dlBlob('GafferDesk_MA3.mvr', buildMvrZip(mvrXml));

    // 2. grandMA3 Macro XML для групп и Sequence Cues
    let lines = ['ClearAll'];
    grps.forEach((g, gi) => {
      const ids = (g.ids || []).map(id => list.findIndex(x => x.id === id) + 1).filter(n => n > 0);
      if(ids.length){
        lines.push(`Fixture ${ids.join(' + ')}`);
        lines.push(`Store Group ${gi + 1} "${escXml(g.name)}" /Overwrite`);
        lines.push('ClearAll');
      }
    });
    seq.forEach((c, ci) => {
      lines.push('ClearAll');
      (c.st || []).forEach(s => {
        const fixId = list.findIndex(x => x.id === s.id) + 1;
        if(fixId > 0 && Number(s.d) > 0){
          lines.push(`Fixture ${fixId} At ${Math.round(Number(s.d))}`);
        }
      });
      const fade = Number(c.fade ?? 0.3).toFixed(1);
      lines.push(`Store Sequence 1 Cue ${ci + 1} "${escXml(c.name || ('Cue ' + (ci + 1)))}" CueFade ${fade} /Overwrite`);
    });
    lines.push('ClearAll');

    let ma3Xml = '<?xml version="1.0" encoding="UTF-8"?>\n<GMA3 DataVersion="1.9.7.0">\n  <Macro Name="GafferDesk_BuildShow">\n';
    lines.forEach(cmd => {
      ma3Xml += `    <MacroLine Command="${escXml(cmd)}" />\n`;
    });
    ma3Xml += '  </Macro>\n</GMA3>';
    setTimeout(() => dlBlob('GafferDesk_MA3_Macro.xml', new Blob([ma3Xml], { type: 'application/xml' })), 350);
  };

  const t = setInterval(() => {
    const drop = document.getElementById('maBackupDrop');
    if(!drop || document.getElementById('dropExportMA2')) return;
    clearInterval(t);

    const b2 = document.createElement('button');
    b2.id = 'dropExportMA2'; b2.className = 'b';
    b2.style.cssText = 'padding:8px 10px;font-size:12px;font-weight:700;color:#ffcc00;border-color:rgba(255,204,0,0.45)';
    b2.textContent = '📤 Экспорт grandMA2 (.xml)';
    b2.onclick = () => { drop.style.display = 'none'; window.exportToMA2(); };

    const b3 = document.createElement('button');
    b3.id = 'dropExportMA3'; b3.className = 'b';
    b3.style.cssText = 'padding:8px 10px;font-size:12px;font-weight:700;color:#5ac8fa;border-color:rgba(90,200,250,0.45)';
    b3.textContent = '📤 Экспорт grandMA3 (.mvr/.xml)';
    b3.onclick = () => { drop.style.display = 'none'; window.exportToMA3(); };

    drop.append(b2, b3);
  }, 400);
})();

// === ПЕРЕНОС КНОПКИ СЕТЬ И ПРОЕКТ В ШАПКУ ===
(function(){
  const t = setInterval(() => {
    const bar = document.querySelector('.topbar');
    const net = document.getElementById('netBadge');
    const ipInp = document.getElementById('inpNetIp');
    if(!bar || !net || !ipInp || document.getElementById('gdTopSettingsBtn')) return;
    clearInterval(t);

    const netModal = ipInp.closest('.modal');

    // Создаём понятную кнопку в верхней шапке сразу после логотипа GAFFERDESK PRO
    const topBtn = document.createElement('button');
    topBtn.id = 'gdTopSettingsBtn';
    topBtn.className = 'b';
    topBtn.style.cssText = 'display:inline-flex;align-items:center;gap:6px;padding:6px 12px;font-size:12px;font-weight:800;border:1.5px solid #ff9500;background:#1c1c24;color:#fff;border-radius:8px;margin-left:12px;cursor:pointer;white-space:nowrap';
    topBtn.innerHTML = '<span>⚙️ Сеть и Проект</span><span id="gdTopNetDot" style="font-size:11px;color:#34c759">●</span>';

    topBtn.onclick = () => {
      if(netModal) netModal.classList.add('open');
      else net.click();
    };

    // Вставляем сразу после логотипа в шапке
    if(bar.firstElementChild){
      bar.firstElementChild.insertAdjacentElement('afterend', topBtn);
    } else {
      bar.prepend(topBtn);
    }

    // Прячем старую мелкую плашку снизу, чтобы не дублировалась
    net.style.display = 'none';

    // Синхронизируем статус IP/Universe прямо на кнопке в шапке
    setInterval(() => {
      const dot = document.getElementById('gdTopNetDot');
      if(!dot) return;
      const cfg = window.netCfg || {};
      const u = Number(cfg.univ) || 0;
      const ip = cfg.ip || '192.168.4.1';
      dot.textContent = `• U${u} (${ip})`;
    }, 600);
  }, 400);
})();

// === ГАРАНТИРОВАННАЯ ВСТАВКА БЛОКА ПРОЕКТОВ В ОКНО ART-NET (С ПОЛНЫМ НОВЫМ ПРОЕКТОМ) ===
(function(){
  setInterval(() => {
    const scanBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Найти ноды'));
    if(!scanBtn) return;
    const mbox = scanBtn.closest('.mbox');
    if(!mbox || document.getElementById('gdUnifiedProjectBoxV2')) return;

    const oldBox = document.getElementById('gdUnifiedProjectBox');
    if(oldBox) oldBox.remove();

    mbox.style.maxHeight = '92vh';
    mbox.style.overflowY = 'auto';

    const sec = document.createElement('div');
    sec.id = 'gdUnifiedProjectBoxV2';
    sec.style.cssText = 'display:flex;flex-direction:column;gap:6px;border-top:1px solid rgba(255,255,255,0.16);padding-top:10px;margin-top:4px';
    sec.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:11px;font-weight:800;color:#ff9500;letter-spacing:0.5px">ПРОЕКТ И ЭКСПОРТ ШОУ</span>
        <button type="button" class="b" id="uniBtnNewShow2" style="padding:4px 10px;font-size:11px;font-weight:800;background:rgba(255,69,58,0.16)!important;color:#ff453a!important;border-color:rgba(255,69,58,0.55)">Новый проект</button>
      </div>
      <div style="display:flex;gap:6px">
        <button type="button" class="b" id="uniBtnSaveJson2" style="flex:1;padding:7px 8px;font-size:11px;font-weight:800;border-color:#ff9500;color:#ff9500;text-align:center">Сохранить (.json)</button>
        <button type="button" class="b" id="uniBtnLoadJson2" style="flex:1;padding:7px 8px;font-size:11px;font-weight:800;border-color:#5ac8fa;color:#5ac8fa;text-align:center">Загрузить (.json)</button>
      </div>
      <div style="display:flex;gap:6px">
        <button type="button" class="b" id="uniBtnMa2_2" style="flex:1;padding:6px 8px;font-size:11px;font-weight:700;color:#ffcc00;text-align:center">grandMA2 (.xml)</button>
        <button type="button" class="b" id="uniBtnMa3_2" style="flex:1;padding:6px 8px;font-size:11px;font-weight:700;color:#34c759;text-align:center">grandMA3 (.mvr)</button>
      </div>
    `;

    mbox.insertBefore(sec, mbox.lastElementChild);

    document.getElementById('uniBtnSaveJson2').onclick = () => {
      const data = {
        app: 'GafferDeskPro',
        date: new Date().toISOString(),
        fx, groups, cues,
        execSlots: window.execSlots || [],
        apcMap: window.apcMap || { notes: {}, cc: {} },
        apcIdleWhite: !!window.apcIdleWhite,
        netCfg: window.netCfg || {}
      };
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' }));
      a.download = 'GafferDesk_Show_' + new Date().toISOString().slice(0, 10) + '.json';
      document.body.appendChild(a);
      a.click();
      setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
    };

    document.getElementById('uniBtnLoadJson2').onclick = () => {
      const inp = document.getElementById('inpImportFile') || document.createElement('input');
      inp.type = 'file';
      inp.accept = '*/*';
      inp.onchange = ev => {
        const f = ev.target.files && ev.target.files[0];
        if(!f) return;
        const r = new FileReader();
        r.onload = e => {
          try {
            const d = JSON.parse(e.target.result);
            if(Array.isArray(d.fx)){ fx.length = 0; d.fx.forEach(x => fx.push(x)); save(); }
            if(Array.isArray(d.groups)){ groups.length = 0; d.groups.forEach(g => groups.push(g)); saveGrp(); }
            if(Array.isArray(d.cues)){ cues.length = 0; d.cues.forEach(c => cues.push(c)); saveCues(); }
            if(Array.isArray(d.execSlots)){ window.execSlots = d.execSlots; localStorage.setItem('gd_exec_slots', JSON.stringify(d.execSlots)); if(window.renderExecBank) window.renderExecBank(); }
            if(d.apcMap){ window.apcMap = d.apcMap; if(window.saveApcMap) window.saveApcMap(); if(window.syncApcClean) window.syncApcClean(true); }
            ui(); rnd(); rndLayout(); rndCues();
            if(window.renderSidusPatch) window.renderSidusPatch();
            alert('Шоу загружено! Приборов: ' + fx.length + ', Cues: ' + cues.length);
          } catch(err){ alert('Ошибка чтения файла шоу'); }
          inp.value = '';
        };
        r.readAsText(f);
      };
      inp.click();
    };

    document.getElementById('uniBtnMa2_2').onclick = () => { if(window.exportToMA2) window.exportToMA2(); };
    document.getElementById('uniBtnMa3_2').onclick = () => { if(window.exportToMA3) window.exportToMA3(); };

    // Полная очистка всего проекта (приборы, группы, Cues, Executors, эффект)
    document.getElementById('uniBtnNewShow2').onclick = () => {
      if(!confirm('Создать НОВЫЙ ПРОЕКТ?\nВсе приборы, группы, Cues и слоты Executor будут полностью очищены!')) return;
      if(window.offEverythingMA) window.offEverythingMA();
      if(Array.isArray(fx)){ fx.length = 0; localStorage.setItem('gd_v4_fx', '[]'); }
      if(Array.isArray(groups)){ groups.length = 0; if(typeof saveGrp === 'function') saveGrp(); }
      if(Array.isArray(cues)){ cues.length = 0; if(typeof saveCues === 'function') saveCues(); }
      window.execSlots = [];
      localStorage.setItem('gd_exec_slots', '[]');
      if(typeof curCue !== 'undefined') curCue = -1;
      if(typeof autoLoop !== 'undefined') autoLoop = false;
      if(typeof clearTimeout === 'function' && typeof autoTmr !== 'undefined') clearTimeout(autoTmr);
      if(window.renderExecBank) window.renderExecBank();
      if(typeof ui === 'function') ui();
      if(typeof rnd === 'function') rnd();
      if(typeof rndLayout === 'function') rndLayout();
      if(typeof rndCues === 'function') rndCues();
      if(window.renderSidusPatch) window.renderSidusPatch();
      if(typeof pushSync === 'function') pushSync();
      const modal = mbox.closest('.modal');
      if(modal) modal.classList.remove('open');
    };
  }, 350);
})();

// === УМНАЯ АДРЕСАЦИЯ ПО КРУГЛЫМ ДЕСЯТКАМ (10 • 20 • 30) И СКРЫТИЕ ЧЁТ/НЕЧЁТ ===
(function(){
  window.nextRoundTenAddr = function(prevStart, prevChannels){
    const nextFree = prevStart + prevChannels;
    return Math.ceil(nextFree / 10) * 10;
  };

  setInterval(() => {
    document.querySelectorAll('button, label').forEach(el => {
      if(el.id === 'btnRoundTensPatch' || el.id === 'chkAddRoundTens' || el.contains(document.getElementById('chkAddRoundTens'))) return;
      const txt = (el.textContent || '').trim();
      if(/ч[её]т|неч[её]т|через\s*1|even|odd/i.test(txt)){
        el.style.display = 'none';
      }
    });
  }, 350);

  const t = setInterval(() => {
    const tools = document.getElementById('centerPatchTools');
    if(!tools || document.getElementById('btnRoundTensPatch')) return;
    clearInterval(t);

    const rBtn = document.createElement('button');
    rBtn.id = 'btnRoundTensPatch';
    rBtn.className = 'b';
    rBtn.style.cssText = 'padding:6px 12px;font-size:11px;font-weight:800;color:#34c759;border-color:rgba(52,199,89,0.45)';
    rBtn.textContent = '🔟 10 • 20 • 30';
    rBtn.title = 'Выровнять адреса приборов по десяткам (например: 1, 20, 40, 60...)';
    rBtn.onclick = () => {
      if(!Array.isArray(fx) || !fx.length) return;
      let cur = Math.max(1, Number(fx[0].a) || 1);
      let prevCh = 1;
      fx.forEach((f, idx) => {
        const pr = typeof getProf === 'function' ? getProf(f.p) : { ch: 8 };
        if(idx === 0){
          f.a = cur;
        } else {
          cur = window.nextRoundTenAddr(cur, prevCh);
          if(cur <= 512) f.a = cur;
        }
        prevCh = pr.ch || 1;
      });
      if(typeof save === 'function') save();
      if(typeof ui === 'function') ui();
      if(typeof rnd === 'function') rnd();
      if(typeof rndLayout === 'function') rndLayout();
      if(window.renderSidusPatch) window.renderSidusPatch();
    };
    tools.appendChild(rBtn);
  }, 400);

  const mWait = setInterval(() => {
    const confirmBtn = document.getElementById('btnConfirmPatch');
    const qtyInp = document.getElementById('pQty');
    if(!confirmBtn || !qtyInp || document.getElementById('chkAddRoundTens')) return;
    clearInterval(mWait);

    const qtyRow = qtyInp.parentElement;
    const optRow = document.createElement('label');
    optRow.style.cssText = 'display:flex;align-items:center;gap:8px;font-size:12px;font-weight:800;color:#34c759;background:#16161c;padding:7px 10px;border-radius:8px;border:1px solid rgba(52,199,89,0.35);cursor:pointer';
    optRow.innerHTML = '<input type="checkbox" id="chkAddRoundTens" style="width:16px;height:16px;accent-color:#34c759"><span>🔟 10 • 20 • 30 (шаг по десяткам)</span>';
    qtyRow.parentElement.insertBefore(optRow, qtyRow.nextSibling);

    const btnAdd = document.getElementById('btnAdd');
    if(btnAdd){
      btnAdd.addEventListener('click', () => {
        setTimeout(() => {
          const chk = document.getElementById('chkAddRoundTens');
          const pa = document.getElementById('pa');
          if(chk && chk.checked && pa && Array.isArray(fx) && fx.length){
            const last = fx[fx.length - 1];
            const pr = typeof getProf === 'function' ? getProf(last.p) : { ch: 1 };
            pa.value = Math.min(512, window.nextRoundTenAddr(last.a, pr.ch));
          }
        }, 30);
      });
    }

    confirmBtn.addEventListener('click', e => {
      const chk = document.getElementById('chkAddRoundTens');
      if(!chk || !chk.checked) return;
      e.stopImmediatePropagation();

      const pModel = document.getElementById('pModel');
      const pa = document.getElementById('pa');
      const pn = document.getElementById('pn');
      const modal = document.getElementById('modal');

      const pr = getProf(pModel.value);
      let a = Math.max(1, +pa.value || 1);
      const cnt = Math.min(64, Math.max(1, +qtyInp.value || 1));
      const base = pn.value.trim() || pr.tag;

      for(let i = 0; i < cnt; i++){
        if(a > 512) break;
        const idx = fx.length;
        fx.push({
          id: Date.now() + i,
          n: base + (cnt > 1 ? ' ' + (i + 1) : ''),
          a: a,
          p: pr.id,
          mode: 'cct', d: 0, cd: 0, c: 5600, t: 0, h: 0, sat: 100, e: 'none', s: 1,
          lx: 24 + (idx % 3) * 135,
          ly: 20 + Math.floor(idx / 3) * 95
        });
        a = window.nextRoundTenAddr(a, pr.ch);
      }
      save();
      if(modal) modal.classList.remove('open');
      ui(); rnd(); rndLayout();
      if(window.renderSidusPatch) window.renderSidusPatch();
    }, true);
  }, 400);
})();

// === РАЗДЕЛЬНЫЕ КНОПКИ SOLO, MULTI И ALL ===
(function(){
  const t = setInterval(() => {
    const oldBtn = document.getElementById('selModeBtn');
    const btnAll = document.getElementById('btnAll');
    const btnNone = document.getElementById('btnNone');
    if(!oldBtn || !btnAll || document.getElementById('btnModeSolo')) return;
    clearInterval(t);

    // Прячем лишнюю кнопку "Solo" и кнопку "Сброс" (#btnNone)
    [...btnAll.parentElement.querySelectorAll('button')].forEach(b => {
      if(b.id !== 'btnAll' && b.id !== 'btnAdd' && /^solo$/i.test((b.textContent || '').trim())){
        b.style.display = 'none';
      }
    });
    if(btnNone) btnNone.style.display = 'none';

    // Делаем ALL крупной и ровной в одном ряду с SOLO и MULTI
    btnAll.textContent = 'ALL';
    btnAll.style.flex = '1';
    btnAll.style.fontWeight = '900';
    btnAll.style.fontSize = '11px';
    btnAll.style.padding = '7px 4px';

    const wrap = document.createElement('div');
    wrap.id = 'soloMultiWrap';
    wrap.style.cssText = 'display:flex;gap:4px;flex:2';
    wrap.innerHTML = `
      <button class="b act" id="btnModeSolo" style="flex:1;text-align:center;padding:7px 4px;font-size:11px;font-weight:900">SOLO</button>
      <button class="b" id="btnModeMulti" style="flex:1;text-align:center;padding:7px 4px;font-size:11px;font-weight:900">MULTI</button>
    `;

    oldBtn.parentNode.insertBefore(wrap, oldBtn);
    oldBtn.style.display = 'none';

    const btnSolo = document.getElementById('btnModeSolo');
    const btnMulti = document.getElementById('btnModeMulti');

    window.setSelectMode = function(isMulti){
      window.multiSelectMode = !!isMulti;
      btnSolo.classList.toggle('act', !window.multiSelectMode);
      btnMulti.classList.toggle('act', window.multiSelectMode);
      btnSolo.style.backgroundColor = !window.multiSelectMode ? '#007aff' : '';
      btnSolo.style.color = !window.multiSelectMode ? '#fff' : '';
      btnMulti.style.backgroundColor = window.multiSelectMode ? '#ff9500' : '';
      btnMulti.style.color = window.multiSelectMode ? '#000' : '';

      if(!window.multiSelectMode && Array.isArray(fx)){
        const firstActive = fx.find(x => x.s);
        fx.forEach(x => x.s = 0);
        if(firstActive) firstActive.s = 1;
        if(typeof ui === 'function') ui();
        if(typeof rnd === 'function') rnd();
        if(typeof rndLayout === 'function') rndLayout();
      }
    };

    btnSolo.onclick = () => window.setSelectMode(false);
    btnMulti.onclick = () => window.setSelectMode(true);

    window.setSelectMode(false);
  }, 300);
})();

// === ЧИСТЫЙ РЯД КНОПОК SOLO / MULTI / ALL (V2) ===
(function(){
  const t = setInterval(() => {
    const btnAll = document.getElementById('btnAll');
    if(!btnAll || document.getElementById('btnModeSoloV2')) return;
    clearInterval(t);

    const row = btnAll.parentElement;

    // Удаляем старые дубликаты SOLO/MULTI и скрываем selModeBtn, лишнюю Solo и Сброс (#btnNone)
    const oldWrap = document.getElementById('soloMultiWrap');
    if(oldWrap) oldWrap.remove();
    const oldSel = document.getElementById('selModeBtn');
    if(oldSel) oldSel.style.display = 'none';
    const btnNone = document.getElementById('btnNone');
    if(btnNone) btnNone.style.display = 'none';

    [...row.querySelectorAll('button')].forEach(b => {
      if(b.id !== 'btnAll' && b.id !== 'btnAdd'){
        b.style.display = 'none';
      }
    });

    // Настраиваем кнопку ALL
    btnAll.textContent = 'ALL';
    btnAll.style.flex = '1';
    btnAll.style.fontWeight = '900';
    btnAll.style.fontSize = '11px';
    btnAll.style.padding = '7px 4px';
    btnAll.style.textAlign = 'center';

    // Создаём чистые SOLO и MULTI перед ALL
    const btnSolo = document.createElement('button');
    btnSolo.id = 'btnModeSoloV2';
    btnSolo.className = 'b act';
    btnSolo.textContent = 'SOLO';
    btnSolo.style.cssText = 'flex:1;text-align:center;padding:7px 4px;font-size:11px;font-weight:900';

    const btnMulti = document.createElement('button');
    btnMulti.id = 'btnModeMultiV2';
    btnMulti.className = 'b';
    btnMulti.textContent = 'MULTI';
    btnMulti.style.cssText = 'flex:1;text-align:center;padding:7px 4px;font-size:11px;font-weight:900';

    row.insertBefore(btnSolo, btnAll);
    row.insertBefore(btnMulti, btnAll);

    window.setSelectMode = function(isMulti){
      window.multiSelectMode = !!isMulti;
      btnSolo.classList.toggle('act', !window.multiSelectMode);
      btnMulti.classList.toggle('act', window.multiSelectMode);
      btnSolo.style.backgroundColor = !window.multiSelectMode ? '#007aff' : '';
      btnSolo.style.color = !window.multiSelectMode ? '#fff' : '';
      btnMulti.style.backgroundColor = window.multiSelectMode ? '#ff9500' : '';
      btnMulti.style.color = window.multiSelectMode ? '#000' : '';

      if(!window.multiSelectMode && Array.isArray(fx)){
        const firstActive = fx.find(x => x.s);
        fx.forEach(x => x.s = 0);
        if(firstActive) firstActive.s = 1;
        if(typeof ui === 'function') ui();
        if(typeof rnd === 'function') rnd();
        if(typeof rndLayout === 'function') rndLayout();
      }
    };

    btnSolo.onclick = () => window.setSelectMode(false);
    btnMulti.onclick = () => window.setSelectMode(true);
    window.setSelectMode(false);
  }, 300);
})();
// === ПЕРЕНОС УПРАВЛЕНИЯ ART-NET / sACN В ВЕРХНЮЮ ПАНЕЛЬ (.topbar) ===
(function(){
  const t = setInterval(() => {
    const bar = document.querySelector('.topbar');
    const netBadge = document.getElementById('netBadge');
    const midiBadge = document.getElementById('midiBadge');
    const topBtn = document.getElementById('gdTopSettingsBtn');
    const connRow = document.getElementById('maConnRow');
    if(!bar || !netBadge) return;
    clearInterval(t);

    bar.style.cssText = 'display:flex !important;align-items:center;justify-content:space-between;gap:8px;padding:4px 12px;min-height:32px;background:#141418;border-bottom:1px solid #2c2c34;flex-shrink:0';

    if(topBtn) topBtn.remove();

    const artGroup = document.createElement('div');
    artGroup.id = 'topArtNetBar';
    artGroup.style.cssText = 'display:flex;align-items:center;gap:6px';

    netBadge.style.cssText = 'display:inline-flex !important;align-items:center;gap:6px;background:#1c1c24;padding:4px 10px;border-radius:8px;border:1.5px solid #007aff;cursor:pointer;font-size:11px;height:24px;box-sizing:border-box';

    const quickPollBtn = document.createElement('button');
    quickPollBtn.id = 'btnTopArtPoll';
    quickPollBtn.className = 'b';
    quickPollBtn.textContent = '🔍 Ноды';
    quickPollBtn.title = 'Быстрый поиск Art-Net нод в сети';
    quickPollBtn.style.cssText = 'padding:3px 8px;font-size:10px;font-weight:800;height:24px;min-height:24px;border-radius:7px;color:#5ac8fa;border-color:rgba(90,200,250,0.45)';
    quickPollBtn.onclick = () => {
      netBadge.click();
      setTimeout(() => {
        const scanB = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Найти ноды'));
        if(scanB) scanB.click();
      }, 60);
    };

    const projBtn = document.createElement('button');
    projBtn.id = 'btnTopProject';
    projBtn.className = 'b';
    projBtn.textContent = '📁 Проект';
    projBtn.title = 'Сохранить, загрузить или создать новый проект';
    projBtn.style.cssText = 'padding:3px 9px;font-size:10px;font-weight:800;height:24px;min-height:24px;border-radius:7px;color:#ff9500;border-color:rgba(255,149,0,0.45)';
    projBtn.onclick = () => netBadge.click();

    artGroup.append(netBadge, quickPollBtn, projBtn);

    const rightGroup = document.createElement('div');
    rightGroup.style.cssText = 'display:flex;align-items:center;gap:6px';
    if(midiBadge){
      midiBadge.style.cssText = 'display:inline-flex !important;align-items:center;gap:5px;background:#1c1c24;padding:4px 9px;border-radius:8px;border:1px solid #32323a;cursor:pointer;font-size:11px;height:24px;box-sizing:border-box';
      rightGroup.appendChild(midiBadge);
    }

    bar.innerHTML = '';
    bar.append(artGroup, rightGroup);

    if(connRow && !connRow.children.length){
      connRow.remove();
    }
  }, 700);
})();

// === ПЕРЕНОС УПРАВЛЕНИЯ ART-RDM ВНУТРЬ ОКНА НАСТРОЕК ART-NET / sACN ===
(function(){
  const t = setInterval(() => {
    const scanNodesBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Найти ноды'));
    const rdmBtnTop = document.getElementById('btnMaRdm');
    const topRow = document.getElementById('maTopRow');
    if(!scanNodesBtn) return;
    clearInterval(t);

    const mbox = scanNodesBtn.closest('.mbox');
    if(!mbox || document.getElementById('artNetRdmSection')) return;

    // 1. Убираем старую кнопку RDM над клавиатурой MA2 и выравниваем ряд [Голос | Backup]
    if(rdmBtnTop) rdmBtnTop.remove();
    if(topRow){
      topRow.style.gridTemplateColumns = '1fr 1fr';
    }

    // 2. Создаём встроенную секцию ART-RDM внутри окна Art-Net / sACN
    const nodesWrap = scanNodesBtn.closest('div').parentElement;
    const rdmSec = document.createElement('div');
    rdmSec.id = 'artNetRdmSection';
    rdmSec.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#121216;border:1px solid #2c4a3e;border-radius:9px;padding:7px';

    const hdr = document.createElement('div');
    hdr.style.cssText = 'display:flex;justify-content:space-between;align-items:center';
    const title = document.createElement('span');
    title.style.cssText = 'font-size:10px;font-weight:800;color:#34c759;letter-spacing:0.4px';
    title.textContent = 'ART-RDM ПРИБОРЫ (АДРЕСАЦИЯ И IDENTIFY)';

    const scanRdmBtn = document.createElement('button');
    scanRdmBtn.type = 'button';
    scanRdmBtn.id = 'btnNetRdmScan';
    scanRdmBtn.className = 'b';
    scanRdmBtn.textContent = '🔍 Поиск RDM';
    scanRdmBtn.style.cssText = 'padding:3px 8px;font-size:10px;font-weight:800;color:#34c759;border-color:rgba(52,199,89,0.5)';
    hdr.append(title, scanRdmBtn);

    const rdmList = document.createElement('div');
    rdmList.id = 'netRdmDevicesList';
    rdmList.style.cssText = 'display:flex;flex-direction:column;gap:4px;max-height:135px;overflow-y:auto';
    rdmList.innerHTML = '<span style="font-size:11px;color:#636366">Нажмите «Поиск RDM» для сканирования устройств по Art-RDM...</span>';

    rdmSec.append(hdr, rdmList);
    nodesWrap.insertAdjacentElement('afterend', rdmSec);

    function drawNetRdmList(){
      const list = window.rdmFoundList || [];
      rdmList.innerHTML = '';
      if(!list.length){
        rdmList.innerHTML = '<span style="font-size:11px;color:#8e8e93">Ожидание ответов ArtTodData / ArtRdm...</span>';
        return;
      }
      list.forEach(dev => {
        const uidFmt = (dev.uid.match(/.{1,4}/g) || [dev.uid]).join(':');
        const row = document.createElement('div');
        row.style.cssText = 'display:grid;grid-template-columns:98px 1fr 96px 46px 68px;gap:4px;align-items:center;background:#1c1c22;padding:4px 6px;border-radius:6px;border:1px solid #2e2e36;font-size:10.5px';

        const uEl = document.createElement('span');
        uEl.style.cssText = 'font-family:monospace;font-size:9.5px;color:#5ac8fa';
        uEl.textContent = uidFmt;

        const nEl = document.createElement('span');
        nEl.style.cssText = 'font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        nEl.textContent = dev.label + (dev.ch ? ' (' + dev.ch + 'ch)' : '');

        const aBox = document.createElement('div');
        aBox.style.cssText = 'display:flex;gap:3px;align-items:center';
        const aInp = document.createElement('input');
        aInp.type = 'number'; aInp.min = '1'; aInp.max = '512'; aInp.value = dev.addr;
        aInp.style.cssText = 'width:42px;background:#0b0b0e;color:#34c759;border:1px solid #3a3a45;border-radius:4px;padding:2px;font-size:10.5px;font-weight:800;text-align:center';
        aInp.onkeydown = e => e.stopPropagation();

        const setB = document.createElement('button');
        setB.type = 'button'; setB.className = 'b'; setB.textContent = 'Set';
        setB.style.cssText = 'padding:2px 5px;font-size:9.5px;font-weight:800';
        setB.onclick = () => {
          if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'RDM_SET_ADDR', uid: dev.uid, addr: +aInp.value || 1, univ: dev.univ }));
          }
        };
        aBox.append(aInp, setB);

        const idB = document.createElement('button');
        idB.type = 'button'; idB.className = 'b' + (dev.idOn ? ' act' : ''); idB.textContent = '💡 ID';
        idB.style.cssText = 'padding:2px 4px;font-size:9.5px;text-align:center';
        idB.onclick = () => {
          if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'RDM_IDENTIFY', uid: dev.uid, univ: dev.univ }));
          }
        };

        const addB = document.createElement('button');
        addB.type = 'button'; addB.className = 'b'; addB.textContent = '+ Патч';
        addB.style.cssText = 'padding:2px 5px;font-size:9.5px;font-weight:800;color:#ff9500;text-align:center';
        addB.onclick = () => {
          const allP = typeof LIB !== 'undefined' ? Object.values(LIB).flat() : [];
          const match = allP.find(p => p.ch === dev.ch) || allP[0] || { id: 'arri_1' };
          fx.push({ id: Date.now(), n: dev.label, a: dev.addr, p: match.id, mode: 'cct', d: 0, cd: 0, c: 5600, t: 0, h: 0, sat: 100, e: 'none', s: 1, lx: 40, ly: 40 });
          save(); ui(); rnd(); rndLayout();
          if(window.renderSidusPatch) window.renderSidusPatch();
        };

        row.append(uEl, nEl, aBox, idB, addB);
        rdmList.appendChild(row);
      });
    }

    scanRdmBtn.onclick = () => {
      window.rdmFoundList = [];
      rdmList.innerHTML = '<span style="font-size:11px;color:#34c759">Сканирование RDM-устройств (ArtTodRequest)...</span>';
      const uInp = document.getElementById('inpNetUniv');
      const targetUniv = uInp ? (+uInp.value || 0) : (window.netCfg ? window.netCfg.univ : 0);
      if(typeof ws !== 'undefined' && ws && ws.readyState === 1){
        ws.send(JSON.stringify({ type: 'RDM_SCAN', univ: targetUniv }));
      }
    };

    // Обновляем список RDM в окне Art-Net при получении ответа от сервера
    setInterval(() => {
      if(typeof ws === 'undefined' || !ws || ws._netRdmHooked) return;
      ws._netRdmHooked = true;
      ws.addEventListener('message', ev => {
        try {
          const d = JSON.parse(ev.data);
          if(d.type === 'RDM_LIST'){
            window.rdmFoundList = d.devices || [];
            drawNetRdmList();
          }
        } catch(e){}
      });
    }, 300);
  }, 600);
})();

// === ФИКСАЦИЯ "ГРУППЫ" НАВЕРХУ НАД СПИСКОМ ПРИБОРОВ ===
(function(){
  const t = setInterval(() => {
    const fixBtn = document.getElementById('tabFixBtn');
    const grpBtn = document.getElementById('tabGrpBtn');
    const fixBody = document.getElementById('fixTabBody');
    const grpBody = document.getElementById('grpTabBody');
    if(!fixBtn || !grpBtn || !fixBody || !grpBody || grpBtn._movedTop) return;
    clearInterval(t);
    grpBtn._movedTop = true;

    const leftP = fixBtn.parentElement;

    // Ставим Группы сразу перед Приборами, чтобы они не улетали вниз экрана
    leftP.insertBefore(grpBtn, fixBtn);
    leftP.insertBefore(grpBody, fixBtn);

    // Ограничиваем высоту раскрытых групп, чтобы список приборов ниже всегда оставался доступным
    grpBody.style.maxHeight = '34%';
    grpBody.style.flex = '0 0 auto';
    fixBody.style.flex = '1 1 auto';
    fixBody.style.minHeight = '0';
  }, 600);
})();

// === ПЕРЕНОС КНОПКИ MIDI В ЛЕВУЮ ГРУППУ ВЕРХНЕЙ ПАНЕЛИ ===
(function(){
  const t = setInterval(() => {
    const artGroup = document.getElementById('topArtNetBar');
    const midiBadge = document.getElementById('midiBadge');
    if(!artGroup || !midiBadge) return;
    clearInterval(t);

    const oldParent = midiBadge.parentElement;
    artGroup.appendChild(midiBadge);

    // Если правый контейнер опустел — убираем его
    if(oldParent && oldParent !== artGroup && !oldParent.children.length){
      oldParent.remove();
    }
  }, 750);
})();

// === ЧИСТЫЙ ТЕКСТ БЕЗ ЗНАЧКОВ ДЛЯ КНОПОК "НОДЫ" И "ПРОЕКТ" В ШАПКЕ ===
(function(){
  const t = setInterval(() => {
    const pollBtn = document.getElementById('btnTopArtPoll');
    const projBtn = document.getElementById('btnTopProject');
    if(!pollBtn || !projBtn) return;
    clearInterval(t);

    pollBtn.textContent = 'Ноды';
    projBtn.textContent = 'Проект';
  }, 750);
})();
