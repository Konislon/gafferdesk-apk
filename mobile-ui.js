(function(){
  const st = document.createElement('style');
  st.id = 'gdMobileLandscapeCss';
  st.textContent = `
    html, body { height: 100dvh !important; max-height: 100dvh !important; overflow: hidden !important; display: flex !important; flex-direction: column !important; margin: 0 !important; }
    body.gd-mob .topbar { min-height: 26px !important; height: 26px !important; padding: 2px 6px !important; gap: 4px !important; flex-shrink: 0 !important; }
    body.gd-mob .topbar button, body.gd-mob .topbar #netBadge, body.gd-mob .topbar #midiBadge { height: 21px !important; min-height: 21px !important; font-size: 9.5px !important; padding: 1px 6px !important; }
    body.gd-mob #gdMainArea { flex: 1 1 auto !important; min-height: 0 !important; height: auto !important; overflow: hidden !important; position: relative !important; display: flex !important; }
    body.gd-mob #gdMainArea > div:first-child { width: 178px !important; min-width: 178px !important; padding: 4px !important; gap: 3px !important; overflow-y: auto !important; }
    body.gd-mob #gdMainArea .fx-item { padding: 4px 6px !important; }
    body.gd-mob #gdMainArea .fx-item b { font-size: 10.5px !important; }
    body.gd-mob #gdMainArea > div:nth-child(2) { width: 38px !important; min-width: 38px !important; padding: 2px !important; }
    body.gd-mob #gdMainArea > div:nth-child(3) { flex: 1 1 130px !important; min-width: 120px !important; }
    body.gd-mob #gdMainArea > div:nth-child(3).gd-expanded { position: absolute !important; inset: 0 0 0 216px !important; z-index: 40 !important; background: #0d0d10 !important; }
    body.gd-mob #gdMainArea > div:last-child { flex: 1.4 1 270px !important; min-width: 250px !important; padding: 5px !important; gap: 4px !important; overflow-y: auto !important; max-height: 100% !important; }
    body.gd-mob #gdMainArea > div:last-child input[type=range] { height: 20px !important; }
    body.gd-mob #gdMainArea > div:last-child .b { padding: 3px 5px !important; font-size: 9.5px !important; min-height: 23px !important; }
    body.gd-mob #gdCueDock { position: relative !important; inset: auto !important; width: 100% !important; flex-shrink: 0 !important; z-index: 50 !important; transform: none !important; }
    body.gd-mob.gd-dock-min #gdCueDock { height: 24px !important; min-height: 24px !important; max-height: 24px !important; overflow: hidden !important; }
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
    if(!bar || document.getElementById('btnMobToggle')) return;

    // Находим главный 4-колоночный контейнер сразу после .topbar
    const mainArea = [...document.body.children].find(el => el !== bar && el.tagName === 'DIV' && el.children.length >= 4 && getComputedStyle(el).position !== 'fixed');
    if(!mainArea) return;
    clearInterval(init);
    mainArea.id = 'gdMainArea';

    // 1. Убираем дубликат кнопки Solo в левой колонке
    const soloBtns = [...mainArea.children[0].querySelectorAll('button')].filter(x => x.textContent.trim().toLowerCase() === 'solo');
    if(soloBtns.length > 1) soloBtns[0].remove();

    // 2. Находим нижнюю фиксированную панель (пады 1-12 / Cues / Next) и ставим её под mainArea
    const cueDock = [...document.querySelectorAll('body > div')].find(el => el !== bar && el !== mainArea && (getComputedStyle(el).position === 'fixed' || /next|rec|upd|3200k/i.test(el.textContent)));
    if(cueDock){
      cueDock.id = 'gdCueDock';
      document.body.appendChild(cueDock);
    }

    // 3. Добавляем кнопки управления раскладкой в шапку
    const blindWrap = document.getElementById('blindCtrlWrap');
    const mobTools = document.createElement('div');
    mobTools.style.cssText = 'display:inline-flex;align-items:center;gap:4px;margin-left:6px';

    const btnMob = document.createElement('button');
    btnMob.id = 'btnMobToggle';
    btnMob.className = 'b';
    btnMob.textContent = '📱';
    btnMob.style.cssText = 'padding:2px 7px;font-size:10px;height:22px;min-height:22px;border-radius:6px';
    btnMob.onclick = () => applyMobileMode(!document.body.classList.contains('gd-mob'));

    const btnExp = document.createElement('button');
    btnExp.id = 'btnExpandLayout';
    btnExp.className = 'b';
    btnExp.textContent = '⤢ Схема';
    btnExp.style.cssText = 'padding:2px 7px;font-size:10px;font-weight:800;height:22px;min-height:22px;border-radius:6px;color:#5ac8fa';
    btnExp.onclick = () => {
      const c = mainArea.children[2];
      if(!c) return;
      const on = c.classList.toggle('gd-expanded');
      btnExp.classList.toggle('act', on);
      btnExp.textContent = on ? '⤡ Схема' : '⤢ Схема';
    };

    const btnDock = document.createElement('button');
    btnDock.id = 'btnToggleDock';
    btnDock.className = 'b';
    btnDock.textContent = '▾ Пады';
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
  }, 400);
})();
