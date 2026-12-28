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
  const toB64 = arr => { let s=''; for(let i=0;i<arr.length;i++) s+=String.fromCharCode(arr[i]); return btoa(s); };

  function sendNativeDMX(univ, chMap){
    if(!window.Capacitor || !window.Capacitor.Plugins || !window.Capacitor.Plugins.DmxUdp) return;
    const cfg = window.netCfg || { proto:'artnet', ip:'192.168.4.1', univ:0 };
    const u = Number(univ !== undefined ? univ : cfg.univ) || 0;
    const targetIp = cfg.ip || '192.168.4.1';

    if(cfg.proto === 'sacn'){
      const sU = u + 1;
      sacnBuf[111] = (seq++) & 0xff;
      sacnBuf[113] = (sU >> 8) & 0xff; sacnBuf[114] = sU & 0xff;
      for(let i=1; i<=512; i++) sacnBuf[125+i] = Math.min(255, Math.max(0, Math.round(chMap[i]||0)));
      const mcast = `239.255.${(sU>>8)&0xff}.${sU&0xff}`;
      const b64 = toB64(sacnBuf);
      window.Capacitor.Plugins.DmxUdp.send({ ip: targetIp, port: 5568, data: b64 });
      if(targetIp !== mcast) window.Capacitor.Plugins.DmxUdp.send({ ip: mcast, port: 5568, data: b64 });
    } else {
      artBuf[14] = u & 0xff; artBuf[15] = (u >> 8) & 0xff;
      for(let i=1; i<=512; i++) artBuf[17+i] = Math.min(255, Math.max(0, Math.round(chMap[i]||0)));
      window.Capacitor.Plugins.DmxUdp.send({ ip: targetIp, port: 6454, data: toB64(artBuf) });
    }
  }

  // Подменяем WebSocket в автономном APK на прямой выход в Android UDP
  window.conn = function(){
    const stEl = document.getElementById('st');
    if(stEl){ stEl.textContent = '● Android UDP Ready'; stEl.style.color = '#34c759'; }
    window.ws = {
      readyState: 1,
      send: (raw) => {
        try {
          const d = JSON.parse(raw);
          if(d.type === 'SET') sendNativeDMX(d.u, d.ch);
        } catch(e){}
      }
    };
  };
})();
