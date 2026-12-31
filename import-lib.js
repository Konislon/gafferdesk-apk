(function(){
  const t = setInterval(() => {
    const brandSel = document.getElementById('pBrand');
    const modelSel = document.getElementById('pModel');
    if(!brandSel || !modelSel || typeof LIB === 'undefined') return;
    clearInterval(t);
    if(document.getElementById('libSearchInp')) return;

    // 1. Расширенная база популярных приборов Sidus Link Pro + grandMA2
    const PRO_PACK = {
      sidus_pro: {
        label: 'Sidus Link Pro (Aputure / Amaran)',
        items: [
          { id: 'ap_1200d', name: 'LS 1200d Pro (2ch CCT)', tag: '1200d', ch: 2, map: '1:Dim 2:Strobe', m: 'dim' },
          { id: 'ap_600c', name: 'LS 600c Pro (HSI/CCT 8ch)', tag: '600c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
          { id: 'ap_600x', name: 'LS 600x Pro (Bi-Color 2ch)', tag: '600x', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
          { id: 'ap_300c', name: 'Amaran 300c / 150c (HSI 6ch)', tag: '300c', ch: 6, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
          { id: 'ap_nova6', name: 'Nova P600c (8ch HSI/CCT)', tag: 'P600c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
          { id: 'ap_inf4', name: 'Infinibar PB12 (8ch HSI)', tag: 'PB12', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
          { id: 'ap_mcpro', name: 'Aputure MC Pro (8ch HSI)', tag: 'MCPro', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
          { id: 'ap_mtpro', name: 'Aputure MT Pro (8ch Tube)', tag: 'MTPro', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' }
        ]
      },
      ma2_stage: {
        label: 'grandMA2 Stage (Robe / Claypaky / Martin)',
        items: [
          { id: 'ma_pointe', name: 'Robe Pointe (Mode 1 - 24ch)', tag: 'Pointe', ch: 24, map: '1:Pan 3:Tilt 7:Col 11:Gobo 21:Dim', m: 'dim' },
          { id: 'ma_mega', name: 'Robe MegaPointe (39ch)', tag: 'MegaP', ch: 39, map: '1:Pan 3:Tilt 8:CMY 35:Dim', m: 'dim' },
          { id: 'ma_spiider', name: 'Robe Spiider (27ch RGBW)', tag: 'Spiid', ch: 27, map: '1:Pan 3:Tilt 7:R 9:G 11:B 13:W 25:Dim', m: 'rgbw' },
          { id: 'ma_sharpy', name: 'Claypaky Sharpy (16ch)', tag: 'Sharpy', ch: 16, map: '1:Col 2:Strobe 3:Dim 11:Pan 13:Tilt', m: 'dim' },
          { id: 'ma_beye', name: 'Claypaky A.leda B-EYE K20 (21ch)', tag: 'B-EYE', ch: 21, map: '1:R 2:G 3:B 4:W 5:CCT 8:Dim 10:Pan', m: 'rgbw' },
          { id: 'ma_mac', name: 'Martin MAC Aura XB (14ch)', tag: 'AuraXB', ch: 14, map: '1:Strobe 2:Dim 3:Pan 5:Tilt 9:R 10:G 11:B', m: 'rgbw' },
          { id: 'ma_viper', name: 'Martin MAC Viper Profile (26ch)', tag: 'Viper', ch: 26, map: '1:Strobe 2:Dim 4:Cyan 5:Mag 6:Yel 21:Pan', m: 'dim' },
          { id: 'ma_strike', name: 'Chauvet Strike Array 4 (8ch)', tag: 'Strike', ch: 8, map: '1:Dim1 2:Dim2 3:Dim3 4:Dim4 5:Strobe', m: 'dim' }
        ]
      }
    };

    for(const [k, v] of Object.entries(PRO_PACK)){
      LIB[k] = v.items;
      const o = document.createElement('option');
      o.value = k; o.textContent = v.label;
      brandSel.insertBefore(o, brandSel.firstChild);
    }

    // 2. Быстрый поиск по всей библиотеке + кнопка импорта .xml (grandMA2) / .json (Sidus Link)
    const topTools = document.createElement('div');
    topTools.style.cssText = 'display:flex;gap:5px;align-items:center';
    topTools.innerHTML = `
      <input id="libSearchInp" class="inp" placeholder="🔍 Поиск модели (Pointe, 600c, Astera...)" style="padding:6px 8px;font-size:12px;flex:1">
      <button type="button" class="b" id="btnImpProfFile" style="padding:6px 9px;font-size:11px;font-weight:800;color:#5ac8fa;white-space:nowrap" title="Загрузить профиль grandMA2 (.xml) или Sidus Link (.json)">📥 MA2 / Sidus</button>
    `;
    brandSel.insertAdjacentElement('beforebegin', topTools);

    const searchInp = document.getElementById('libSearchInp');
    searchInp.oninput = () => {
      const q = searchInp.value.toLowerCase().trim();
      if(!q){
        brandSel.dispatchEvent(new Event('change'));
        return;
      }
      const allItems = Object.values(LIB).flat();
      const found = allItems.filter(it => (it.name && it.name.toLowerCase().includes(q)) || (it.tag && it.tag.toLowerCase().includes(q)));
      modelSel.innerHTML = '';
      found.forEach(it => {
        const opt = document.createElement('option');
        opt.value = it.id;
        opt.textContent = `${it.name} (${it.ch} ch)`;
        modelSel.appendChild(opt);
      });
      if(found.length) modelSel.dispatchEvent(new Event('change'));
    };

    // 3. Парсер импорта файлов профилей grandMA2 (.xml) и Sidus Link (.json)
    const fileInp = document.createElement('input');
    fileInp.type = 'file';
    fileInp.accept = '.xml,.json';
    fileInp.style.display = 'none';
    document.body.appendChild(fileInp);

    document.getElementById('btnImpProfFile').onclick = () => fileInp.click();

    fileInp.onchange = e => {
      const file = e.target.files[0];
      if(!file) return;
      const reader = new FileReader();
      reader.onload = () => {
        try {
          const text = reader.result;
          const importedList = [];

          if(file.name.toLowerCase().endsWith('.xml')){
            // Парсим grandMA2 Fixture Type XML (<FixtureType name="..."> и <Module dmx_break="..." size="..."> / <ChannelType>)
            const doc = new DOMParser().parseFromString(text, 'text/xml');
            const ft = doc.querySelector('FixtureType');
            const fName = (ft && (ft.getAttribute('name') || ft.getAttribute('short_name'))) || file.replace(/\.xml$/i, '');
            const mods = [...doc.querySelectorAll('Module')];
            if(mods.length){
              mods.forEach((mod, idx) => {
                const chCount = parseInt(mod.getAttribute('size'), 10) || mod.querySelectorAll('ChannelType').length || 1;
                const mName = mod.getAttribute('name') || `Mode ${idx + 1}`;
                const attrs = [...mod.querySelectorAll('ChannelType')].slice(0, 6).map((c, ci) => `${ci+1}:${c.getAttribute('attribute') || 'Ch'}`).join(' ');
                importedList.push({
                  id: 'cust_ma2_' + Date.now() + '_' + idx,
                  name: `${fName} [${mName}] (${chCount}ch)`,
                  tag: fName.slice(0, 8),
                  ch: Math.max(1, Math.min(512, chCount)),
                  map: attrs || `MA2 XML (${chCount} ch)`,
                  m: chCount === 1 ? 'dim' : (chCount === 2 ? 'cct' : 'std')
                });
              });
            } else {
              const chs = doc.querySelectorAll('ChannelType').length || 1;
              importedList.push({ id: 'cust_ma2_' + Date.now(), name: `${fName} (${chs}ch)`, tag: fName.slice(0, 8), ch: chs, map: `MA2 XML (${chs} ch)`, m: 'std' });
            }
          } else {
            // Парсим Sidus Link JSON
            const data = JSON.parse(text);
            const items = Array.isArray(data) ? data : (data.fixtures || data.profiles || [data]);
            items.forEach((it, idx) => {
              const nm = it.name || it.model || it.fixtureName || file.replace(/\.json$/i, '');
              const ch = parseInt(it.channels || it.dmxChannels || it.ch || (Array.isArray(it.dmxMap) ? it.dmxMap.length : 8), 10) || 8;
              importedList.push({
                id: 'cust_sid_' + Date.now() + '_' + idx,
                name: `${nm} (${ch}ch)`,
                tag: String(nm).slice(0, 8),
                ch: Math.max(1, Math.min(512, ch)),
                map: `Sidus JSON (${ch} ch)`,
                m: ch === 1 ? 'dim' : (ch === 2 ? 'cct' : 'std')
              });
            });
          }

          if(importedList.length){
            window.customProfiles = window.customProfiles || JSON.parse(localStorage.getItem('gd_custom_profs') || '[]');
            importedList.forEach(p => window.customProfiles.push(p));
            LIB.custom = window.customProfiles;
            localStorage.setItem('gd_custom_profs', JSON.stringify(window.customProfiles));

            brandSel.value = 'custom';
            brandSel.dispatchEvent(new Event('change'));
            modelSel.value = importedList[0].id;
            modelSel.dispatchEvent(new Event('change'));
            alert(`Импортировано профилей: ${importedList.length} (${importedList[0].name})`);
          }
        } catch(err){
          alert('Не удалось разобрать файл профиля (проверь формат MA2 .xml или Sidus .json)');
        }
      };
      reader.readAsText(file);
      fileInp.value = '';
    };
  }, 400);
})();
(function(){
  const t = setInterval(() => {
    const brandSel = document.getElementById('pBrand');
    if(!brandSel || typeof LIB === 'undefined') return;
    clearInterval(t);

    const FULL_APUTURE = [
      // Серия STORM & Electro Storm
      { id: 'ap_xt26', name: 'Electro Storm XT26 (CCT/Tint 4ch)', tag: 'XT26', ch: 4, map: '1:Dim 2:CCT 3:Tint 4:Strobe', m: 'std' },
      { id: 'ap_cs15', name: 'Electro Storm CS15 (HSI/CCT 8ch)', tag: 'CS15', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_st1200x', name: 'STORM 1200x (BLAKE CCT/Tint 4ch)', tag: 'ST1200x', ch: 4, map: '1:Dim 2:CCT 3:Tint 4:Strobe', m: 'std' },
      { id: 'ap_st1000c', name: 'STORM 1000c (HSI/CCT 8ch)', tag: 'ST1000c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_st80c', name: 'STORM 80c (HSI/CCT 8ch)', tag: 'ST80c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_stxt52', name: 'STORM XT52 (CCT/Tint 4ch)', tag: 'XT52', ch: 4, map: '1:Dim 2:CCT 3:Tint 4:Strobe', m: 'std' },

      // Серия Light Storm (LS)
      { id: 'ap_1200d_2', name: 'LS 1200d Pro (2ch Dim+Strobe)', tag: '1200d', ch: 2, map: '1:Dim 2:Strobe', m: 'dim' },
      { id: 'ap_600c_8', name: 'LS 600c Pro / Pro II (8ch HSI/CCT)', tag: '600c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_600c_14', name: 'LS 600c Pro (14ch RGBACL)', tag: '600c14', ch: 14, map: '1:Dim 2:CCT 3:Tint 4:XF 5:R 6:G 7:B', m: 'std' },
      { id: 'ap_600x_2', name: 'LS 600x Pro (2ch Bi-Color)', tag: '600x', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
      { id: 'ap_600d_2', name: 'LS 600d Pro (2ch Daylight)', tag: '600d', ch: 2, map: '1:Dim 2:Strobe', m: 'dim' },
      { id: 'ap_300x_2', name: 'LS 300x (2ch Bi-Color)', tag: '300x', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
      { id: 'ap_300d2_2', name: 'LS 300d II (2ch Daylight)', tag: '300dII', ch: 2, map: '1:Dim 2:Strobe', m: 'dim' },
      { id: 'ap_60x_2', name: 'LS 60x / 60d (2ch)', tag: 'LS60', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },

      // Панели Nova и Маты Infinimat
      { id: 'ap_p600c', name: 'Nova P600c (8ch HSI/CCT)', tag: 'P600c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_p300c', name: 'Nova P300c (8ch HSI/CCT)', tag: 'P300c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_infmat', name: 'Infinimat 2x4 / 4x4 (8ch HSI/CCT)', tag: 'InfMat', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },

      // Линейки Infinibar & Трубки / Мини
      { id: 'ap_pb12', name: 'Infinibar PB12 (8ch HSI/CCT)', tag: 'PB12', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_pb6', name: 'Infinibar PB6 (8ch HSI/CCT)', tag: 'PB6', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_pb3', name: 'Infinibar PB3 (8ch HSI/CCT)', tag: 'PB3', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_mtpro', name: 'Aputure MT Pro (8ch Tube)', tag: 'MTPro', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_mcpro', name: 'Aputure MC Pro (8ch Mini)', tag: 'MCPro', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ap_b7c', name: 'Accent B7c Bulb (8ch CRMX)', tag: 'B7c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },

      // Серия Amaran (COB, Гибкие панели F21/F22, Трубки T2c/T4c/PT)
      { id: 'am_300c', name: 'Amaran 300c / 150c (6ch HSI)', tag: 'Am300c', ch: 6, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'am_200xs', name: 'Amaran 200x S / 100x S (2ch)', tag: 'Am200x', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
      { id: 'am_f22c', name: 'Amaran F22c / F21c Mat (8ch)', tag: 'F22c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'am_f22x', name: 'Amaran F22x / F21x Bi-Color (2ch)', tag: 'F22x', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
      { id: 'am_t4c', name: 'Amaran T4c / T2c Tube (8ch)', tag: 'T4c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'am_pt4c', name: 'Amaran PT4c / PT2c / PT1c (8ch)', tag: 'PT4c', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' }
    ];

    LIB.aputure = FULL_APUTURE;
    const apOpt = brandSel.querySelector('option[value="aputure"]');
    if(apOpt) apOpt.textContent = 'Aputure / STORM / Amaran (Полная)';
    if(brandSel.value === 'aputure' || brandSel.value === 'sidus_pro'){
      brandSel.value = 'aputure';
      brandSel.dispatchEvent(new Event('change'));
    }
  }, 450);
})();
(function(){
  const t = setInterval(() => {
    const brandSel = document.getElementById('pBrand');
    if(!brandSel || typeof LIB === 'undefined') return;
    clearInterval(t);

    const LIGHTSTAR_LIST = [
      { id: 'ls_lux12', name: 'Luxed-12 RGBWW (8ch HSI/CCT)', tag: 'Lux12', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ls_lux9', name: 'Luxed-9 RGBWW (8ch HSI/CCT)', tag: 'Lux9', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ls_lux6', name: 'Luxed-6 / Luxed-4 RGBWW (8ch)', tag: 'Lux6', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ls_lux_bi', name: 'Luxed Bi-Color (2ch Dim+CCT)', tag: 'LuxBi', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
      { id: 'ls_luma900', name: 'Luma-900 / Luma-450 RGBWW (8ch)', tag: 'Luma', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ls_cloud', name: 'Cloud-X / Space Light (8ch RGBWW)', tag: 'CloudX', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ls_air', name: 'AirLite LED Balloon (8ch RGBWW)', tag: 'AirLite', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' },
      { id: 'ls_bat', name: 'Lightstar LED Batten / Tube (8ch)', tag: 'LSBatten', ch: 8, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' }
    ];

    LIB.lightstar = LIGHTSTAR_LIST;
    if(!brandSel.querySelector('option[value="lightstar"]')){
      const o = document.createElement('option');
      o.value = 'lightstar';
      o.textContent = 'Lightstar Lighting (Luxed / Luma / Cloud)';
      brandSel.insertBefore(o, brandSel.children[1] || brandSel.firstChild);
    }
  }, 450);
})();

// === ФИНАЛЬНЫЙ РЯД SOLO / MULTI / ALL (ЧЁТКОЕ ГАШЕНИЕ НЕАКТИВНОЙ КНОПКИ) ===
(function(){
  const st = document.createElement('style');
  st.textContent = `
    #btnNone { display: none !important; }
    #gdSoloMultiAllRow {
      display: grid !important;
      grid-template-columns: repeat(3, 1fr) !important;
      gap: 6px !important;
      width: 100% !important;
    }
    #gdSoloMultiAllRow > button {
      display: flex !important;
      align-items: center !important;
      justify-content: center !important;
      height: 30px !important;
      min-height: 30px !important;
      max-height: 30px !important;
      padding: 0 2px !important;
      margin: 0 !important;
      font-size: 11px !important;
      font-weight: 900 !important;
      line-height: 1 !important;
      box-sizing: border-box !important;
      width: 100% !important;
      background-color: #2c2c2e !important;
      border-color: rgba(255,255,255,0.16) !important;
      color: #fff !important;
    }
    #gdSoloMultiAllRow > button.gd-solo-on {
      background-color: #007aff !important;
      border-color: #409cff !important;
      color: #fff !important;
    }
    #gdSoloMultiAllRow > button.gd-multi-on {
      background-color: #007aff !important;
      border-color: #409cff !important;
      color: #fff !important;
    }
  `;
  document.head.appendChild(st);

  setInterval(() => {
    const btnAll = document.getElementById('btnAll');
    const btnSolo = document.getElementById('selModeBtn');
    if(!btnAll || !btnSolo) return;

    const row = btnAll.parentElement;
    row.id = 'gdSoloMultiAllRow';

    const multiBtns = [...row.querySelectorAll('button')].filter(b => /multi/i.test((b.textContent || '').trim()));
    if(multiBtns.length > 1){
      for(let i = 1; i < multiBtns.length; i++) multiBtns[i].remove();
    }

    let btnMulti = multiBtns[0];
    if(!btnMulti){
      btnMulti = document.createElement('button');
      btnMulti.id = 'btnModeMultiV2';
      btnMulti.className = 'b';
      btnMulti.textContent = 'MULTI';
      row.insertBefore(btnMulti, btnAll);
    }

    [...row.children].forEach(el => {
      if(el !== btnSolo && el !== btnMulti && el !== btnAll){
        el.remove();
      }
    });

    btnSolo.textContent = 'SOLO';
    btnMulti.textContent = 'MULTI';
    btnAll.textContent = 'ALL';

    // Постоянно поддерживаем правильное состояние подсветки
    const isMulti = !!window.multiSelectMode;
    btnSolo.classList.remove('act');
    btnMulti.classList.remove('act');
    btnSolo.classList.toggle('gd-solo-on', !isMulti);
    btnMulti.classList.toggle('gd-multi-on', isMulti);

    if(!btnMulti._gdBound){
      btnMulti._gdBound = true;
      window.setSelectMode = function(val){
        window.multiSelectMode = !!val;
        btnSolo.classList.remove('act');
        btnMulti.classList.remove('act');
        btnSolo.classList.toggle('gd-solo-on', !window.multiSelectMode);
        btnMulti.classList.toggle('gd-multi-on', window.multiSelectMode);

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
    }
  }, 120);
})();

// === ВОЗВРАТ КНОПКИ ДОБАВИТЬ ПРИБОР В PATCH (ПОИСК .MODAL ПО СОДЕРЖИМОМУ) ===
(function(){
  const getAddModal = () => {
    let m = document.getElementById('modal');
    if(!m){
      m = [...document.querySelectorAll('.modal')].find(el => /добавить\s*прибор/i.test(el.textContent || ''));
      if(m) m.id = 'modal';
    }
    return m;
  };

  const openPatchModal = () => {
    const modal = getAddModal();
    const pBrand = document.getElementById('pBrand');
    const pModel = document.getElementById('pModel');
    const pSpec = document.getElementById('pSpec');
    const pa = document.getElementById('pa');
    const pn = document.getElementById('pn');
    const pQty = document.getElementById('pQty');

    if(pBrand && pModel && typeof LIB === 'object'){
      const br = pBrand.value || Object.keys(LIB)[0];
      const list = LIB[br] || [];
      pModel.innerHTML = list.map(x => `<option value="${x.id}">${x.name}</option>`).join('');
      if(br === 'astera' && list.some(x => x.id === 'ast_m_89')) pModel.value = 'ast_m_89';
      const pr = list.find(x => x.id === pModel.value) || list[0];
      if(pr && pSpec) pSpec.textContent = pr.info || '';
      if(pr && pn){ pn.value = ''; pn.placeholder = (pr.name || '').split('—')[0].trim(); }
    }

    if(pa){
      const listFx = (typeof fx !== 'undefined' && Array.isArray(fx)) ? fx : [];
      const last = listFx[listFx.length - 1];
      const lastCh = last && typeof getProf === 'function' ? (getProf(last.p).ch || 1) : 1;
      let nextA = last ? (Number(last.a) + lastCh) : 1;
      const chk = document.getElementById('chkAddRoundTens');
      if(chk && chk.checked && last && typeof window.nextRoundTenAddr === 'function'){
        nextA = window.nextRoundTenAddr(Number(last.a), lastCh);
      }
      pa.value = Math.min(512, Math.max(1, nextA));
    }

    if(pQty) pQty.value = 1;
    if(modal){
      document.body.appendChild(modal);
      modal.classList.add('open');
      modal.style.setProperty('display', 'flex', 'important');
      modal.style.setProperty('z-index', '999999', 'important');
    }
  };

  document.addEventListener('click', e => {
    const cancel = e.target.closest('#btnCancelPatch');
    const confirm = e.target.closest('#btnConfirmPatch');
    if(cancel || confirm){
      setTimeout(() => {
        const modal = getAddModal();
        if(modal){
          modal.classList.remove('open');
          modal.style.setProperty('display', 'none', 'important');
        }
      }, 20);
    }
  }, true);

  setInterval(() => {
    getAddModal();
    const tools = document.getElementById('centerPatchTools');
    if(!tools) return;

    [...tools.querySelectorAll('button')].forEach(b => {
      if(/добавить\s*прибор/i.test(b.textContent || '') && !b._gdFixedAdd){
        b._gdFixedAdd = true;
        b.style.setProperty('pointer-events', 'auto', 'important');
        b.style.setProperty('cursor', 'pointer', 'important');
        b.addEventListener('click', e => {
          e.preventDefault();
          e.stopImmediatePropagation();
          openPatchModal();
        }, true);
      }
    });

    if(!document.getElementById('btnPatchAddFix') && ![...tools.querySelectorAll('button')].some(b => /добавить\s*прибор/i.test(b.textContent || ''))){
      const addB = document.createElement('button');
      addB.id = 'btnPatchAddFix';
      addB.className = 'b';
      addB.textContent = '+ Добавить прибор';
      addB.style.cssText = 'padding:6px 12px;font-size:11px;font-weight:900;background:#ff9500!important;color:#000!important;border-color:#ffb340!important;cursor:pointer!important;pointer-events:auto!important';
      addB.addEventListener('click', e => {
        e.preventDefault();
        e.stopImmediatePropagation();
        openPatchModal();
      }, true);
      tools.insertBefore(addB, tools.firstChild);
    }
  }, 200);
})();