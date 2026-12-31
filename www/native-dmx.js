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
  window.lastPollInfo = 'Poll не запускался';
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
    window.udpDiagStatus = 'ОШИБКА: нет AndroidNativeUdp';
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

  window.sendNativeArtPoll = function(){
    artNodesMap.clear();
    const poll = new Uint8Array(14);
    [65,114,116,45,78,101,116,0].forEach((b,i)=>poll[i]=b);
    poll[8] = 0x00; poll[9] = 0x20; poll[11] = 14; poll[12] = 0x02;
    const b64 = toB64(poll);
    const cfg = getActualNetCfg();
    const targets = [
      (cfg.ip || '192.168.4.1').trim(),
      '192.168.4.1',
      '192.168.4.255',
      '192.168.1.255',
      '192.168.0.255',
      '2.255.255.255',
      '255.255.255.255'
    ];
    const uniq = [...new Set(targets.filter(Boolean))];
    uniq.forEach(ip => transmitUdp(ip, 6454, b64, ip.endsWith('.255')));
    window.lastPollInfo = 'Poll отправлен (' + uniq.length + ' адр.) в ' + new Date().toLocaleTimeString();
  };

  window.onAndroidUdpPacket = function(srcIp, b64){
    try {
      const msg = fromB64(b64);
      if(msg.length < 12) return;
      const op = msg[8] | (msg[9] << 8);
      window.lastPollInfo = 'RX UDP от ' + srcIp + ' op=0x' + op.toString(16);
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

  // Прямой перехват кликов по кнопкам поиска нод в интерфейсе (обходит любые блокировки ws.send)
  document.addEventListener('click', e => {
    const btn = e.target.closest('button');
    if(!btn) return;
    if(btn.id === 'btnTopArtPoll' || /найти ноды/i.test(btn.textContent)){
      window.sendNativeArtPoll();
      setTimeout(window.sendNativeArtPoll, 250);
    }
  }, true);

  const uiWait = setInterval(() => {
    const ipInp = document.getElementById('inpNetIp');
    if(!ipInp || document.getElementById('androidUdpDiagBox')) return;
    clearInterval(uiWait);
    const mbox = ipInp.closest('.mbox');
    if(!mbox) return;
    const box = document.createElement('div');
    box.id = 'androidUdpDiagBox';
    box.style.cssText = 'display:flex;flex-direction:column;gap:5px;background:#0e1216;border:1px solid #2e3b4e;border-radius:8px;padding:7px;font-size:11px';
    box.innerHTML = '<div style="display:flex;justify-content:space-between;align-items:center"><span style="font-weight:800;color:#5ac8fa">📡 ДИАГНОСТИКА ANDROID UDP</span><button class="b" id="btnTestAll512" style="padding:3px 8px;font-size:10px;font-weight:900;background:#ff9500!important;color:#000!important">⚡ Тест 512 ch FULL</button></div><div id="diagLocalIpLbl" style="color:#aeaeb2;font-family:monospace">Wi-Fi / Счётчик: проверка...</div><div id="diagTxStatusLbl" style="color:#34c759;font-family:monospace;font-weight:700">Статус: ожидание...</div><div id="diagPollLbl" style="color:#ffd60a;font-family:monospace">Poll: ожидание...</div>';
    mbox.insertBefore(box, mbox.lastElementChild);

    document.getElementById('btnTestAll512').onclick = () => {
      const full = {};
      for(let i = 1; i <= 512; i++) full[i] = 255;
      sendNativeDMX(undefined, full);
    };

    setInterval(() => {
      const stLbl = document.getElementById('diagTxStatusLbl');
      const ipLbl = document.getElementById('diagLocalIpLbl');
      const plLbl = document.getElementById('diagPollLbl');
      if(stLbl){
        stLbl.textContent = window.udpDiagStatus;
        stLbl.style.color = window.udpDiagStatus.startsWith('ОШИБКА') ? '#ff453a' : '#34c759';
      }
      if(ipLbl && window.AndroidNativeUdp && window.AndroidNativeUdp.getStats){
        ipLbl.textContent = window.AndroidNativeUdp.getStats();
      }
      if(plLbl) plLbl.textContent = window.lastPollInfo;
    }, 450);
  }, 500);

  setInterval(() => {
    const st = document.getElementById('status');
    if(st && st.textContent.includes('Offline')){
      st.textContent = window.AndroidNativeUdp ? '• Art-Net Ready' : '• UDP Bridge Ready';
      st.style.color = '#34c759';
    }
  }, 600);

  const NativeBridgeWS = function(){
    this.readyState = 1;
    this.addEventListener = (ev, fn) => { if(ev === 'message') listeners.add(fn); };
    this.removeEventListener = (ev, fn) => { if(ev === 'message') listeners.delete(fn); };
    this.send = raw => {
      try {
        const d = JSON.parse(raw);
        if(d.type === 'SET') sendNativeDMX(d.u, d.ch);
        else if(d.type === 'NET' && d.cfg) localStorage.setItem('gd_net_cfg', JSON.stringify(d.cfg));
        else if(d.type === 'ART_POLL') window.sendNativeArtPoll();
      } catch(e){}
    };
    setTimeout(() => { if(typeof this.onopen === 'function') this.onopen(); }, 50);
  };
  NativeBridgeWS.OPEN = 1;
  window.WebSocket = NativeBridgeWS;
})();
