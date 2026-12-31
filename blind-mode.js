(function(){
  window.blindMode = false;
  window.liveSnapshot = null;
  window.blindFadeSec = +(localStorage.getItem('gd_blind_fade') ?? 1.5);

  function ensureBlindUi(){
    const bar = document.querySelector('.topbar');
    if(!bar) return;
    bar.style.setProperty('display', 'flex', 'important');

    let wrap = document.getElementById('blindCtrlWrap');
    if(!wrap){
      wrap = document.createElement('div');
      wrap.id = 'blindCtrlWrap';
      wrap.style.cssText = 'display:inline-flex;align-items:center;gap:5px;margin-left:auto;flex-shrink:0';

      const btnBlind = document.createElement('button');
      btnBlind.id = 'btnBlindMode';
      btnBlind.className = 'b';
      btnBlind.textContent = 'BLIND';
      btnBlind.style.cssText = 'padding:3px 10px;font-size:10.5px;font-weight:900;height:24px;min-height:24px;border-radius:7px;color:#5ac8fa;border:1.5px solid rgba(90,200,250,0.5)';

      // Блок регулировки скорости вывода из Blind (Fade в секундах)
      const timeBox = document.createElement('div');
      timeBox.id = 'blindTimeBox';
      timeBox.style.cssText = 'display:none;align-items:center;gap:4px;background:#1c1c24;padding:2px 7px;border-radius:7px;border:1px solid #32323a;height:24px;box-sizing:border-box';
      timeBox.innerHTML = `
        <span style="font-size:9.5px;font-weight:800;color:#8e8e93">Fade:</span>
        <input type="range" id="blindFadeSl" min="0" max="15" step="0.1" value="${window.blindFadeSec}" style="width:65px;height:14px;padding:0;cursor:pointer">
        <input type="number" id="blindFadeNum" min="0" max="120" step="0.1" value="${window.blindFadeSec}" style="width:36px;background:#0b0b0e;color:#ff9500;border:1px solid #3a3a45;border-radius:4px;padding:1px 2px;font-size:10px;font-weight:800;text-align:center">
        <span style="font-size:9.5px;color:#8e8e93">s</span>
      `;

      const btnTake = document.createElement('button');
      btnTake.id = 'btnBlindTake';
      btnTake.className = 'b';
      btnTake.textContent = 'TAKE';
      btnTake.style.cssText = 'display:none;padding:3px 11px;font-size:10.5px;font-weight:900;height:24px;min-height:24px;border-radius:7px;background:#34c759!important;color:#000!important;border:none';

      const btnRevert = document.createElement('button');
      btnRevert.id = 'btnBlindRevert';
      btnRevert.className = 'b';
      btnRevert.textContent = '✕';
      btnRevert.style.cssText = 'display:none;padding:3px 7px;font-size:10.5px;font-weight:900;height:24px;min-height:24px;border-radius:7px;color:#ff453a';

      wrap.append(btnBlind, timeBox, btnTake, btnRevert);

      const sl = timeBox.querySelector('#blindFadeSl');
      const num = timeBox.querySelector('#blindFadeNum');

      const syncFadeVal = (raw) => {
        const v = Math.max(0, Math.min(120, parseFloat(String(raw).replace(',', '.')) || 0));
        window.blindFadeSec = v;
        sl.value = Math.min(15, v);
        num.value = v;
        localStorage.setItem('gd_blind_fade', v);
      };

      sl.oninput = e => syncFadeVal(e.target.value);
      num.onchange = e => syncFadeVal(e.target.value);
      num.onkeydown = e => { e.stopPropagation(); if(e.key === 'Enter'){ syncFadeVal(num.value); num.blur(); } };

      const enterBlind = () => {
        if(!Array.isArray(fx)) return;
        window.blindMode = true;
        window.liveSnapshot = JSON.parse(JSON.stringify(fx));
        btnBlind.classList.add('act');
        btnBlind.style.backgroundColor = '#007aff';
        btnBlind.style.color = '#fff';
        btnBlind.textContent = 'BLIND (ON)';
        timeBox.style.display = 'inline-flex';
        btnTake.style.display = 'inline-flex';
        btnRevert.style.display = 'inline-flex';
      };

      const exitBlind = (applyNew) => {
        if(!window.blindMode) return;
        if(applyNew && Array.isArray(window.liveSnapshot)){
          const tSec = Math.max(0, Number(window.blindFadeSec) || 0);
          // Применяем выбранное время вывода из Blind к движку плавного перехода
          if(typeof fd !== 'undefined'){
            fd = tSec;
            const fadSl = document.getElementById('fad');
            const fvLbl = document.getElementById('fv');
            if(fadSl) fadSl.value = Math.min(30, Math.round(tSec * 10));
            if(fvLbl) fvLbl.textContent = tSec.toFixed(1) + 's';
          }
          fx.forEach(f => {
            const old = window.liveSnapshot.find(x => x.id === f.id);
            if(old) f.cd = old.cd ?? old.d;
          });
        } else if(!applyNew && Array.isArray(window.liveSnapshot)){
          window.liveSnapshot.forEach(old => {
            const cur = fx.find(x => x.id === old.id);
            if(cur) Object.assign(cur, old);
          });
        }
        window.blindMode = false;
        window.liveSnapshot = null;
        btnBlind.classList.remove('act');
        btnBlind.style.backgroundColor = '';
        btnBlind.style.color = '#5ac8fa';
        btnBlind.textContent = 'BLIND';
        timeBox.style.display = 'none';
        btnTake.style.display = 'none';
        btnRevert.style.display = 'none';
        if(typeof save === 'function') save();
        if(typeof ui === 'function') ui();
        if(typeof rnd === 'function') rnd();
        if(typeof rndLayout === 'function') rndLayout();
      };

      btnBlind.onclick = () => window.blindMode ? exitBlind(false) : enterBlind();
      btnTake.onclick = () => exitBlind(true);
      btnRevert.onclick = () => exitBlind(false);
    }

    if(wrap.parentElement !== bar){
      bar.appendChild(wrap);
    }
  }

  setInterval(ensureBlindUi, 500);
})();
