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
  const artNodesMap = new Map();
  const rdmDevMap = new Map();
  const listeners = new Set();

  // Читаем всегда актуальную конфигурацию сети из localStorage (куда пишет UI)
  function getActualNetCfg(){
    try {
      const saved = JSON.parse(localStorage.getItem('gd_net_cfg') || 'null');
      if(saved && typeof saved === 'object') return saved;
    } catch(e){}
    return window.netCfg || { proto: 'artnet', ip: '255.255.255.255', univ: 0 };
  }

  const toB64 = arr => {
    let s = '';
    for(let i = 0; i < arr.length; i++) s += String.fromCharCode(arr[i]);
    return btoa(s);
  };
  const fromB64 = b64 => {
    const bin = atob(b64);
    const arr = new Uint8Array(bin.length);
    for(let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
    return arr;
  };

  function emitToUi(obj){
    const raw = JSON.stringify(obj);
    listeners.forEach(fn => { try { fn({ data: raw }); } catch(e){} });
  }

  function getUdp(){
    return window.Capacitor && window.Capacitor.Plugins && window.Capacitor.Plugins.DmxUdp;
  }

  function sendNativeDMX(univ, chMap){
    const udp = getUdp();
    if(!udp) return;
    const cfg = getActualNetCfg();
    const u = Number(univ !== undefined ? univ : cfg.univ) || 0;
    const targetIp = (cfg.ip || '255.255.255.255').trim();

    if(cfg.proto === 'sacn'){
      const sU = u + 1;
      sacnBuf[111] = (seq++) & 0xff;
      sacnBuf[113] = (sU >> 8) & 0xff; sacnBuf[114] = sU & 0xff;
      for(let i = 1; i <= 512; i++) sacnBuf[125 + i] = Math.min(255, Math.max(0, Math.round(chMap[i] || 0)));
      const mcast = `239.255.${(sU >> 8) & 0xff}.${sU & 0xff}`;
      const b64 = toB64(sacnBuf);
      udp.send({ ip: mcast, port: 5568, data: b64, broadcastAll: false });
      if(targetIp && targetIp !== '255.255.255.255' && targetIp !== mcast){
        udp.send({ ip: targetIp, port: 5568, data: b64, broadcastAll: false });
      }
    } else {
      artBuf[14] = u & 0xff; artBuf[15] = (u >> 8) & 0xff;
      for(let i = 1; i <= 512; i++) artBuf[17 + i] = Math.min(255, Math.max(0, Math.round(chMap[i] || 0)));
      const b64 = toB64(artBuf);
      // Отправляем и по указанному IP, и широковещательно во все локальные Wi-Fi/Ethernet подсети
      udp.send({ ip: targetIp || '255.255.255.255', port: 6454, data: b64, broadcastAll: targetIp === '255.255.255.255' });
    }
  }

  function sendNativeArtPoll(){
    const udp = getUdp();
    if(!udp) return;
    const poll = new Uint8Array(14);
    [65,114,116,45,78,101,116,0].forEach((b,i)=>poll[i]=b);
    poll[8] = 0x00; poll[9] = 0x20; poll[11] = 14; poll[12] = 0x02;
    const cfg = getActualNetCfg();
    udp.send({ ip: cfg.ip || '255.255.255.255', port: 6454, data: toB64(poll), broadcastAll: targetIp === '255.255.255.255' });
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
    udp.send({ ip: cfg.ip || '255.255.255.255', port: 6454, data: toB64(req), broadcastAll: targetIp === '255.255.255.255' });
  }

  function sendNativeRdmPkt(univ, uidHex, cc, pid, pData){
    const udp = getUdp();
    if(!udp) return;
    const u = Number(univ) || 0;
    const cleanUid = uidHex.replace(/[^0-9a-fA-F]/g, '').padStart(12, '0');
    const pdl = pData ? pData.length : 0;
    const rdmLen = 24 + pdl;
    const pkt = new Uint8Array(25 + rdmLen);
    [65,114,116,45,78,101,116,0].forEach((b,i)=>pkt[i]=b);
    pkt[8] = 0x00; pkt[9] = 0x83; pkt[11] = 14; pkt[12] = 1;
    pkt[21] = (u >> 8) & 0xff; pkt[23] = u & 0xff;
    const o = 24;
    pkt[o] = 0xCC; pkt[o+1] = 0x01; pkt[o+2] = rdmLen;
    for(let i=0; i<6; i++) pkt[o+3+i] = parseInt(cleanUid.substr(i*2, 2), 16);
    [0x47,0x44,0,0,0,1].forEach((b,i)=>pkt[o+9+i]=b);
    pkt[o+15] = (rdmTn++) & 0xff; pkt[o+16] = 1;
    pkt[o+20] = cc; pkt[o+21] = (pid >> 8) & 0xff; pkt[o+22] = pid & 0xff; pkt[o+23] = pdl;
    if(pdl > 0) pkt.set(pData, o + 24);
    let sum = 0;
    for(let i = 0; i < 24 + pdl; i++) sum = (sum + pkt[o + i]) & 0xffff;
    pkt[o + 24 + pdl] = (sum >> 8) & 0xff;
    pkt[o + 25 + pdl] = sum & 0xff;
    const cfg = getActualNetCfg();
    udp.send({ ip: cfg.ip || '255.255.255.255', port: 6454, data: toB64(pkt), broadcastAll: targetIp === '255.255.255.255' });
  }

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
        } else if(op === 0x8100 && msg.length >= 28){
          const univ = msg[23], cnt = msg[27];
          for(let i=0; i<cnt; i++){
            const off = 28 + i*6;
            if(off + 6 > msg.length) break;
            let uid = '';
            for(let j=0; j<6; j++) uid += msg[off+j].toString(16).padStart(2,'0').toUpperCase();
            if(!rdmDevMap.has(uid)) rdmDevMap.set(uid, { uid, univ, addr: 1, ch: 0, label: 'RDM ' + uid.slice(-4), idOn: false });
            setTimeout(() => sendNativeRdmPkt(univ, uid, 0x20, 0x00F0), 40*(i+1));
            setTimeout(() => sendNativeRdmPkt(univ, uid, 0x20, 0x0082), 90*(i+1));
          }
          emitToUi({ type: 'RDM_LIST', devices: [...rdmDevMap.values()] });
        } else if(op === 0x8300 && msg.length >= 48 && msg[24] === 0xCC){
          const o = 24;
          let uid = '';
          for(let j=0; j<6; j++) uid += msg[o+9+j].toString(16).padStart(2,'0').toUpperCase();
          const pid = (msg[o+21] << 8) | msg[o+22], pdl = msg[o+23];
          const dev = rdmDevMap.get(uid) || { uid, univ: msg[23], addr: 1, ch: 0, label: 'RDM ' + uid.slice(-4), idOn: false };
          if(pid === 0x00F0 && pdl >= 2) dev.addr = (msg[o+24] << 8) | msg[o+25];
          if(pid === 0x0082 && pdl > 0){
            let txt = '';
            for(let k=0; k<pdl && msg[o+24+k]; k++) txt += String.fromCharCode(msg[o+24+k]);
            if(txt.trim()) dev.label = txt.trim();
          }
          rdmDevMap.set(uid, dev);
          emitToUi({ type: 'RDM_LIST', devices: [...rdmDevMap.values()] });
        }
      } catch(e){}
    });
  }, 200);

  const NativeBridgeWS = function(){
    this.readyState = 1;
    this.onopen = null;
    this.onclose = null;
    this.onmessage = null;
    this.addEventListener = (ev, fn) => { if(ev === 'message') listeners.add(fn); };
    this.removeEventListener = (ev, fn) => { if(ev === 'message') listeners.delete(fn); };
    this.send = (raw) => {
      try {
        const d = JSON.parse(raw);
        if(d.type === 'SET') sendNativeDMX(d.u, d.ch);
        else if(d.type === 'NET' && d.cfg){
          localStorage.setItem('gd_net_cfg', JSON.stringify(d.cfg));
        }
        else if(d.type === 'ART_POLL'){ artNodesMap.clear(); sendNativeArtPoll(); }
        else if(d.type === 'RDM_SCAN'){ rdmDevMap.clear(); sendNativeRdmScan(d.univ); }
        else if(d.type === 'RDM_SET_ADDR' && d.uid){
          const a = Math.max(1, Math.min(512, +d.addr || 1));
          sendNativeRdmPkt(d.univ, d.uid, 0x30, 0x00F0, new Uint8Array([(a>>8)&0xff, a&0xff]));
        } else if(d.type === 'RDM_IDENTIFY' && d.uid){
          const dev = rdmDevMap.get(d.uid);
          const nxt = d.on !== undefined ? !!d.on : !(dev && dev.idOn);
          if(dev) dev.idOn = nxt;
          emitToUi({ type: 'RDM_LIST', devices: [...rdmDevMap.values()] });
          sendNativeRdmPkt(d.univ, d.uid, 0x30, 0x1000, new Uint8Array([nxt ? 1 : 0]));
        }
      } catch(e){}
    };
    setTimeout(() => {
      const stEl = document.getElementById('st');
      if(stEl){ stEl.textContent = '● Android Art-Net Ready'; stEl.style.color = '#34c759'; }
      if(typeof this.onopen === 'function') this.onopen();
    }, 50);
  };
  NativeBridgeWS.OPEN = 1;
  window.WebSocket = NativeBridgeWS;
})();

