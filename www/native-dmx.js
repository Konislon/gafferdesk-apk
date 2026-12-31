
(function(){
  const art=new Uint8Array(530);[65,114,116,45,78,101,116,0].forEach((b,i)=>art[i]=b);
  art[8]=0;art[9]=80;art[11]=14;art[16]=2;
  let seq=0,listeners=new Set(),nodes=new Map();
  window.udpDiagStatus="Ожидание...";window.lastPollInfo="Poll не запускался";
  const toB64=a=>btoa(String.fromCharCode(...a)),fromB64=s=>Uint8Array.from(atob(s),c=>c.charCodeAt(0));
  const cfg=()=>Object.assign({proto:"artnet",ip:"192.168.4.1",univ:0},JSON.parse(localStorage.getItem("gd_net_cfg")||"{}"),window.netCfg||{});
  const tx=(ip,p,b64,bc)=>window.AndroidNativeUdp?.sendPacket?(window.AndroidNativeUdp.sendPacket(ip,p,b64,!!bc),window.udpDiagStatus="OK->"+ip+":"+p,1):0;
  function sendDMX(u,ch){
    if(!ch)return;const c=cfg(),un=Number(u??c.univ)||0,ip=(c.ip||"192.168.4.1").trim();
    art[12]=(seq++)&255;art[14]=un&255;art[15]=(un>>8)&255;
    for(let i=1;i<=512;i++)art[17+i]=Math.min(255,Math.max(0,Math.round(+ch[i]||0)));
    const b64=toB64(art);tx(ip,6454,b64,ip.endsWith(".255"));
    if(ip==="255.255.255.255")tx("192.168.4.255",6454,b64,1);
  }
  window.sendNativeArtPoll=()=>{
    nodes.clear();const p=new Uint8Array(14);[65,114,116,45,78,101,116,0].forEach((b,i)=>p[i]=b);p[9]=32;p[11]=14;p[12]=2;
    const b64=toB64(p),c=cfg(),ips=[...new Set([(c.ip||"192.168.4.1").trim(),"192.168.4.1","192.168.4.255","192.168.1.255","192.168.0.255","2.255.255.255","255.255.255.255"])];
    ips.forEach(i=>tx(i,6454,b64,i.endsWith(".255")));window.lastPollInfo="Poll отправлен ("+ips.length+" адр.)";
  };
  window.onAndroidUdpPacket=(src,b64)=>{
    try{const m=fromB64(b64),op=m[8]|(m[9]<<8);window.lastPollInfo="RX от "+src+" op=0x"+op.toString(16);
    if(op===0x2100&&m.length>=200){const ip=m.slice(10,14).join(".")!=="0.0.0.0"?m.slice(10,14).join("."):src;
    const nm=String.fromCharCode(...m.slice(26,44)).replace(/\0/g,"").trim()||("Node "+ip);
    nodes.set(ip,{ip,name:nm,univ:((m[18]&127)<<8)|((m[19]&15)<<4)|(m[190]&15)});
    const raw=JSON.stringify({type:"ART_NODES",nodes:[...nodes.values()]});listeners.forEach(f=>f({data:raw}));}}catch(e){}
  };
  document.addEventListener("click",e=>{const b=e.target.closest("button");if(b&&(b.id==="btnTopArtPoll"||/найти ноды/i.test(b.textContent))){window.sendNativeArtPoll();setTimeout(window.sendNativeArtPoll,250);}},true);
  setInterval(()=>{const s=document.getElementById("status");if(s&&s.textContent.includes("Offline")){s.textContent="• Art-Net Ready";s.style.color="#34c759";}},600);
  window.WebSocket=function(){this.readyState=1;this.addEventListener=(e,f)=>e==="message"&&listeners.add(f);this.removeEventListener=(e,f)=>e==="message"&&listeners.delete(f);
  this.send=r=>{try{const d=JSON.parse(r);if(d.type==="SET")sendDMX(d.u,d.ch);else if(d.type==="NET"&&d.cfg){window.netCfg=d.cfg;localStorage.setItem("gd_net_cfg",JSON.stringify(d.cfg));}else if(d.type==="ART_POLL")window.sendNativeArtPoll();}catch(e){}};
  setTimeout(()=>this.onopen?.(),50);};window.WebSocket.OPEN=1;
})();
