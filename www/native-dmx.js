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

  let seq = 0, rdmTn = 1;
  window.udpDiagStatus = 'Инициализация...';
  const artNodesMap = new Map();
  const rdmDevMap = new Map();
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

  function emitToUi(obj){
    const raw = JSON.stringify(obj);
    listeners.forEach(fn => { try { fn({ data: raw }); } catch(e){} });
  }

  let cachedUdpPlugin = null;
  function getUdp(){
    if(cachedUdpPlugin) return cachedUdpPlugin;
    const cap = window.Capacitor;
    if(!cap) return null;
    if(cap.Plugins && cap.Plugins.DmxUdp){
      cachedUdpPlugin = cap.Plugins.DmxUdp;
      return cachedUdpPlugin;
    }
    if(typeof cap.registerPlugin === 'function'){
      try {
        cachedUdpPlugin = cap.registerPlugin('DmxUdp');
        return cachedUdpPlugin;
      } catch(e){}
    }
    return null;
  }

  function sendNativeDMX(univ, chMap){
    const udp = getUdp();
    if(!udp){
      window.udpDiagStatus = 'ОШИБКА: DmxUdp не найден. Плагины: ' + Object.keys(window.Capacitor?.Plugins || {}).join(',');
      return;
    }
    const cfg = getActualNetCfg();
    const u = Number(univ !== undefined ? univ : cfg.univ) || 0;
    const targetIp = (cfg.ip || '192.168.4.1').trim();

    if(cfg.proto === 'sacn'){
      const sU = u + 1;
      sacnBuf[111] = (seq++) & 0xff;
      sacnBuf[113] = (sU >> 8) & 0xff; sacnBuf[114] = sU & 0xff;
      for(let i = 1; i <= 512; i++) sacnBuf[125 + i] = Math.min(255, Math.max(0, Math.round(chMap[i] || 0)));
      const mcast = `239.255.${(sU >> 8) & 0xff}.${sU & 0xff}`;
      const b64 = toB64(sacnBuf);
      udp.send({ ip: mcast, port: 5568, data: b64, broadcastAll: false })
        .then(r => { window.udpDiagStatus = `OK sACN U${sU} -> ${mcast} (TX: ${r.txCount})`; })
        .catch(e => { window.udpDiagStatus = `ОШИБКА sACN: ${e.message || e}`; });
      if(targetIp && targetIp !== '255.255.255.255' && targetIp !== mcast){
        udp.send({ ip: targetIp, port: 5568, data: b64, broadcastAll: false }).catch(()=>{});
      }
    } else {
      artBuf[14] = u & 0xff; artBuf[15] = (u >> 8) & 0xff;
      for(let i = 1; i <= 512; i++) artBuf[17 + i] = Math.min(255, Math.max(0, Math.round(chMap[i] || 0)));
      udp.send({ ip: targetIp || '192.168.4.1', port: 6454, data: toB64(artBuf), broadcastAll: targetIp === '255.255.255.255' })
        .then(r => { window.udpDiagStatus = `OK Art-Net U${u} -> ${r.target} (TX: ${r.txCount})`; })
        .catch(e => { window.udpDiagStatus = `ОШИБКА UDP: ${e.message || e}`; });
    }
  }

  function sendNativeArtPoll(){
    const udp = getUdp();
    if(!udp) return;
    const poll = new Uint8Array(14);
    [65,114,116,45,78,101,116,0].forEach((b,i)=>poll[i]=b);
    poll[8] = 0x00; poll[9] = 0x20; poll[11] = 14; poll[12] = 0x02;
    const cfg = getActualNetCfg();
    udp.send({ ip: cfg.ip || '192.168.4.1', port: 6454, data: toB64(poll), broadcastAll: true }).catch(()=>{});
  }

  function sendNativeRdmScan(univ){
    const udp = getUdp();
    if(!udp) return;
    const u = Number(univ) || 0;
    const req = new Uint8Array(25);
    [65,114,116,45,78,101,116,0].forEach((b,i)=>req[i]=b);
    req[8] = 0x00; req[9] = 0x80; req[11] = 14;
    req[14] = (u >> 8) & 0xff; req[16] = 1; req[17] = u & 0xff;
    const cfg = getActualNetCfg();
    udp.send({ ip: cfg.ip || '192.168.4.1', port: 6454, data: toB64(req), broadcastAll: true }).catch(()=>{});
  }

  // Добавляем панель живой диагностики + кнопку ТЕСТ 512 КАНАЛОВ в окно настроек сети
  const uiDiagWait = setInterval(() => {
    const ipInp = document.getElementById('inpNetIp');
    if(!ipInp || document.getElementById('androidUdpDiagBox')) return;
    clearInterval(uiDiagWait);
    const mbox = ipInp.closest('.mbox');
    if(!mbox) return;

    const box = document.createElement('div');
    box.id = 'androidUdpDiagBox';
    box.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#0e1216;border:1px solid #2e3b4e;border-radius:8px;padding:7px;font-size:11px';
    box.innerHTML = `
      <div style="display:flex;justify-content:space-between;align-items:center">
        <span style="font-weight:800;color:#5ac8fa">📡 ДИАГНОСТИКА ANDROID UDP</span>
        <button class="b" id="btnTestAll512" style="padding:3px 8px;font-size:10px;font-weight:900;background:#ff9500!important;color:#000!important">⚡ Тест 512 ch FULL</button>
      </div>
      <div id="diagLocalIpLbl" style="color:#aeaeb2;font-family:monospace">IP планшета: проверка...</div>
      <div id="diagTxStatusLbl" style="color:#34c759;font-family:monospace;font-weight:700">Статус: ожидание...</div>
    `;
    mbox.insertBefore(box, mbox.lastElementChild);

    document.getElementById('btnTestAll512').onclick = () => {
      const fullMap = {};
      for(let i = 1; i <= 512; i++) fullMap[i] = 255;
      sendNativeDMX(undefined, fullMap);
    };

    setInterval(() => {
      const stLbl = document.getElementById('diagTxStatusLbl');
      const ipLbl = document.getElementById('diagLocalIpLbl');
      if(stLbl){
        stLbl.textContent = window.udpDiagStatus;
        stLbl.style.color = window.udpDiagStatus.startsWith('ОШИБКА') ? '#ff453a' : '#34c759';
      }
      const udp = getUdp();
      if(udp && udp.getNetInfo && ipLbl){
        udp.getNetInfo().then(info => {
          ipLbl.textContent = `Wi-Fi IP планшета: ${info.localIps} | TX: ${info.txCount} | RX: ${info.rxCount}`;
        }).catch(()=>{});
      }
    }, 500);
  }, 500);

  const hookRx = setInterval(() => {
    const udp = getUdp();
    if(!udp || !udp.addListener) return;
    clearInterval(hookRx);
    udp.addListener('udpPacket', ev => {
      try {
        const msg = fromB64(ev.data);
        if(msg.length < 12) return;
        const op = msg[8] | (msg[9] << 8);
        if(op === 0x2100 && msg.length >= 200){
          const ip = `${msg[10]}.${msg[11]}.${msg[12]}.${msg[13]}` !== '0.0.0.0'
            ? `${msg[10]}.${msg[11]}.${msg[12]}.${msg[13]}` : ev.ip;
          let sName = '';
          for(let i=26; i<44 && msg[i]; i++) sName += String.fromCharCode(msg[i]);
          const univ = ((msg[18] & 0x7f) << 8) | ((msg[19] & 0x0f) << 4) | (msg[190] & 0x0f);
          artNodesMap.set(ip, { ip, name: sName.trim() || ('Node ' + ip), univ });
          emitToUi({ type: 'ART_NODES', nodes: [...artNodesMap.values()] });
        }
      } catch(e){}
    });
  }, 200);

  const NativeBridgeWS = function(){
    this.readyState = 1;
    this.addEventListener = (ev, fn) => { if(ev === 'message') listeners.add(fn); };
    this.removeEventListener = (ev, fn) => { if(ev === 'message') listeners.delete(fn); };
    this.send = (raw) => {
      try {
        const d = JSON.parse(raw);
        if(d.type === 'SET') sendNativeDMX(d.u, d.ch);
        else if(d.type === 'NET' && d.cfg) localStorage.setItem('gd_net_cfg', JSON.stringify(d.cfg));
        else if(d.type === 'ART_POLL'){ artNodesMap.clear(); sendNativeArtPoll(); }
        else if(d.type === 'RDM_SCAN'){ rdmDevMap.clear(); sendNativeRdmScan(d.univ); }
      } catch(e){}
    };
    setTimeout(() => { if(typeof this.onopen === 'function') this.onopen(); }, 50);
  };
  NativeBridgeWS.OPEN = 1;
  window.WebSocket = NativeBridgeWS;
})();


