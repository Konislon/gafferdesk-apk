(function(){
  const artBuf = new Uint8Array(530);
  [65,114,116,45,78,101,116,0].forEach((b,i)=>artBuf[i]=b);
  artBuf[8]=0x00; artBuf[9]=0x50; artBuf[10]=0x00; artBuf[11]=14; artBuf[16]=0x02; artBuf[17]=0x00;

  const sacnBuf = new Uint8Array(638);
  sacnBuf[1]=0x10;
  [65,83,67,45,69,49,46,49,55,0,0,0].forEach((b,i)=>sacnBuf[4+i]=b);
  sacnBuf[16]=0x72; sacnBuf[17]=0x6e; sacnBuf[21]=0x04;
  [71,65,70,70,69,82,68,69,83,75,80,82,79,49,50,51].forEach((b,i)=>sacnBuf[22+i]=b);
  sacnBuf[38]=0x72; sacnBuf[39]=0x58; sacnBuf[43]=0x02;
  [71,97,102,102,101,114,68,101,115,107].forEach((b,i)=>sacnBuf[44+i]=b);
  sacnBuf[108]=100; sacnBuf[115]=0x72; sacnBuf[116]=0x0b; sacnBuf[117]=0x02; sacnBuf[118]=0xa1;
  sacnBuf[122]=0x01; sacnBuf[123]=0x02; sacnBuf[124]=0x01;

  let seq = 0;
  window.udpDiagStatus = 'Ожидание отправки...';
  const artNodesMap = new Map();
  const listeners = new Set();

  function getActualNetCfg(){
    try {
      const saved = JSON.parse(localStorage.getItem('gd_net_cfg') || 'null');
      if(saved && typeof saved === 'object') return saved;
    } catch(e){}
    return window.netCfg || { proto: 'artnet', ip: '192.168.4.1', univ: 0 };
  }

  const toB64 = arr => { let s = ''; for(let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]); return btoa(s); };
  const fromB64 = b64 => { const bin = atob(b64); const arr = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i); return arr; };
  const emitToUi = obj => { const raw = JSON.stringify(obj); listeners.forEach(fn => { try { fn({ data: raw }); } catch(e){} }); };

  function transmitUdp(ip, port, b64, bcastAll){
    if(window.AndroidNativeUdp && typeof window.AndroidNativeUdp.sendPacket === 'function'){
      window.AndroidNativeUdp.sendPacket(ip, port, b64, !!bcastAll);
      window.udpDiagStatus = 'OK DirectUDP -> ' + ip + ':' + port;
      return true;
    }
    window.udpDiagStatus = 'ОШИБКА: MainActivity.java на GitHub ещё старый!';
    return false;
  }

  function sendNativeDMX(univ, chMap){
    const cfg = getActualNetCfg();
    const u = Number(univ !== undefined ? univ : cfg.univ) || 0;
    const targetIp = (cfg.ip || '192.168.4.1').trim();
    if(cfg.proto === 'sacn'){
      const sU = u + 1;
      sacnBuf[111] = (seq++) & 0xff;
      sacnBuf[113] = (sU >> 8) & 0xff; sacnBuf[114] = sU & 0xff;
      for(let i = 1; i <= 512; i++) sacnBuf[125 + i] = Math.min(255, Math.max(0, Math.round(chMap[i] || 0)));
      const mcast = '239.255.' + ((sU >> 8) & 0xff) + '.' + (sU & 0xff);
      const b64 = toB64(sacnBuf);
      transmitUdp(mcast, 5568, b64, false);
      if(targetIp && targetIp !== '255.255.255.255' && targetIp !== mcast) transmitUdp(targetIp, 5568, b64, false);
    } else {
      artBuf[14] = u & 0xff; artBuf[15] = (u >> 8) & 0xff;
      for(let i = 1; i <= 512; i++) artBuf[17 + i] = Math.min(255, Math.max(0, Math.round(chMap[i] || 0)));
      transmitUdp(targetIp || '192.168.4.1', 6454, toB64(artBuf), targetIp === '255.255.255.255');
    }
  }

  function sendNativeArtPoll(){
    const poll = new Uint8Array(14);
    [65,114,116,45,78,101,116,0].forEach((b,i)=>poll[i]=b);
    poll[8] = 0x00; poll[9] = 0x20; poll[11] = 14; poll[12] = 0x02;
    const cfg = getActualNetCfg();
    transmitUdp(cfg.ip || '192.168.4.1', 6454, toB64(poll), true);
  }

  window.onAndroidUdpPacket = function(srcIp, b64){
    try {
      const msg = fromB64(b64);
      if(msg.length < 12) return;
      const op = msg[8] | (msg[9] << 8);
      if(op === 0x2100 && msg.length >= 200){
        const rawIp = msg[10] + '.' + msg[11] + '.' + msg[12] + '.' + msg[13];
        const ip = rawIp !== '0.0.0.0' ? rawIp : srcIp;
        let sName = '';
        for(let i = 26; i < 44 && msg[i]; i++) sName += String.fromCharCode(msg[i]);
        const univ = ((msg[18] & 0x7f) << 8) | ((msg[19] & 0x0f) << 4) | (msg[190] & 0x0f);
        artNodesMap.set(ip, { ip, name: sName.trim() || ('Node ' + ip), univ });
        emitToUi({ type: 'ART_NODES', nodes: [...artNodesMap.values()] });
      }
    } catch(e){}
  };

  const uiWait = setInterval(() => {
    const ipInp = document.getElementById('inpNetIp');
    if(!ipInp || document.getElementById('androidUdpDiagBox')) return;
    clearInterval(uiWait);
    const mbox = ipInp.closest('.mbox');
    if(!mbox) return;
    const box = document.createElement('div');
    box.id = 'androidUdpDiagBox';
    box.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#0e1216;border:1px solid #2e3b4e;border-radius:8px;padding:7px;font-size:11px';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:800;color:#5ac8fa">📡 ДИАГНОСТИКА ANDROID UDP</span><button class="b" id="btnTestAll512" style="padding:3px 8px;font-size:10px;font-weight:900;background:#ff9500!important;color:#000!important">⚡ Тест 512 ch FULL</button></div><div id="diagLocalIpLbl" style="color:#aeaeb2;font-family:monospace">Wi-Fi / Счётчик: проверка...</div><div id="diagTxStatusLbl" style="color:#34c759;font-family:monospace;font-weight:700">Статус: ожидание...</div>';
    mbox.insertBefore(box, mbox.lastElementChild);

    document.getElementById('btnTestAll512').onclick = () => {
      const full = {};
      for(let i = 1; i <= 512; i++) full[i] = 255;
      sendNativeDMX(undefined, full);
    };

    setInterval(() => {
      const stLbl = document.getElementById('diagTxStatusLbl');
      const ipLbl = document.getElementById('diagLocalIpLbl');
      if(stLbl){
        stLbl.textContent = window.udpDiagStatus;
        stLbl.style.color = window.udpDiagStatus.startsWith('ОШИБКА') ? '#ff453a' : '#34c759';
      }
      if(ipLbl && window.AndroidNativeUdp && window.AndroidNativeUdp.getStats){
        ipLbl.textContent = window.AndroidNativeUdp.getStats();
      }
    }, 450);
  }, 500);

  const NativeBridgeWS = function(){
    this.readyState = 1;
    this.addEventListener = (ev, fn) => { if(ev === 'message') listeners.add(fn); };
    this.removeEventListener = (ev, fn) => { if(ev === 'message') listeners.delete(fn); };
    this.send = raw => {
      try {
        const d = JSON.parse(raw);
        if(d.type === 'SET') sendNativeDMX(d.u, d.ch);
        else if(d.type === 'NET' && d.cfg) localStorage.setItem('gd_net_cfg', JSON.stringify(d.cfg));
        else if(d.type === 'ART_POLL'){ artNodesMap.clear(); sendNativeArtPoll(); }
      } catch(e){}
    };
    setTimeout(() => { if(typeof this.onopen === 'function') this.onopen(); }, 50);
  };
  NativeBridgeWS.OPEN = 1;
  window.WebSocket = NativeBridgeWS;
})();
(function(){
  function exportJsonToAndroid(fname, blobUrl){
    fetch(blobUrl).then(r => r.text()).then(txt => {
      if(window.AndroidNativeUdp && typeof window.AndroidNativeUdp.saveFile === 'function'){
        window.AndroidNativeUdp.saveFile(fname, txt);
      }
    }).catch(()=>{});
  }

  const origClick = HTMLAnchorElement.prototype.click;
  HTMLAnchorElement.prototype.click = function(){
    if(this.hasAttribute('download') && this.href && this.href.startsWith('blob:') && window.AndroidNativeUdp && window.AndroidNativeUdp.saveFile){
      exportJsonToAndroid(this.getAttribute('download') || ('GafferDesk_Show_' + Date.now() + '.json'), this.href);
      return;
    }
    return origClick.apply(this, arguments);
  };

  setInterval(() => {
    const inp = document.getElementById('inpImportFile');
    if(inp){
      inp.setAttribute('accept', '*/*');
      if(inp.style.display === 'none'){
        inp.style.display = 'block';
        inp.style.position = 'fixed';
        inp.style.left = '-9999px';
        inp.style.opacity = '0';
      }
    }
    const expBtn = document.getElementById('btnExportShow');
    if(expBtn && !document.getElementById('btnAndroidSaveQuick')){
      const setupTitle = [...document.querySelectorAll('*')].find(el => el.children.length === 0 && el.textContent.trim() === 'СЕТАП');
      if(setupTitle && setupTitle.parentElement){
        const bar = document.createElement('div');
        bar.style.cssText = 'display:inline-flex;gap:4px;margin-left:8px;vertical-align:middle';
        bar.innerHTML = '<button class="b" id="btnAndroidSaveQuick" style="padding:2px 7px;font-size:10px;font-weight:800;border-color:#ff9500;color:#ff9500">💾 Сохр.</button><button class="b" id="btnAndroidLoadQuick" style="padding:2px 7px;font-size:10px;font-weight:800;border-color:#5ac8fa;color:#5ac8fa">📂 Загр.</button>';
        setupTitle.parentElement.insertBefore(bar, setupTitle.nextSibling);
        document.getElementById('btnAndroidSaveQuick').onclick = () => {
          const dropSave = document.getElementById('dropSaveFull');
          if(dropSave) dropSave.click();
          else expBtn.click();
        };
        document.getElementById('btnAndroidLoadQuick').onclick = () => {
          const impBtn = document.getElementById('btnImportShow');
          if(impBtn) impBtn.click();
          else if(inp) inp.click();
        };
      }
    }
  }, 800);
})();
