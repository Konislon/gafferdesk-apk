(function(){
  const t = setInterval(() => {
    const tabBar = document.getElementById('leftTabsBar');
    const fixBody = document.getElementById('fixTabBody');
    const layoutCanvas = document.getElementById('layoutCanvas');
    if(!tabBar || !fixBody || !layoutCanvas) return;
    clearInterval(t);
    if(document.getElementById('sidusModeSwitch')) return;

    const leftP = tabBar.parentElement;
    const centerPanel = layoutCanvas.parentElement;
    const addBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('+ Прибор'));

    const modeBar = document.createElement('div');
    modeBar.id = 'sidusModeSwitch';
    modeBar.style.cssText = 'display:grid;grid-template-columns:1fr 1fr;gap:4px;background:#0e0e11;padding:4px;border-radius:10px;border:1px solid #32323a';
    modeBar.innerHTML = '<button class="b act" id="btnModeSet" style="padding:6px;font-size:11px;font-weight:900;text-align:center">🎛️ SET</button><button class="b" id="btnModePatch" style="padding:6px;font-size:11px;font-weight:900;text-align:center">🔧 PATCH</button>';
    leftP.insertBefore(modeBar, leftP.children[1]);

    const centerPatch = document.createElement('div');
    centerPatch.id = 'centerPatchView';
    centerPatch.style.cssText = 'display:none;flex-direction:column;gap:8px;flex:1;overflow:hidden;min-height:0';
    centerPatch.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center;gap:8px">
        <div style="display:flex;align-items:center;gap:8px">
          <h2 style="font-size:12px;color:#ff9500">🔧 DMX PATCH & 512 MATRIX</h2>
          <span id="patchConflictWarn" style="font-size:11px;font-weight:800;color:#34c759">● OK</span>
        </div>
        <div style="display:flex;gap:6px" id="centerPatchTools">
          <button class="b" id="btnCenterAutoPatch" style="padding:6px 12px;font-size:11px;font-weight:800;color:#5ac8fa">⚡ Auto-Patch</button>
        </div>
      </div>
      <div id="centerPatchTable" style="display:flex;flex-direction:column;gap:4px;max-height:42%;overflow-y:auto;background:#141418;padding:8px;border-radius:10px;border:1px solid #2c2c34"></div>
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:10px;font-weight:800;color:#8e8e93">СЕТКА 512 КАНАЛОВ (КЛИК ПО ЯЧЕЙКЕ ПЕРЕНОСИТ ВЫБРАННЫЙ ПРИБОР)</span>
        <span style="font-size:10px;color:#8e8e93">Свободно: <b id="freeChCount" style="color:#34c759">512</b> ch</span>
      </div>
      <div id="dmx512Grid" style="display:grid;grid-template-columns:repeat(32,1fr);gap:2px;flex:1;overflow-y:auto;background:#0b0b0e;padding:8px;border-radius:10px;border:1px solid #2c2c34;align-content:start"></div>
    `;
    centerPanel.appendChild(centerPatch);

    if(addBtn){
      const addClone = document.createElement('button');
      addClone.className = 'b';
      addClone.textContent = '+ Добавить прибор';
      addClone.style.cssText = 'padding:6px 12px;font-size:11px;font-weight:800;background:#ff9500!important;color:#000!important';
      addClone.onclick = () => addBtn.click();
      document.getElementById('centerPatchTools').insertBefore(addClone, document.getElementById('btnCenterAutoPatch'));
    }

    const PAL_FIX = ['#007aff','#34c759','#ff9500','#af52de','#5ac8fa','#ffcc00','#ff2d55','#30b0c7'];
    let selIdx = 0;

    window.renderSidusPatch = function(){
      const tbl = document.getElementById('centerPatchTable');
      const grid = document.getElementById('dmx512Grid');
      const warn = document.getElementById('patchConflictWarn');
      const freeEl = document.getElementById('freeChCount');
      if(!tbl || !grid) return;

      if(selIdx >= fx.length) selIdx = Math.max(0, fx.length - 1);
      const chOwners = Array.from({ length: 513 }, () => []);
      tbl.innerHTML = '';

      fx.forEach((f, idx) => {
        const pr = typeof getProf === 'function' ? getProf(f.p) : { name: f.p, ch: 8 };
        const endA = Math.min(512, f.a + pr.ch - 1);
        const col = PAL_FIX[idx % PAL_FIX.length];
        for(let c = f.a; c <= endA; c++) chOwners[c].push({ idx, name: f.n, col });

        const isSel = idx === selIdx;
        const row = document.createElement('div');
        row.style.cssText = `display:grid;grid-template-columns:32px 1.2fr 1.2fr 125px 32px;gap:6px;align-items:center;padding:5px 8px;border-radius:8px;background:${isSel?'#24242e':'#1c1c22'};border:1px solid ${isSel?col:'#2c2c34'};cursor:pointer`;
        row.innerHTML = `<span style="font-size:11px;font-weight:900;color:${col}">#${idx+1}</span><input data-pnm="${idx}" value="${f.n}" style="background:#0b0b0e;color:#fff;border:1px solid #32323a;border-radius:5px;padding:4px 7px;font-size:12px;font-weight:700"><span style="font-size:11px;color:#aeaeb2;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${pr.name} • <b>${pr.ch} ch</b></span><div style="display:flex;align-items:center;gap:4px;font-size:11px"><input data-pad="${idx}" type="number" min="1" max="512" value="${f.a}" style="width:50px;background:#0b0b0e;color:#34c759;border:1px solid #32323a;border-radius:5px;padding:3px;font-size:11px;font-weight:800;text-align:center"><span style="color:#8e8e93">– ${endA}</span></div><button data-pdel="${idx}" style="background:rgba(255,59,48,.2);color:#ff453a;border:none;border-radius:5px;padding:4px 0;font-size:11px;font-weight:800;cursor:pointer">✕</button>`;
        row.onclick = e => { if(!['INPUT','BUTTON'].includes(e.target.tagName)){ selIdx = idx; window.renderSidusPatch(); } };
        tbl.appendChild(row);
      });

      tbl.querySelectorAll('input[data-pnm]').forEach(inp => inp.onchange = () => { const i=+inp.dataset.pnm; if(fx[i]&&inp.value.trim()){ fx[i].n=inp.value.trim(); save(); ui(); rnd(); rndLayout(); window.renderSidusPatch(); } });
      tbl.querySelectorAll('input[data-pad]').forEach(inp => inp.onchange = () => { const i=+inp.dataset.pad; if(fx[i]){ fx[i].a=Math.max(1,Math.min(512,+inp.value||1)); save(); ui(); rnd(); rndLayout(); window.renderSidusPatch(); } });
      tbl.querySelectorAll('button[data-pdel]').forEach(btn => btn.onclick = () => { const i=+btn.dataset.pdel; if(fx[i]){ fx.splice(i,1); save(); ui(); rnd(); rndLayout(); window.renderSidusPatch(); } });

      window._patchOwners = chOwners;
      window._patchSelIdx = selIdx;
    };
  }, 300);
})();
(function(){
  const t = setInterval(() => {
    const centerPatch = document.getElementById('centerPatchView');
    const btnSet = document.getElementById('btnModeSet');
    const btnPatch = document.getElementById('btnModePatch');
    if(!centerPatch || !btnSet || !btnPatch || !window.renderSidusPatch) return;
    clearInterval(t);

    const baseRender = window.renderSidusPatch;
    window.renderSidusPatch = function(){
      baseRender();
      const grid = document.getElementById('dmx512Grid');
      const warn = document.getElementById('patchConflictWarn');
      const freeEl = document.getElementById('freeChCount');
      const owners = window._patchOwners || [];
      const sIdx = window._patchSelIdx || 0;
      if(!grid) return;

      grid.innerHTML = '';
      let conflicts = 0, used = 0;

      for(let ch = 1; ch <= 512; ch++){
        const ow = owners[ch] || [];
        const cell = document.createElement('div');
        const isConf = ow.length > 1;
        if(isConf) conflicts++;
        if(ow.length > 0) used++;

        const bg = isConf ? '#ff3b30' : (ow.length === 1 ? ow[0].col : '#16161c');
        const isHead = ow.length > 0 && fx[ow[0].idx] && fx[ow[0].idx].a === ch;
        cell.style.cssText = `height:22px;border-radius:4px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:${isHead?'900':'600'};color:${ow.length?'#fff':'#636366'};cursor:pointer;border:1px solid ${isConf?'#fff':'rgba(255,255,255,0.06)'}`;
        cell.textContent = ch;
        cell.title = ow.length ? `Ch ${ch}: ${ow.map(o => o.name).join(' + ')}` : `Ch ${ch} (Свободен)`;
        cell.onclick = () => {
          if(fx[sIdx]){
            const pr = typeof getProf === 'function' ? getProf(fx[sIdx].p) : { ch: 1 };
            fx[sIdx].a = Math.min(512 - pr.ch + 1, ch);
            save(); ui(); rnd(); rndLayout(); window.renderSidusPatch();
          }
        };
        grid.appendChild(cell);
      }

      freeEl.textContent = String(512 - used);
      warn.textContent = conflicts > 0 ? `⚠️ Нахлёст: ${conflicts} ch!` : '● Конфликтов нет';
      warn.style.color = conflicts > 0 ? '#ff3b30' : '#34c759';
    };

    document.getElementById('btnCenterAutoPatch').onclick = () => {
      let a = 1;
      fx.forEach(f => { const pr = typeof getProf==='function'?getProf(f.p):{ch:8}; if(a+pr.ch-1>512) a=1; f.a=a; a+=pr.ch; });
      save(); ui(); rnd(); rndLayout(); window.renderSidusPatch();
    };

    const layoutCanvas = document.getElementById('layoutCanvas');
    const layoutHeader = layoutCanvas ? layoutCanvas.previousElementSibling : null;
    const addBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('+ Прибор'));

    const switchMode = mode => {
      const isP = mode === 'patch';
      btnSet.classList.toggle('act', !isP);
      btnPatch.classList.toggle('act', isP);
      btnPatch.style.backgroundColor = isP ? '#ff9500' : '';
      btnPatch.style.color = isP ? '#000' : '';
      if(addBtn) addBtn.style.display = isP ? 'inline-block' : 'none';
      if(layoutCanvas) layoutCanvas.style.display = isP ? 'none' : 'block';
      if(layoutHeader) layoutHeader.style.display = isP ? 'none' : 'flex';
      centerPatch.style.display = isP ? 'flex' : 'none';
      if(isP) window.renderSidusPatch();
    };

    btnSet.onclick = () => switchMode('set');
    btnPatch.onclick = () => switchMode('patch');
    switchMode('set');

    const prevRnd = window.rnd;
    window.rnd = function(){ prevRnd(); if(centerPatch.style.display === 'flex') window.renderSidusPatch(); };
  }, 350);
})();
(function(){
  const t = setInterval(() => {
    const grid = document.getElementById('dmx512Grid');
    if(!grid || !window.renderSidusPatch) return;
    clearInterval(t);

    let dragFixIdx = -1;
    let dragOffsetCh = 0;

    const prevRender = window.renderSidusPatch;
    window.renderSidusPatch = function(){
      prevRender();
      const owners = window._patchOwners || [];

      [...grid.children].forEach((cell, i) => {
        const ch = i + 1;
        const ow = owners[ch] || [];

        if(ow.length > 0){
          cell.style.cursor = 'grab';
          cell.onpointerdown = (e) => {
            e.preventDefault();
            const fIdx = ow[0].idx;
            if(!fx[fIdx]) return;
            dragFixIdx = fIdx;
            dragOffsetCh = ch - fx[fIdx].a;
            window._patchSelIdx = fIdx;
          };
        }
      });
    };

    window.addEventListener('pointermove', (e) => {
      if(dragFixIdx < 0 || !fx[dragFixIdx]) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if(!el || el.parentElement !== grid) return;
      const hoverCh = Number(el.textContent);
      if(!hoverCh || hoverCh < 1 || hoverCh > 512) return;

      const pr = typeof getProf === 'function' ? getProf(fx[dragFixIdx].p) : { ch: 1 };
      const newStart = Math.max(1, Math.min(512 - pr.ch + 1, hoverCh - dragOffsetCh));
      if(fx[dragFixIdx].a !== newStart){
        fx[dragFixIdx].a = newStart;
        save(); ui(); rnd(); rndLayout();
        window.renderSidusPatch();
      }
    });

    window.addEventListener('pointerup', () => { dragFixIdx = -1; });
    window.addEventListener('pointercancel', () => { dragFixIdx = -1; });
  }, 400);
})();
(function(){
  const t = setInterval(() => {
    const tools = document.getElementById('centerPatchTools');
    if(!tools || document.getElementById('btnPatchEven')) return;
    clearInterval(t);

    const extra = document.createElement('div');
    extra.style.cssText = 'display:flex;align-items:center;gap:4px';
    extra.innerHTML = `
      <button class="b" id="btnPatchOdd" style="padding:6px 8px;font-size:11px;font-weight:700" title="Все стартовые адреса с нечётных каналов">1️⃣ Нечёт</button>
      <button class="b" id="btnPatchEven" style="padding:6px 8px;font-size:11px;font-weight:700" title="Все стартовые адреса с чётных каналов">2️⃣ Чёт</button>
      <button class="b" id="btnPatchSkip" style="padding:6px 8px;font-size:11px;font-weight:700" title="Через один блок каналов (с запасом)">⏭ Через 1</button>
      <input id="inpPatchStep" type="number" min="1" max="128" placeholder="Шаг" title="Фиксированный шаг между приборами (например 10 или 16)" style="width:46px;background:#0b0b0e;color:#fff;border:1px solid #3a3a45;border-radius:7px;padding:5px 4px;font-size:11px;font-weight:800;text-align:center">
      <button class="b" id="btnPatchStepApply" style="padding:6px 8px;font-size:11px;font-weight:800;color:#34c759">OK</button>
    `;
    tools.appendChild(extra);

    function runPatchAlgo(mode, customStep){
      let cur = (mode === 'even') ? 2 : 1;
      fx.forEach(f => {
        const pr = typeof getProf === 'function' ? getProf(f.p) : { ch: 8 };
        if(cur + pr.ch - 1 > 512) cur = (mode === 'even') ? 2 : 1;
        f.a = cur;

        if(customStep > 0){
          cur += customStep;
        } else if(mode === 'skip'){
          cur += pr.ch + 1;
        } else if(mode === 'even' || mode === 'odd'){
          cur += pr.ch;
          const wantEven = (mode === 'even');
          if((cur % 2 === 0) !== wantEven) cur++;
        } else {
          cur += pr.ch;
        }
      });
      save(); ui(); rnd(); rndLayout();
      if(window.renderSidusPatch) window.renderSidusPatch();
    }

    document.getElementById('btnPatchOdd').onclick = () => runPatchAlgo('odd', 0);
    document.getElementById('btnPatchEven').onclick = () => runPatchAlgo('even', 0);
    document.getElementById('btnPatchSkip').onclick = () => runPatchAlgo('skip', 0);
    document.getElementById('btnPatchStepApply').onclick = () => {
      const st = +document.getElementById('inpPatchStep').value || 0;
      if(st > 0) runPatchAlgo('step', st);
    };
  }, 400);
})();
(function(){
  const t = setInterval(() => {
    const btnSet = document.getElementById('btnModeSet');
    const btnPatch = document.getElementById('btnModePatch');
    const grid = document.querySelector('.g-grid');
    if(!btnSet || !btnPatch || !grid) return;
    clearInterval(t);

    const origSetClick = btnSet.onclick;
    const origPatchClick = btnPatch.onclick;

    const toggleRightPanels = (hide) => {
      const rightP = document.querySelectorAll('.g-grid > .p')[2];
      const gmCol = document.getElementById('sidusGmCol');
      if(rightP) rightP.style.display = hide ? 'none' : 'flex';
      if(gmCol) gmCol.style.display = hide ? 'none' : 'flex';
      grid.style.gridTemplateColumns = hide ? '270px 1fr' : (gmCol ? '270px 1fr 68px 340px' : '270px 1fr 340px');
    };

    btnPatch.onclick = () => {
      if(origPatchClick) origPatchClick();
      toggleRightPanels(true);
    };

    btnSet.onclick = () => {
      if(origSetClick) origSetClick();
      toggleRightPanels(false);
    };
  }, 400);
})();
(function(){
  const t = setInterval(() => {
    if(!window.renderSidusPatch) return;
    clearInterval(t);

    const PAL_FIX = ['#007aff','#34c759','#ff9500','#af52de','#5ac8fa','#ffcc00','#ff2d55','#30b0c7'];

    window.renderSidusPatch = function(){
      const tbl = document.getElementById('centerPatchTable');
      const grid = document.getElementById('dmx512Grid');
      const warn = document.getElementById('patchConflictWarn');
      const freeEl = document.getElementById('freeChCount');
      if(!tbl || !grid) return;

      let sIdx = window._patchSelIdx || 0;
      if(sIdx >= fx.length) sIdx = Math.max(0, fx.length - 1);
      window._patchSelIdx = sIdx;

      const chOwners = Array.from({ length: 513 }, () => []);
      tbl.innerHTML = '';

      fx.forEach((f, idx) => {
        const pr = typeof getProf === 'function' ? getProf(f.p) : { name: f.p, ch: 8, map: '' };
        const endA = Math.min(512, f.a + pr.ch - 1);
        const col = PAL_FIX[idx % PAL_FIX.length];
        for(let c = f.a; c <= endA; c++) chOwners[c].push({ idx, name: f.n, col });

        const isSel = idx === sIdx;
        const propText = f.mode === 'hsi'
          ? `HSI ${f.h}° • Sat ${f.sat}%`
          : `CCT ${f.c}K • Tint ${f.t > 0 ? '+'+f.t : f.t}`;
        const fxBadge = (f.e && f.e !== 'none') ? ` • <b style="color:#ff9500">FX:${f.e}</b>` : '';
        const dotColor = f.mode === 'hsi' ? `hsl(${f.h},100%,50%)` : (f.c < 4200 ? '#ff9f0a' : '#b8daff');

        const row = document.createElement('div');
        row.style.cssText = `display:grid;grid-template-columns:28px 1.1fr 1.1fr 90px 1.2fr 125px 28px;gap:6px;align-items:center;padding:5px 8px;border-radius:8px;background:${isSel?'#24242e':'#1c1c22'};border:1px solid ${isSel?col:'#2c2c34'};cursor:pointer`;
        row.innerHTML = `
          <span style="font-size:11px;font-weight:900;color:${col}">#${idx+1}</span>
          <input data-pnm="${idx}" value="${f.n}" style="background:#0b0b0e;color:#fff;border:1px solid #32323a;border-radius:5px;padding:4px 7px;font-size:12px;font-weight:700;min-width:0">
          <div style="display:flex;flex-direction:column;min-width:0">
            <span style="font-size:11px;color:#e5e5ea;font-weight:700;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${pr.name} (${pr.ch}ch)</span>
            <small style="font-size:9px;color:#8e8e93;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${pr.map || 'DMX 1-' + pr.ch}</small>
          </div>
          <button data-pdim="${idx}" class="b" style="padding:4px 6px;font-size:11px;font-weight:800;text-align:center;background:${f.d>0?'rgba(255,149,0,0.22)':'#141418'};border-color:${f.d>0?'#ff9500':'#32323a'};color:${f.d>0?'#ff9500':'#8e8e93'}" title="Клик — прозвонить прибор (0% / 100%)">💡 ${f.d}%</button>
          <div style="display:flex;align-items:center;gap:5px;font-size:11px;color:#d1d1d6;overflow:hidden;white-space:nowrap">
            <span style="width:9px;height:9px;border-radius:50%;background:${dotColor};flex-shrink:0"></span>
            <span style="overflow:hidden;text-overflow:ellipsis">${propText}${fxBadge}</span>
          </div>
          <div style="display:flex;align-items:center;gap:4px;font-size:11px">
            <input data-pad="${idx}" type="number" min="1" max="512" value="${f.a}" style="width:48px;background:#0b0b0e;color:#34c759;border:1px solid #32323a;border-radius:5px;padding:3px;font-size:11px;font-weight:800;text-align:center">
            <span style="color:#8e8e93">–${endA}</span>
          </div>
          <button data-pdel="${idx}" style="background:rgba(255,59,48,.2);color:#ff453a;border:none;border-radius:5px;padding:4px 0;font-size:11px;font-weight:800;cursor:pointer">✕</button>
        `;
        row.onclick = e => {
          if(['INPUT','BUTTON'].includes(e.target.tagName)) return;
          window._patchSelIdx = idx;
          window.renderSidusPatch();
        };
        tbl.appendChild(row);
      });

      // Прозвонка прибора прямо из таблицы патча (0% <-> 100%)
      tbl.querySelectorAll('button[data-pdim]').forEach(btn => btn.onclick = e => {
        e.stopPropagation();
        const i = +btn.dataset.pdim;
        if(fx[i]){
          fx[i].d = fx[i].d > 0 ? 0 : 100;
          fx[i].cd = fx[i].d;
          save(); ui(); rnd(); rndLayout();
          window.renderSidusPatch();
        }
      });

      tbl.querySelectorAll('input[data-pnm]').forEach(inp => inp.onchange = () => {
        const i = +inp.dataset.pnm;
        if(fx[i] && inp.value.trim()){ fx[i].n = inp.value.trim(); save(); ui(); rnd(); rndLayout(); window.renderSidusPatch(); }
      });
      tbl.querySelectorAll('input[data-pad]').forEach(inp => inp.onchange = () => {
        const i = +inp.dataset.pad;
        if(fx[i]){ fx[i].a = Math.max(1, Math.min(512, +inp.value || 1)); save(); ui(); rnd(); rndLayout(); window.renderSidusPatch(); }
      });
      tbl.querySelectorAll('button[data-pdel]').forEach(btn => btn.onclick = () => {
        const i = +btn.dataset.pdel;
        if(fx[i]){ fx.splice(i, 1); save(); ui(); rnd(); rndLayout(); window.renderSidusPatch(); }
      });

      // Отрисовка сетки 512 каналов
      grid.innerHTML = '';
      let conflicts = 0, used = 0;

      for(let ch = 1; ch <= 512; ch++){
        const ow = chOwners[ch] || [];
        const cell = document.createElement('div');
        const isConf = ow.length > 1;
        if(isConf) conflicts++;
        if(ow.length > 0) used++;

        const bg = isConf ? '#ff3b30' : (ow.length === 1 ? ow[0].col : '#16161c');
        const isHead = ow.length > 0 && fx[ow[0].idx] && fx[ow[0].idx].a === ch;
        cell.style.cssText = `height:22px;border-radius:4px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:${isHead?'900':'600'};color:${ow.length?'#fff':'#636366'};cursor:pointer;border:1px solid ${isConf?'#fff':'rgba(255,255,255,0.06)'}`;
        cell.textContent = ch;
        cell.title = ow.length ? `Ch ${ch}: ${ow.map(o => o.name).join(' + ')}` : `Ch ${ch} (Свободен)`;
        cell.onclick = () => {
          if(fx[sIdx]){
            const pr = typeof getProf === 'function' ? getProf(fx[sIdx].p) : { ch: 1 };
            fx[sIdx].a = Math.min(512 - pr.ch + 1, ch);
            save(); ui(); rnd(); rndLayout(); window.renderSidusPatch();
          }
        };
        grid.appendChild(cell);
      }

      freeEl.textContent = String(512 - used);
      warn.textContent = conflicts > 0 ? `⚠️ Нахлёст: ${conflicts} ch!` : '● Конфликтов нет';
      warn.style.color = conflicts > 0 ? '#ff3b30' : '#34c759';
    };

    if(document.getElementById('centerPatchView').style.display === 'flex'){
      window.renderSidusPatch();
    }
  }, 450);
})();
(function(){
  const t = setInterval(() => {
    const grid = document.getElementById('dmx512Grid');
    if(!grid || !window.renderSidusPatch) return;
    clearInterval(t);

    const PAL_FIX = ['#007aff','#34c759','#ff9500','#af52de','#5ac8fa','#ffcc00','#ff2d55','#30b0c7'];
    let dragIdx = -1, dragOff = 0;

    const baseRender = window.renderSidusPatch;
    window.renderSidusPatch = function(){
      baseRender();
      const warn = document.getElementById('patchConflictWarn');
      const freeEl = document.getElementById('freeChCount');
      const sIdx = window._patchSelIdx || 0;

      const owners = Array.from({ length: 513 }, () => []);
      fx.forEach((f, idx) => {
        const pr = typeof getProf === 'function' ? getProf(f.p) : { ch: 8 };
        const endA = Math.min(512, f.a + pr.ch - 1);
        for(let c = f.a; c <= endA; c++) owners[c].push({ idx, name: f.n, col: PAL_FIX[idx % PAL_FIX.length] });
      });

      grid.innerHTML = '';
      let conflicts = 0, used = 0;

      for(let ch = 1; ch <= 512; ch++){
        const ow = owners[ch];
        const isConf = ow.length > 1;
        if(isConf) conflicts++;
        if(ow.length > 0) used++;

        const bg = isConf ? '#ff3b30' : (ow.length === 1 ? ow[0].col : '#16161c');
        const isHead = ow.length > 0 && fx[ow[0].idx] && fx[ow[0].idx].a === ch;
        const cell = document.createElement('div');
        cell.style.cssText = `height:22px;border-radius:4px;background:${bg};display:flex;align-items:center;justify-content:center;font-size:9px;font-weight:${isHead?'900':'600'};color:${ow.length?'#fff':'#636366'};cursor:${ow.length?'grab':'pointer'};border:1px solid ${isConf?'#fff':'rgba(255,255,255,0.06)'}`;
        cell.textContent = ch;
        cell.title = ow.length ? `Ch ${ch}: ${ow.map(o => o.name).join(' + ')}` : `Ch ${ch} (Свободен)`;

        if(ow.length > 0){
          cell.onpointerdown = e => {
            e.preventDefault();
            dragIdx = ow[0].idx;
            dragOff = ch - fx[dragIdx].a;
            window._patchSelIdx = dragIdx;
          };
        } else {
          cell.onclick = () => {
            if(fx[sIdx]){
              const pr = typeof getProf === 'function' ? getProf(fx[sIdx].p) : { ch: 1 };
              fx[sIdx].a = Math.min(512 - pr.ch + 1, ch);
              save(); ui(); rnd(); rndLayout(); window.renderSidusPatch();
            }
          };
        }
        grid.appendChild(cell);
      }

      if(freeEl) freeEl.textContent = String(512 - used);
      if(warn){
        warn.textContent = conflicts > 0 ? `⚠️ Нахлёст: ${conflicts} ch!` : '● Конфликтов нет';
        warn.style.color = conflicts > 0 ? '#ff3b30' : '#34c759';
      }
    };

    window.addEventListener('pointermove', e => {
      if(dragIdx < 0 || !fx[dragIdx]) return;
      const el = document.elementFromPoint(e.clientX, e.clientY);
      if(!el || el.parentElement !== grid) return;
      const hCh = Number(el.textContent);
      if(!hCh || hCh < 1 || hCh > 512) return;
      const pr = typeof getProf === 'function' ? getProf(fx[dragIdx].p) : { ch: 1 };
      const ns = Math.max(1, Math.min(512 - pr.ch + 1, hCh - dragOff));
      if(fx[dragIdx].a !== ns){
        fx[dragIdx].a = ns;
        save(); ui(); rnd(); rndLayout(); window.renderSidusPatch();
      }
    });
    window.addEventListener('pointerup', () => { dragIdx = -1; });

    if(document.getElementById('centerPatchView').style.display === 'flex') window.renderSidusPatch();
  }, 500);
})();

// === УДАЛЕНИЕ ОКОШКА ШАГ И КНОПКИ OK ИЗ ПАНЕЛИ PATCH ===
(function(){
  const t = setInterval(() => {
    const inp = document.getElementById('inpPatchStep');
    const ok = document.getElementById('btnPatchStepApply');
    if(!inp && !ok) return;
    clearInterval(t);
    if(inp) inp.remove();
    if(ok) ok.remove();
  }, 300);
})();

// === ПАНЕЛЬ RDM ВО ВКЛАДКЕ PATCH (ПОИСК, СМЕНА DMX-АДРЕСА, IDENTIFY, ИМПОРТ) ===
(function(){
  const t = setInterval(() => {
    const tools = document.getElementById('centerPatchTools');
    const centerPatch = document.getElementById('centerPatchView');
    if(!tools || !centerPatch || document.getElementById('btnRdmScan')) return;
    clearInterval(t);

    const scanBtn = document.createElement('button');
    scanBtn.id = 'btnRdmScan';
    scanBtn.className = 'b';
    scanBtn.textContent = '🔍 RDM Scan';
    scanBtn.style.cssText = 'padding:6px 10px;font-size:11px;font-weight:800;color:#34c759;border-color:#34c759';
    tools.prepend(scanBtn);

    const rdmBox = document.createElement('div');
    rdmBox.id = 'rdmDiscoveryBox';
    rdmBox.style.cssText = 'display:none;flex-direction:column;gap:4px;background:#101418;border:1px solid #2c4a3e;border-radius:9px;padding:6px 8px;max-height:130px;overflow-y:auto';
    centerPatch.insertBefore(rdmBox, document.getElementById('centerPatchTable'));

    window.rdmFoundList = [];

    window.renderRdmBox = function(){
      const list = window.rdmFoundList || [];
      if(!list.length){
        rdmBox.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;font-size:11px;color:#8e8e93"><span>RDM Discovery: ожидание ответа от Art-Net / RDM ноды...</span><button class="b" id="btnCloseRdmBox" style="padding:2px 6px;font-size:10px">✕</button></div>';
        document.getElementById('btnCloseRdmBox').onclick = () => { rdmBox.style.display = 'none'; };
        return;
      }
      rdmBox.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center;font-size:10px;font-weight:800;color:#34c759"><span>НАЙДЕНО RDM ПРИБОРОВ: ' + list.length + '</span><button class="b" id="btnCloseRdmBox" style="padding:1px 6px;font-size:10px">✕</button></div>';
      document.getElementById('btnCloseRdmBox').onclick = () => { rdmBox.style.display = 'none'; };

      list.forEach(dev => {
        const uidFmt = dev.uid.match(/.{1,4}/g).join(':');
        const row = document.createElement('div');
        row.style.cssText = 'display:grid;grid-template-columns:115px 1fr 110px 60px 80px;gap:5px;align-items:center;background:#181c22;padding:4px 6px;border-radius:6px;font-size:11px';

        const uSpan = document.createElement('span');
        uSpan.style.cssText = 'font-family:monospace;font-size:10px;color:#5ac8fa';
        uSpan.textContent = uidFmt;

        const lSpan = document.createElement('span');
        lSpan.style.cssText = 'font-weight:700;color:#fff;overflow:hidden;text-overflow:ellipsis;white-space:nowrap';
        lSpan.textContent = dev.label + (dev.ch ? ' (' + dev.ch + 'ch)' : '');

        const aWrap = document.createElement('div');
        aWrap.style.cssText = 'display:flex;gap:3px;align-items:center';
        const aInp = document.createElement('input');
        aInp.type = 'number'; aInp.min = '1'; aInp.max = '512'; aInp.value = dev.addr;
        aInp.style.cssText = 'width:46px;background:#0b0b0e;color:#34c759;border:1px solid #32323a;border-radius:4px;padding:2px;font-size:11px;font-weight:800;text-align:center';
        const setBtn = document.createElement('button');
        setBtn.className = 'b'; setBtn.textContent = 'Set';
        setBtn.style.cssText = 'padding:2px 6px;font-size:10px;font-weight:800';
        setBtn.onclick = () => {
          if(ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'RDM_SET_ADDR', uid: dev.uid, addr: +aInp.value || 1, univ: dev.univ }));
          }
        };
        aWrap.append(aInp, setBtn);

        const idBtn = document.createElement('button');
        idBtn.className = 'b' + (dev.idOn ? ' act' : '');
        idBtn.textContent = '💡 ID';
        idBtn.style.cssText = 'padding:2px 5px;font-size:10px;text-align:center';
        idBtn.onclick = () => {
          if(ws && ws.readyState === 1){
            ws.send(JSON.stringify({ type: 'RDM_IDENTIFY', uid: dev.uid, univ: dev.univ }));
          }
        };

        const addBtn = document.createElement('button');
        addBtn.className = 'b';
        addBtn.textContent = '+ В Патч';
        addBtn.style.cssText = 'padding:2px 6px;font-size:10px;font-weight:800;color:#ff9500;text-align:center';
        addBtn.onclick = () => {
          const allP = typeof LIB !== 'undefined' ? Object.values(LIB).flat() : [];
          const match = allP.find(p => p.ch === dev.ch) || allP[0] || { id: 'arri_1' };
          fx.push({ id: Date.now(), n: dev.label, a: dev.addr, p: match.id, mode: 'cct', d: 0, cd: 0, c: 5600, t: 0, h: 0, sat: 100, e: 'none', s: 1, lx: 40, ly: 40 });
          save(); ui(); rnd(); rndLayout();
          if(window.renderSidusPatch) window.renderSidusPatch();
        };

        row.append(uSpan, lSpan, aWrap, idBtn, addBtn);
        rdmBox.appendChild(row);
      });
    };

    scanBtn.onclick = () => {
      rdmBox.style.display = 'flex';
      window.rdmFoundList = [];
      window.renderRdmBox();
      if(ws && ws.readyState === 1){
        ws.send(JSON.stringify({ type: 'RDM_SCAN', univ: window.netCfg ? window.netCfg.univ : 0 }));
      }
    };

    // Слушаем входящие сообщения RDM_LIST от WebSocket
    const hookWs = setInterval(() => {
      if(typeof ws === 'undefined' || !ws || ws._rdmHooked) return;
      ws._rdmHooked = true;
      ws.addEventListener('message', ev => {
        try {
          const d = JSON.parse(ev.data);
          if(d.type === 'RDM_LIST'){
            window.rdmFoundList = d.devices || [];
            rdmBox.style.display = 'flex';
            window.renderRdmBox();
          }
        } catch(e){}
      });
    }, 300);
  }, 450);
})();
