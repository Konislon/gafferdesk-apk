(function(){
  // Генератор валидного XML-патча для импорта в grandMA2 (Fixture Layers)
  window.buildMa2PatchXml = function(){
    const list = Array.isArray(fx) ? fx : [];
    const esc = s => String(s || '').replace(/[<>&'"]/g, c => ({'<':'&lt;','>':'&gt;','&':'&amp;',"'":'&apos;','"':'&quot;'}[c]));
    const univ = (window.netCfg && Number(window.netCfg.univ)) || 0;
    let xml = '<?xml version="1.0" encoding="utf-8"?>\n<MA xmlns:xsi="http://w3.org" xmlns="http://malighting.de" xsi:schemaLocation="http://malighting.de http://malighting.de" major_vers="3" minor_vers="9" stream_vers="60">\n  <FixtureCollect>\n    <Layer name="GafferDesk_Patch">\n';
    list.forEach((f, idx) => {
      const fixId = idx + 1;
      const dmxAbs = (univ * 512) + (Number(f.a) || 1);
      const pr = typeof getProf === 'function' ? getProf(f.p) : { name: f.p || 'Dimmer', ch: 1 };
      xml += `      <Fixture name="${esc(f.n || ('Fix ' + fixId))}" fixture_id="${fixId}">\n`;
      xml += `        <FixtureType name="${esc(pr.name)}" />\n`;
      xml += `        <SubFixture index="0">\n          <Patch address="${dmxAbs}" />\n        </SubFixture>\n`;
      xml += `      </Fixture>\n`;
    });
    xml += '    </Layer>\n  </FixtureCollect>\n</MA>';
    return xml;
  };

  // Универсальное сохранение файла с выбором папки на ПК или системным меню на Android/iPad
  window.saveFileWithPicker = async function(filename, content, mimeType, ext){
    const blob = new Blob([content], { type: mimeType });

    // 1. Современный диалог "Сохранить как..." на Windows / macOS (Chrome/Edge/Desktop)
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{ description: ext.toUpperCase() + ' File', accept: { [mimeType]: ['.' + ext] } }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return 'Сохранено в выбранную папку: ' + handle.name;
      } catch (e) {
        if (e.name === 'AbortError') return 'Отменено пользователем';
      }
    }

    // 2. Нативный Android / iOS диалог "Сохранить в файлы / Поделиться" (чтобы выбрать папку на планшете/флешке)
    try {
      const fileObj = new File([blob], filename, { type: mimeType });
      if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
        await navigator.share({ files: [fileObj], title: filename });
        return 'Открыто системное окно сохранения: ' + filename;
      }
    } catch (e) {
      if (e.name === 'AbortError') return 'Отменено пользователем';
    }

    // 3. Фолбэк: стандартная загрузка в папку Downloads
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    return 'Скачано в папку «Загрузки» (Downloads): ' + filename;
  };

  // Встраиваем панель "Экспорт / Импорт MA2 и Шоу" в окно настроек/проекта
  setInterval(() => {
    const scanNodesBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('Найти ноды'));
    if(!scanNodesBtn) return;
    const mbox = scanNodesBtn.closest('.mbox');
    if(!mbox || document.getElementById('ma2StorageBox')) return;

    const box = document.createElement('div');
    box.id = 'ma2StorageBox';
    box.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#121216;border:1px solid #3a3222;border-radius:9px;padding:7px';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:10px;font-weight:800;color:#ff9500">💾 ФАЙЛЫ GRANDMA2 И ШОУ (ВЫБОР ПАПКИ)</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
        <button type="button" class="b" id="btnExportMa2Xml" style="padding:5px 6px;font-size:10.5px;font-weight:800;color:#34c759;border-color:rgba(52,199,89,0.5)">📤 Сохранить MA2 (.xml)</button>
        <button type="button" class="b" id="btnImportMa2Any" style="padding:5px 6px;font-size:10.5px;font-weight:800;color:#5ac8fa;border-color:rgba(90,200,250,0.5)">📥 Загрузить MA2 / Шоу</button>
      </div>
      <div id="ma2SavePathStatus" style="font-size:10px;color:#8e8e93">Путь по умолчанию: папка «Загрузки» (Downloads) или выбор папки при сохранении</div>
      <input type="file" id="inpUniversalImport" accept=".xml,.json,.txt" style="display:none">
    `;
    mbox.insertBefore(box, mbox.lastElementChild);

    const stEl = box.querySelector('#ma2SavePathStatus');
    const fileInp = box.querySelector('#inpUniversalImport');

    box.querySelector('#btnExportMa2Xml').onclick = async () => {
      const dt = new Date().toISOString().slice(0,10);
      const xml = window.buildMa2PatchXml();
      const res = await window.saveFileWithPicker(`GafferDesk_MA2_Patch_${dt}.xml`, xml, 'application/xml', 'xml');
      stEl.textContent = res;
      stEl.style.color = '#34c759';
    };

    box.querySelector('#btnImportMa2Any').onclick = () => fileInp.click();

    fileInp.onchange = e => {
      const f = e.target.files && e.target.files[0];
      if(!f) return;
      const r = new FileReader();
      r.onload = () => {
        const txt = String(r.result || '');
        if(f.name.toLowerCase().endsWith('.json')){
          try {
            const data = JSON.parse(txt);
            if(Array.isArray(data.fx)){
              fx.length = 0; data.fx.forEach(x => fx.push(x));
              if(typeof save === 'function') save();
              if(typeof ui === 'function') ui();
              if(typeof rnd === 'function') rnd();
              if(typeof rndLayout === 'function') rndLayout();
              stEl.textContent = 'Загружено шоу: ' + f.name;
              stEl.style.color = '#5ac8fa';
            }
          } catch(err){ stEl.textContent = 'Ошибка чтения JSON'; }
        } else {
          // Парсинг приборов из MA2 XML
          const matches = [...txt.matchAll(/<Fixture[^>]*name="([^"]+)"[^>]*>[\s\S]*?<Patch[^>]*address="(\d+)"/gi)];
          if(matches.length && Array.isArray(fx)){
            matches.forEach((m, i) => {
              const absAddr = parseInt(m[2], 10) || 1;
              const localAddr = ((absAddr - 1) % 512) + 1;
              fx.push({ id: Date.now() + i, n: m[1], a: localAddr, p: 'arri_1', mode: 'cct', d: 0, cd: 0, c: 5600, t: 0, h: 0, sat: 100, e: 'none', s: 1, lx: 35 + (i%6)*10, ly: 35 + Math.floor(i/6)*10 });
            });
            if(typeof save === 'function') save();
            if(typeof ui === 'function') ui();
            if(typeof rnd === 'function') rnd();
            if(typeof rndLayout === 'function') rndLayout();
            stEl.textContent = `Импортировано из MA2 (${f.name}): ${matches.length} приборов`;
            stEl.style.color = '#5ac8fa';
          } else {
            stEl.textContent = 'В XML не найдены теги <Fixture ... address="...">';
            stEl.style.color = '#ff453a';
          }
        }
        fileInp.value = '';
      };
      r.readAsText(f);
    };
  }, 500);
})();