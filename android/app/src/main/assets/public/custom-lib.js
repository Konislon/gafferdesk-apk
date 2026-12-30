(function(){
  const t = setInterval(() => {
    const brandSel = document.getElementById('pBrand');
    const modelSel = document.getElementById('pModel');
    if(!brandSel || !modelSel || typeof LIB === 'undefined') return;
    clearInterval(t);
    if(document.getElementById('customProfWrap')) return;

    // 1. Добавляем новые мануфактуры в LIB с правильной структурой ключей
    const NEW_BRANDS = {
      generic: {
        label: 'Generic / Dimmer (1–6 ch)',
        items: [
          { id: 'gen_1ch', name: 'Dimmer 1ch (0-100%)', tag: 'Dim', ch: 1, map: '1:Dimmer', m: 'dim' },
          { id: 'gen_2ch', name: 'Bi-Color 2ch (Dim + CCT)', tag: 'BiCol', ch: 2, map: '1:Dim 2:CCT', m: 'cct' },
          { id: 'gen_3ch', name: 'RGB 3ch (R-G-B)', tag: 'RGB', ch: 3, map: '1:Red 2:Green 3:Blue', m: 'rgb' },
          { id: 'gen_4rgbw', name: 'RGBW 4ch (R-G-B-W)', tag: 'RGBW', ch: 4, map: '1:R 2:G 3:B 4:W', m: 'rgbw' },
          { id: 'gen_4drgb', name: 'Dim + RGB 4ch', tag: 'DRGB', ch: 4, map: '1:Dim 2:R 3:G 4:B', m: 'drgb' },
          { id: 'gen_6hsi', name: 'Full HSI/CCT 6ch', tag: 'HSI6', ch: 6, map: '1:Dim 2:CCT 3:Tint 4:H 5:S 6:FX', m: 'std' }
        ]
      },
      creamsource: {
        label: 'Creamsource (Vortex)',
        items: [
          { id: 'cs_v8', name: 'Vortex8 (CCT/RGBW)', tag: 'Vortex8', ch: 11, map: '1:Dim 2:CCT 3:Tint 4:XF 5:R 6:G 7:B 8:W', m: 'std' },
          { id: 'cs_v4', name: 'Vortex4 (CCT/RGBW)', tag: 'Vortex4', ch: 11, map: '1:Dim 2:CCT 3:Tint 4:XF 5:R 6:G 7:B 8:W', m: 'std' }
        ]
      },
      litepanels: {
        label: 'Litepanels (Gemini)',
        items: [
          { id: 'lp_gem2', name: 'Gemini 2x1 Hard (RGBWW)', tag: 'Gemini', ch: 9, map: '1:Dim 2:CCT 3:Tint 4:XF 5:R 6:G 7:B', m: 'std' },
          { id: 'lp_gem1', name: 'Gemini 1x1 Soft (RGBWW)', tag: 'Gem1x1', ch: 9, map: '1:Dim 2:CCT 3:Tint 4:XF 5:R 6:G 7:B', m: 'std' }
        ]
      },
      kinoflo: {
        label: 'Kino Flo (Celeb / FreeStyle)',
        items: [
          { id: 'kf_free', name: 'FreeStyle T44 (DMX)', tag: 'Kino', ch: 9, map: '1:Dim 2:CCT 3:Tint 4:Hue 5:Sat', m: 'std' },
          { id: 'kf_cel', name: 'Celeb 450Q LED', tag: 'Celeb', ch: 9, map: '1:Dim 2:CCT 3:Tint 4:Hue 5:Sat', m: 'std' }
        ]
      },
      stage: {
        label: 'Robe / Claypaky / Stage',
        items: [
          { id: 'st_wash6', name: 'LED Wash RGBW (6ch)', tag: 'Wash', ch: 6, map: '1:Dim 2:R 3:G 4:B 5:W 6:Strobe', m: 'rgbw' },
          { id: 'st_beam16', name: 'Moving Spot / Beam (16ch)', tag: 'Beam', ch: 16, map: '1:Pan 2:Tilt 3:Dim 4:Col 5:Gobo', m: 'dim' }
        ]
      }
    };

    window.customProfiles = JSON.parse(localStorage.getItem('gd_custom_profs') || '[]');
    LIB.custom = window.customProfiles;

    for(const [key, data] of Object.entries(NEW_BRANDS)){
      LIB[key] = data.items;
      const opt = document.createElement('option');
      opt.value = key;
      opt.textContent = data.label;
      brandSel.appendChild(opt);
    }

    const custOpt = document.createElement('option');
    custOpt.value = 'custom';
    custOpt.textContent = '⭐ Мои профили (Custom)';
    brandSel.appendChild(custOpt);

    // 2. Форма создания своего профиля (1-32 ch) прямо в окне добавления
    const cWrap = document.createElement('div');
    cWrap.id = 'customProfWrap';
    cWrap.style.cssText = 'background:#141418;padding:8px;border-radius:9px;border:1px solid #32323a;display:flex;flex-direction:column;gap:6px';
    cWrap.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:11px;font-weight:800;color:#ff9500">🛠️ СВОЙ ПРОФИЛЬ (1–32 CH)</span>
        <button type="button" class="b" id="btnToggleCustForm" style="padding:3px 8px;font-size:10px">+ Создать свой</button>
      </div>
      <div id="custFormFields" style="display:none;flex-direction:column;gap:5px">
        <div style="display:flex;gap:5px">
          <input id="custProfName" class="inp" placeholder="Имя (напр. Диммер 2ch)" style="padding:6px;font-size:12px;flex:1.6">
          <input id="custProfCh" class="inp" type="number" min="1" max="32" value="1" title="Кол-во каналов" style="padding:6px;font-size:12px;width:58px;text-align:center">
        </div>
        <div style="display:flex;gap:5px">
          <select id="custProfMode" class="inp" style="padding:6px;font-size:11px;flex:1">
            <option value="dim">1ch: Диммер (Ch 1 = Dim)</option>
            <option value="cct">2ch: Bi-Color (1=Dim, 2=CCT)</option>
            <option value="rgb">3ch: RGB (1=R, 2=G, 3=B)</option>
            <option value="drgb">4ch: Dim + RGB (1=Dim, 2-4=RGB)</option>
            <option value="std">8ch: Полный (Dim + CCT + HSI)</option>
          </select>
          <button type="button" class="b" id="btnSaveCustProf" style="padding:6px 10px;font-size:11px;font-weight:800;background:#34c759!important;color:#000!important">OK</button>
        </div>
      </div>
    `;
    modelSel.insertAdjacentElement('afterend', cWrap);

    const fields = document.getElementById('custFormFields');
    document.getElementById('btnToggleCustForm').onclick = () => {
      fields.style.display = fields.style.display === 'none' ? 'flex' : 'none';
    };

    document.getElementById('btnSaveCustProf').onclick = () => {
      const nm = document.getElementById('custProfName').value.trim() || 'Custom';
      const ch = Math.max(1, Math.min(32, +document.getElementById('custProfCh').value || 1));
      const m = document.getElementById('custProfMode').value;
      const id = 'cust_' + Date.now();
      const newProf = { id, name: `${nm} (${ch}ch)`, tag: nm.slice(0, 8), ch, map: `Custom ${ch}ch (${m.toUpperCase()})`, m };

      window.customProfiles.push(newProf);
      LIB.custom = window.customProfiles;
      localStorage.setItem('gd_custom_profs', JSON.stringify(window.customProfiles));

      brandSel.value = 'custom';
      brandSel.dispatchEvent(new Event('change'));
      modelSel.value = id;
      modelSel.dispatchEvent(new Event('change'));
      fields.style.display = 'none';
    };

    // Привязываем кнопку "+ Добавить прибор" из центрального окна PATCH к btnAdd
    const centerAdd = [...document.querySelectorAll('#centerPatchTools button')].find(b => b.textContent.includes('Добавить прибор'));
    if(centerAdd && typeof btnAdd !== 'undefined'){
      centerAdd.onclick = () => btnAdd.click();
    }
  }, 350);
})();
