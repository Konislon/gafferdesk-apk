(function(){
  const st = document.createElement('style');
  st.id = 'gdMobileLandscapeCss';
  st.textContent = `
    html, body { height: 100dvh !important; max-height: 100dvh !important; overflow: hidden !important; display: flex !important; flex-direction: column !important; }
    body.gd-mob .topbar { min-height: 26px !important; height: 26px !important; padding: 2px 6px !important; gap: 4px !important; }
    body.gd-mob .topbar button, body.gd-mob .topbar #netBadge, body.gd-mob .topbar #midiBadge { height: 21px !important; min-height: 21px !important; font-size: 9.5px !important; padding: 1px 6px !important; }
    body.gd-mob .main, body.gd-mob #mainWrap { flex: 1 1 auto !important; min-height: 0 !important; height: auto !important; overflow: hidden !important; position: relative !important; }
    body.gd-mob .left { width: 182px !important; min-width: 182px !important; padding: 4px !important; gap: 4px !important; overflow-y: auto !important; }
    body.gd-mob .left .fx-item { padding: 4px 6px !important; }
    body.gd-mob .left .fx-item b { font-size: 10.5px !important; }
    body.gd-mob .gm-col { width: 38px !important; min-width: 38px !important; padding: 3px 2px !important; }
    body.gd-mob .center { flex: 1 1 150px !important; min-width: 130px !important; }
    body.gd-mob .center.gd-expanded { position: absolute !important; inset: 0 0 0 220px !important; z-index: 40 !important; background: #0d0d10 !important; }
    body.gd-mob .right { flex: 1.35 1 280px !important; min-width: 260px !important; padding: 5px !important; gap: 5px !important; overflow-y: auto !important; max-height: 100% !important; }
    body.gd-mob .right .sl-wrap { margin-bottom: 2px !important; }
    body.gd-mob .right input[type=range] { height: 22px !important; }
    body.gd-mob .right .b { padding: 4px 6px !important; font-size: 10px !important; min-height: 24px !important; }
    body.gd-mob .ma-grid button { height: 24px !important; min-height: 24px !important; font-size: 9.5px !important; padding: 1px 2px !important; }
    body.gd-mob .bottom-dock, body.gd-mob #cueDock { position: relative !important; flex-shrink: 0 !important; z-index: 50 !important; }
    body.gd-mob.gd-dock-min .bottom-dock, body.gd-mob.gd-dock-min #cueDock { height: 24px !important; min-height: 24px !important; overflow: hidden !important; }
  `;
  document.head.appendChild(st);

  function applyMobileMode(force){
    const isPhone = force !== undefined ? force : (window.innerWidth <= 960 && window.innerHeight <= 540);
    document.body.classList.toggle('gd-mob', isPhone);
    const b = document.getElementById('btnMobToggle');
    if(b) b.classList.toggle('act', isPhone);
  }

  const init = setInterval(() => {
    const bar = document.querySelector('.topbar');
    const main = document.querySelector('.main');
    if(!bar || !main || document.getElementById('btnMobToggle')) return;
    clearInterval(init);

    // 1. Убираем дубликат кнопки Solo в левой панели
    const soloBtns = [...document.querySelectorAll('.left button')].filter(x => x.textContent.trim().toLowerCase() === 'solo');
    if(soloBtns.length > 1) soloBtns[0].remove();

    // 2. Находим нижнюю панель падов/кью и фиксируем её в потоке под .main
    const cueEl = [...document.body.children].find(el => el !== bar && el !== main && /cue|timing|next|rec/i.test(el.textContent));
    if(cueEl){
      cueEl.id = 'cueDock';
      cueEl.style.position = 'relative';
      cueEl.style.flexShrink = '0';
    }

    // 3. Добавляем в шапку кнопки [📱 Телефон], [⤢ Схема] и [▾ Пады]
    const blindWrap = document.getElementById('blindCtrlWrap');
    const mobTools = document.createElement('div');
    mobTools.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin-left:6px';

    const btnMob = document.createElement('button');
    btnMob.id = 'btnMobToggle';
    btnMob.className = 'b';
    btnMob.textContent = '📱';
    btnMob.title = 'Компактный режим для телефона';
    btnMob.style.cssText = 'padding:2px 7px;font-size:10px;height:22px;min-height:22px;border-radius:6px';
    btnMob.onclick = () => applyMobileMode(!document.body.classList.contains('gd-mob'));

    const btnExp = document.createElement('button');
    btnExp.id = 'btnExpandLayout';
    btnExp.className = 'b';
    btnExp.textContent = '⤢ Схема';
    btnExp.title = 'Развернуть план площадки на весь экран';
    btnExp.style.cssText = 'padding:2px 7px;font-size:10px;font-weight:800;height:22px;min-height:22px;border-radius:6px;color:#5ac8fa';
    btnExp.onclick = () => {
      const c = document.querySelector('.center');
      if(!c) return;
      const on = c.classList.toggle('gd-expanded');
      btnExp.classList.toggle('act', on);
      btnExp.textContent = on ? '⤡ Схема' : '⤢ Схема';
    };

    const btnDock = document.createElement('button');
    btnDock.id = 'btnToggleDock';
    btnDock.className = 'b';
    btnDock.textContent = '▾ Пады';
    btnDock.title = 'Свернуть/развернуть нижнюю панель Cues & Pads';
    btnDock.style.cssText = 'padding:2px 7px;font-size:10px;font-weight:800;height:22px;min-height:22px;border-radius:6px;color:#ff9500';
    btnDock.onclick = () => {
      const min = document.body.classList.toggle('gd-dock-min');
      btnDock.textContent = min ? '▴ Пады' : '▾ Пады';
    };

    mobTools.append(btnMob, btnExp, btnDock);
    if(blindWrap) bar.insertBefore(mobTools, blindWrap);
    else bar.appendChild(mobTools);

    applyMobileMode();
    window.addEventListener('resize', () => applyMobileMode());
  }, 500);
})();
