(function(){
  // Р“РµРЅРµСЂР°С‚РѕСЂ РІР°Р»РёРґРЅРѕРіРѕ XML-РїР°С‚С‡Р° РґР»СЏ РёРјРїРѕСЂС‚Р° РІ grandMA2 (Fixture Layers)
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

  // РЈРЅРёРІРµСЂСЃР°Р»СЊРЅРѕРµ СЃРѕС…СЂР°РЅРµРЅРёРµ С„Р°Р№Р»Р° СЃ РІС‹Р±РѕСЂРѕРј РїР°РїРєРё РЅР° РџРљ РёР»Рё СЃРёСЃС‚РµРјРЅС‹Рј РјРµРЅСЋ РЅР° Android/iPad
    window.saveFileWithPicker = async function(filename, content, mimeType, ext){
    if (window.AndroidNativeUdp && typeof window.AndroidNativeUdp.saveTextFile === 'function') {
      const res = window.AndroidNativeUdp.saveTextFile(filename, content);
      if (String(res).startsWith('OK:')) return '✅ Сохранено в Загрузки: ' + res.slice(3);
      return '❌ Ошибка записи: ' + res;
    }
    const blob = new Blob([content], { type: mimeType });

    // 1. РЎРѕРІСЂРµРјРµРЅРЅС‹Р№ РґРёР°Р»РѕРі "РЎРѕС…СЂР°РЅРёС‚СЊ РєР°Рє..." РЅР° Windows / macOS (Chrome/Edge/Desktop)
    if (window.showSaveFilePicker) {
      try {
        const handle = await window.showSaveFilePicker({
          suggestedName: filename,
          types: [{ description: ext.toUpperCase() + ' File', accept: { [mimeType]: ['.' + ext] } }]
        });
        const writable = await handle.createWritable();
        await writable.write(blob);
        await writable.close();
        return 'РЎРѕС…СЂР°РЅРµРЅРѕ РІ РІС‹Р±СЂР°РЅРЅСѓСЋ РїР°РїРєСѓ: ' + handle.name;
      } catch (e) {
        if (e.name === 'AbortError') return 'РћС‚РјРµРЅРµРЅРѕ РїРѕР»СЊР·РѕРІР°С‚РµР»РµРј';
      }
    }

    // 2. РќР°С‚РёРІРЅС‹Р№ Android / iOS РґРёР°Р»РѕРі "РЎРѕС…СЂР°РЅРёС‚СЊ РІ С„Р°Р№Р»С‹ / РџРѕРґРµР»РёС‚СЊСЃСЏ" (С‡С‚РѕР±С‹ РІС‹Р±СЂР°С‚СЊ РїР°РїРєСѓ РЅР° РїР»Р°РЅС€РµС‚Рµ/С„Р»РµС€РєРµ)
    try {
      const fileObj = new File([blob], filename, { type: mimeType });
      if (navigator.canShare && navigator.canShare({ files: [fileObj] })) {
        await navigator.share({ files: [fileObj], title: filename });
        return 'РћС‚РєСЂС‹С‚Рѕ СЃРёСЃС‚РµРјРЅРѕРµ РѕРєРЅРѕ СЃРѕС…СЂР°РЅРµРЅРёСЏ: ' + filename;
      }
    } catch (e) {
      if (e.name === 'AbortError') return 'РћС‚РјРµРЅРµРЅРѕ РїРѕР»СЊР·РѕРІР°С‚РµР»РµРј';
    }

    // 3. Р¤РѕР»Р±СЌРє: СЃС‚Р°РЅРґР°СЂС‚РЅР°СЏ Р·Р°РіСЂСѓР·РєР° РІ РїР°РїРєСѓ Downloads
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    setTimeout(() => { URL.revokeObjectURL(url); a.remove(); }, 1000);
    return 'РЎРєР°С‡Р°РЅРѕ РІ РїР°РїРєСѓ В«Р—Р°РіСЂСѓР·РєРёВ» (Downloads): ' + filename;
  };

  // Р’СЃС‚СЂР°РёРІР°РµРј РїР°РЅРµР»СЊ "Р­РєСЃРїРѕСЂС‚ / РРјРїРѕСЂС‚ MA2 Рё РЁРѕСѓ" РІ РѕРєРЅРѕ РЅР°СЃС‚СЂРѕРµРє/РїСЂРѕРµРєС‚Р°
  setInterval(() => {
    const scanNodesBtn = [...document.querySelectorAll('button')].find(b => b.textContent.includes('РќР°Р№С‚Рё РЅРѕРґС‹'));
    if(!scanNodesBtn) return;
    const mbox = scanNodesBtn.closest('.mbox');
    if(!mbox || document.getElementById('ma2StorageBox')) return;

    const box = document.createElement('div');
    box.id = 'ma2StorageBox';
    box.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#121216;border:1px solid #3a3222;border-radius:9px;padding:7px';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-size:10px;font-weight:800;color:#ff9500">рџ’ѕ Р¤РђР™Р›Р« GRANDMA2 Р РЁРћРЈ (Р’Р«Р‘РћР  РџРђРџРљР)</span>
      </div>
      <div style="display:grid;grid-template-columns:1fr 1fr;gap:5px">
        <button type="button" class="b" id="btnExportMa2Xml" style="padding:5px 6px;font-size:10.5px;font-weight:800;color:#34c759;border-color:rgba(52,199,89,0.5)">рџ“¤ РЎРѕС…СЂР°РЅРёС‚СЊ MA2 (.xml)</button>
        <button type="button" class="b" id="btnImportMa2Any" style="padding:5px 6px;font-size:10.5px;font-weight:800;color:#5ac8fa;border-color:rgba(90,200,250,0.5)">рџ“Ґ Р—Р°РіСЂСѓР·РёС‚СЊ MA2 / РЁРѕСѓ</button>
      </div>
      <div id="ma2SavePathStatus" style="font-size:10px;color:#8e8e93">РџСѓС‚СЊ РїРѕ СѓРјРѕР»С‡Р°РЅРёСЋ: РїР°РїРєР° В«Р—Р°РіСЂСѓР·РєРёВ» (Downloads) РёР»Рё РІС‹Р±РѕСЂ РїР°РїРєРё РїСЂРё СЃРѕС…СЂР°РЅРµРЅРёРё</div>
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
              stEl.textContent = 'Р—Р°РіСЂСѓР¶РµРЅРѕ С€РѕСѓ: ' + f.name;
              stEl.style.color = '#5ac8fa';
            }
          } catch(err){ stEl.textContent = 'РћС€РёР±РєР° С‡С‚РµРЅРёСЏ JSON'; }
        } else {
          // РџР°СЂСЃРёРЅРі РїСЂРёР±РѕСЂРѕРІ РёР· MA2 XML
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
            stEl.textContent = `РРјРїРѕСЂС‚РёСЂРѕРІР°РЅРѕ РёР· MA2 (${f.name}): ${matches.length} РїСЂРёР±РѕСЂРѕРІ`;
            stEl.style.color = '#5ac8fa';
          } else {
            stEl.textContent = 'Р’ XML РЅРµ РЅР°Р№РґРµРЅС‹ С‚РµРіРё <Fixture ... address="...">';
            stEl.style.color = '#ff453a';
          }
        }
        fileInp.value = '';
      };
      r.readAsText(f);
    };
  }, 500);
})();