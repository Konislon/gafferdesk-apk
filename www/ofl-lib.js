(function(){
  // Восстанавливаем ранее скачанные профили OFL из localStorage в библиотеку LIB
  window.oflSavedProfs = JSON.parse(localStorage.getItem('gd_ofl_profs') || '[]');
  function syncOflToLib(){
    if(typeof LIB === 'undefined') return;
    if(!LIB.ofl) LIB.ofl = [];
    LIB.ofl.length = 0;
    window.oflSavedProfs.forEach(p => LIB.ofl.push(p));
    if(typeof ALL_P !== 'undefined'){
      window.oflSavedProfs.forEach(p => {
        if(!ALL_P.some(x => x.id === p.id)) ALL_P.push(p);
      });
    }
  }
  const libWait = setInterval(() => {
    if(typeof LIB !== 'undefined'){ clearInterval(libWait); syncOflToLib(); }
  }, 200);

  // 1. Встраиваем вкладку "🌐 Open Fixture Library" в модальное окно добавления прибора
  const modWait = setInterval(() => {
    const pBrand = document.getElementById('pBrand');
    const pModel = document.getElementById('pModel');
    const pSpec = document.getElementById('pSpec');
    if(!pBrand || !pModel || !pSpec || document.getElementById('oflBrowserBox')) return;
    clearInterval(modWait);

    // Добавляем категорию OFL в общий селект брендов
    if(![...pBrand.options].some(o => o.value === 'ofl')){
      const opt = document.createElement('option');
      opt.value = 'ofl';
      opt.textContent = '🌐 Open Fixture Library (Скачанные)';
      pBrand.appendChild(opt);
    }

    const box = document.createElement('div');
    box.id = 'oflBrowserBox';
    box.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#121216;border:1px solid #2c3e50;border-radius:9px;padding:7px';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:10px;font-weight:800;color:#5ac8fa">🌐 ПОИСК В OPEN FIXTURE LIBRARY (OFL)</span>
        <span id="oflCountLbl" style="font-size:10px;color:#8e8e93"></span>
      </div>
      <div style="display:flex;gap:5px">
        <input class="inp" id="oflSearchInp" placeholder="Введите бренд или модель (например: Chauvet, Martin, Robe, Cameo)..." style="padding:5px 8px;font-size:11px;flex:1">
        <button type="button" class="b" id="btnOflLoadIdx" style="padding:5px 9px;font-size:11px;font-weight:800;color:#5ac8fa">↻ База</button>
      </div>
      <div id="oflResultsList" style="display:none;flex-direction:column;gap:3px;max-height:125px;overflow-y:auto"></div>
    `;
    pBrand.parentElement.insertBefore(box, pBrand);

    let oflIndex = [];
    const searchInp = document.getElementById('oflSearchInp');
    const resList = document.getElementById('oflResultsList');
    const cntLbl = document.getElementById('oflCountLbl');

        async function loadOflIndex(force){
      if(oflIndex.length && !force) return;
      cntLbl.textContent = 'Загрузка...';
      try {
        let d = null;
        try {
          const r = await fetch('/api/ofl/list');
          if(r.ok) d = await r.json();
        } catch(e){}
        if(!d || !d.ok){
          const rLoc = await fetch('ofl_cache/_index.json');
          if(rLoc.ok) d = await rLoc.json();
        }
        if(d && d.ok && Array.isArray(d.items)){
          oflIndex = d.items;
          cntLbl.textContent = 'В базе: ' + oflIndex.length + ' приборов';
          renderOflMatches();
        } else { cntLbl.textContent = 'Офлайн режим'; }
      } catch(e){ cntLbl.textContent = 'Офлайн режим'; }
    }

    function renderOflMatches(){
      const q = searchInp.value.trim().toLowerCase();
      if(q.length < 2){
        resList.style.display = 'none';
        return;
      }
      const words = q.split(/\s+/);
      const matches = oflIndex.filter(it => {
        const full = `${it.m} ${it.f}`.toLowerCase();
        return words.every(w => full.includes(w));
      }).slice(0, 35);

      resList.style.display = 'flex';
      resList.innerHTML = matches.length ? '' : '<span style="font-size:11px;color:#8e8e93">Ничего не найдено...</span>';

      matches.forEach(it => {
        const row = document.createElement('button');
        row.type = 'button';
        row.className = 'b';
        row.style.cssText = 'padding:5px 8px;font-size:11px;display:flex;justify-content:space-between;align-items:center;border-radius:6px';
        row.innerHTML = `<span><b style="color:#5ac8fa">${it.m.toUpperCase()}</b> ${it.f.replace(/-/g, ' ')}</span><span style="font-size:10px;color:#34c759;font-weight:800">+ Загрузить</span>`;
        row.onclick = async () => {
          row.lastElementChild.textContent = '⏳...';
          try {
            const resp = await fetch(`/api/ofl/fixture?m=${encodeURIComponent(it.m)}&f=${encodeURIComponent(it.f)}`);
            const data = await resp.json();
            if(data.ok && Array.isArray(data.modes) && data.modes.length){
              data.modes.forEach(modeObj => {
                if(!window.oflSavedProfs.some(x => x.id === modeObj.id)){
                  window.oflSavedProfs.push(modeObj);
                }
              });
              localStorage.setItem('gd_ofl_profs', JSON.stringify(window.oflSavedProfs));
              syncOflToLib();
              pBrand.value = 'ofl';
              pBrand.dispatchEvent(new Event('change'));
              pModel.value = data.modes[0].id;
              pModel.dispatchEvent(new Event('change'));
              resList.style.display = 'none';
              searchInp.value = '';
            } else {
              alert('Не удалось загрузить профиль из OFL');
            }
          } catch(err){
            alert('Ошибка сети при загрузке профиля');
          }
        };
        resList.appendChild(row);
      });
    }

    searchInp.onfocus = () => loadOflIndex(false);
    searchInp.oninput = renderOflMatches;
    searchInp.onkeydown = e => e.stopPropagation();
    document.getElementById('btnOflLoadIdx').onclick = () => loadOflIndex(true);
  }, 400);

  // 2. Универсальный DMX-рендер для приборов из Open Fixture Library (по карте oflSlots)
  setInterval(() => {
    if(typeof fx === 'undefined' || !Array.isArray(fx) || typeof ws === 'undefined' || !ws || ws.readyState !== 1) return;
    const ch = {};
    let hasOfl = false;
    const masterM = typeof m === 'number' ? m / 100 : 1;
    const isBo = typeof bo !== 'undefined' && bo;

    fx.forEach(f => {
      if(!f.p || !f.p.startsWith('ofl_')) return;
      const pr = typeof getProf === 'function' ? getProf(f.p) : null;
      if(!pr || !Array.isArray(pr.oflSlots)) return;
      hasOfl = true;

      const dimVal = isBo ? 0 : Math.round(((f.cd ?? f.d) / 100) * masterM * 255);
      const hasDimCh = pr.oflSlots.includes('dim');
      const [r, g, b] = f.mode === 'hsi' && typeof hsiRgb === 'function'
        ? hsiRgb(f.h || 0, f.sat ?? 100)
        : (typeof cctRgb === 'function' ? cctRgb(f.c || 5600) : [255,255,255]);
      const br = hasDimCh ? 1 : (dimVal / 255);
      const cb = Math.round(((Math.min(6500, Math.max(2700, f.c || 5600)) - 2700) / 3800) * 255);
      const tb = (f.t || 0) === 0 ? 128 : Math.round((((f.t || 0) + 100) / 200) * 255);

      pr.oflSlots.forEach((slot, idx) => {
        const addr = f.a + idx;
        if(addr > 512) return;
        if(slot === 'dim') ch[addr] = dimVal;
        else if(slot === 'r') ch[addr] = Math.round(r * br);
        else if(slot === 'g') ch[addr] = Math.round(g * br);
        else if(slot === 'b') ch[addr] = Math.round(b * br);
        else if(slot === 'w') ch[addr] = f.mode === 'hsi' ? 0 : Math.round(255 * br);
        else if(slot === 'cct') ch[addr] = cb;
        else if(slot === 'tint') ch[addr] = tb;
        else if(slot === 'pan' || slot === 'tilt') ch[addr] = 128;
        else if(slot === 'strobe') ch[addr] = 0;
      });
    });

    if(hasOfl && Object.keys(ch).length > 0){
      ws.send(JSON.stringify({ type: 'SET', ch }));
    }
  }, 35);
})();
