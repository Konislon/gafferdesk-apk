const astModes = [];
const astSpec = {
  1:{n:'Mode 1: DIM+CCT+Tint (3ch)',c:3,t:'cct3'}, 2:{n:'Mode 2: Dimmer (1ch)',c:1,t:'dim1'},
  4:{n:'Mode 4: DIM+RGB (4ch)',c:4,t:'rgb4'}, 6:{n:'Mode 6: DIM+RGBW (5ch)',c:5,t:'rgbw5'},
  89:{n:'Mode 89: CCT+RGB+Strobe (8ch)',c:8,t:'m89'}, 90:{n:'Mode 90: HSI+Strobe (5ch)',c:5,t:'m90'},
  91:{n:'Mode 91: CCT+HSI+Strobe (7ch)',c:7,t:'m91'}, 92:{n:'Mode 92: 16-bit CCT+RGBW (16ch)',c:16,t:'m92'},
  95:{n:'Mode 95: Internal FX+Color (14ch)',c:14,t:'m89'}
};
for(let i=1; i<=256; i++){
  const s = astSpec[i];
  if(s) astModes.push({id:'ast_m_'+i, name:'Astera '+s.n, ch:s.c, minK:1750, maxK:9910, tag:'AST M'+i, col:'#ff2d55', info:'Astera Mode '+i+' ('+s.c+' DMX ch)', meta:s});
  else {
    const px = i<=42?1:(i<=84?2:(i<=126?4:(i<=168?8:(i<=210?16:32))));
    const isW = i%2===0, ch = Math.min(512, px*(isW?4:3));
    astModes.push({id:'ast_m_'+i, name:'Mode '+i+': '+px+'px '+(isW?'RGBW':'RGB')+' ('+ch+'ch)', ch, minK:1750, maxK:9910, tag:'AST M'+i, col:'#ff2d55', info:'Astera Mode '+i+': '+px+' пикс. ('+ch+' ch)', meta:{t:'px', px, isW}});
  }
}
window.LIB = {
  astera: astModes,
  arri: [
    {id:'arri_1', name:'SkyPanel S30/S60/S120 — Mode 1: CCT+RGBW (12ch)', ch:12, minK:2800, maxK:10000, tag:'ARRI', col:'#007aff', info:'12ch: 1-Dim, 2-CCT, 3-G/M, 4-XFade, 5-8-RGBW.'},
    {id:'arri_2', name:'SkyPanel — Mode 2: CCT 8-bit (4ch)', ch:4, minK:2800, maxK:10000, tag:'ARRI', col:'#007aff', info:'4ch: 1-Dim, 2-CCT, 3-G/M, 4-Fan.'},
    {id:'arri_6', name:'SkyPanel — Mode 6: CCT+RGBW 16-bit (19ch)', ch:19, minK:2800, maxK:10000, tag:'ARRI 16b', col:'#007aff', info:'19ch: 16-bit Dim, CCT, G/M, XFade, RGBW.'},
    {id:'arri_spx', name:'SkyPanel X / Orbiter — CCT+Color (12ch)', ch:12, minK:1500, maxK:20000, tag:'ARRI X', col:'#007aff', info:'12ch: 1-Dim, 2-CCT (1500-20000K), 3-G/M, 4-XFade, 5-8-Color.'},
    {id:'arri_hmi', name:'M-Series (M18 / M40 / M90) — HMI (1ch)', ch:1, minK:5600, maxK:6000, tag:'HMI', col:'#007aff', info:'1ch: Диммер балласта HMI.'}
  ],
  aputure: [
    {id:'ap_s3', name:'STORM 1200x / 2600x / 5200x — CCT & ±G 8-bit (3ch)', ch:3, minK:2500, maxK:10000, tag:'STORM', col:'#ff6b00', info:'3ch: 1-Int, 2-CCT (2500-10000K), 3-±Green (BLAIR).'},
    {id:'ap_s6', name:'STORM 1200x / 2600x / 5200x — CCT & ±G 16-bit (6ch)', ch:6, minK:2500, maxK:10000, tag:'STORM 16b', col:'#ff6b00', info:'6ch: 16-bit Int, CCT, ±Green.'},
    {id:'ap_s26', name:'STORM 2600x (2×1200x) — Dual Head (6ch)', ch:6, minK:2500, maxK:10000, tag:'STORM 2600', col:'#ff5500', info:'6ch: 2 головы по 3 канала.'},
    {id:'ap_s52', name:'STORM 5200x (4×1200x) — Quad Head (12ch)', ch:12, minK:2500, maxK:10000, tag:'STORM 5200', col:'#ff3b30', info:'12ch: 4 головы по 3 канала.'},
    {id:'ap_cghsi', name:'STORM 80c / 1000c / CS15 — HSI Mode (6ch)', ch:6, minK:1800, maxK:20000, tag:'BLAIR-CG', col:'#ff9500', info:'6ch: 1-Int, 2-Hue, 3-Sat, 4-CCT, 5-±G, 6-Strobe.'},
    {id:'ap_600c', name:'LS 600c Pro II / Nova P300c / P600c — CCT+RGB (8ch)', ch:8, minK:2300, maxK:10000, tag:'APUTURE', col:'#ff9500', info:'8ch: 1-Int, 2-CCT, 3-G/M, 4-XFade, 5-7-RGB.'},
    {id:'ap_300x', name:'LS 300x / 600x Pro — Bi-Color CCT (2ch)', ch:2, minK:2700, maxK:6500, tag:'LS X', col:'#ff9500', info:'2ch: 1-Intensity, 2-CCT.'},
    {id:'ap_1200d', name:'LS 1200d / 600d / 300d II — Daylight (1ch)', ch:1, minK:5600, maxK:5600, tag:'LS D', col:'#ff9500', info:'1ch: 1-Intensity (5600K).'},
    {id:'ap_px8', name:'Infinibar PB3/PB6/PB12 / MC Pro — 8px RGB (24ch)', ch:24, minK:2000, maxK:10000, tag:'INFINIBAR', col:'#ff9500', info:'24ch: 8 пикселей × RGB.'}
  ],
  nanlite: [
    {id:'nan_pavo', name:'Pavotube II 6C/15X/30X/60X — CCT+RGB (8ch)', ch:8, minK:2700, maxK:12000, tag:'NANLITE', col:'#34c759', info:'8ch: 1-Dim, 2-CCT, 3-G/M, 4-XFade, 5-7-RGB.'},
    {id:'nan_px8', name:'Pavotube II 30X / 60X — 8 Pixels RGB (24ch)', ch:24, minK:2700, maxK:12000, tag:'PAVO PX', col:'#34c759', info:'24ch: 8 пикселей × RGB.'},
    {id:'nan_forza', name:'Forza 60C / 150B / 300B / 500B / 720B (3ch)', ch:3, minK:2700, maxK:6500, tag:'FORZA', col:'#34c759', info:'3ch: 1-Dim, 2-CCT, 3-±Green.'},
    {id:'nan_evoke', name:'Nanlux Evoke 900C / 1200B / 2400B (8ch)', ch:8, minK:1800, maxK:20000, tag:'NANLUX', col:'#34c759', info:'8ch: 1-Dim, 2-CCT, 3-G/M, 4-XFade, 5-7-RGB.'}
  ],
  litebridge: [
    {id:'lb_mat', name:'LiteGear LiteMat Spectrum — CCT+RGB (8ch)', ch:8, minK:2000, maxK:11000, tag:'LITEMAT', col:'#af52de', info:'8ch: 1-Dim, 2-CCT, 3-Tint, 4-XFade, 5-7-RGB.'},
    {id:'lb_gem', name:'Litepanels Gemini 1x1 / 2x1 — CCT+RGBW (8ch)', ch:8, minK:2700, maxK:10000, tag:'GEMINI', col:'#af52de', info:'8ch: 1-Dim, 2-CCT, 3-G/M, 4-XFade, 5-7-RGB.'},
    {id:'bl_2', name:'2-Глазый Блайндер / 2-Lite Molefay (2ch)', ch:2, minK:2700, maxK:3200, tag:'2-ГЛАЗЫЙ', col:'#ff9f0a', info:'2ch: Поканальный диммер 2 ламп.'},
    {id:'bl_4', name:'4-Глазый Блайндер / 4-Lite Molefay (4ch)', ch:4, minK:2700, maxK:3200, tag:'4-ГЛАЗЫЙ', col:'#ff9f0a', info:'4ch: Поканальный диммер 4 ламп.'},
    {id:'bl_6', name:'6-Глазый Динолайт / 6-Lite Molefay (6ch)', ch:6, minK:2700, maxK:3200, tag:'6-ГЛАЗЫЙ', col:'#ff9f0a', info:'6ch: Поканальный диммер 6 ламп.'}
  ]
};
