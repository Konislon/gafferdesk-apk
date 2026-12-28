(function(){
  const t = setInterval(() => {
    const oldBox = document.getElementById('bpmSyncBox');
    const fxBox = document.getElementById('fxBox');
    if(!fxBox) return;
    clearInterval(t);

    if(oldBox) oldBox.remove();

    const box = document.createElement('div');
    box.id = 'bpmSyncBox';
    box.style.cssText = 'background:#141418;padding:7px 8px;border-radius:10px;border:1px solid #32323a;display:flex;flex-direction:column;gap:5px';
    box.innerHTML = `
      <div style="display:flex;align-items:center;gap:4px">
        <button class="b" id="btnAudioMic" style="padding:5px 8px;font-size:11px;font-weight:800">🎤 AUDIO</button>
        <select class="inp" id="selAudioDev" style="padding:4px;font-size:11px;flex:1;max-width:130px" title="Выбор аудиовхода">
          <option value="">🎙 Вход: Авто</option>
        </select>
        <select class="inp" id="selSoundMode" style="padding:4px;font-size:11px;flex:1">
          <option value="off">Звук: Выкл</option>
          <option value="voice">🗣️ Вокал / Голос</option>
          <option value="dim">🥁 Бас / Бит (Dim)</option>
          <option value="rgb">🌈 Бит (RGB)</option>
          <option value="cct">⚡ Бит (CCT)</option>
          <option value="cue">⏭ Бит (Cue Go+)</option>
        </select>
      </div>
      <div id="voiceTuneRow" style="display:flex;align-items:center;gap:5px;font-size:10px;color:#aeaeb2">
        <button class="b" id="btnTapBpm" style="padding:3px 6px;font-size:10px;font-weight:800;color:#ff9500">TAP</button>
        <input id="inpBpmVal" type="number" min="40" max="240" value="120" style="width:40px;background:#0b0b0e;color:#fff;border:1px solid #3a3a45;border-radius:5px;padding:2px;font-size:10px;font-weight:800;text-align:center">
        <span>Чувств:</span>
        <input type="range" id="voiceGainInp" min="1" max="12" step="0.5" value="4.5" style="flex:1;height:16px;padding:0">
        <span>Мин:</span>
        <input type="range" id="voiceBaseInp" min="0" max="50" step="5" value="0" style="width:46px;height:16px;padding:0">
        <span id="voiceBaseVal" style="min-width:24px;color:#ff9500;font-weight:800">0%</span>
      </div>
      <div style="height:5px;background:#0b0b0e;border-radius:3px;overflow:hidden;border:1px solid #26262e">
        <div id="audioVuFill" style="height:100%;width:0%;background:linear-gradient(90deg,#34c759,#ff9500,#ff3b30);transition:width 0.04s"></div>
      </div>
    `;

    fxBox.parentElement.insertAdjacentElement('afterend', box);

    const micBtn = document.getElementById('btnAudioMic');
    const devSel = document.getElementById('selAudioDev');
    const modeSel = document.getElementById('selSoundMode');
    const tapBtn = document.getElementById('btnTapBpm');
    const bpmInp = document.getElementById('inpBpmVal');
    const gainInp = document.getElementById('voiceGainInp');
    const baseInp = document.getElementById('voiceBaseInp');
    const baseVal = document.getElementById('voiceBaseVal');
    const vuFill = document.getElementById('audioVuFill');

    baseInp.oninput = () => { baseVal.textContent = baseInp.value + '%'; };

    // Сканирование доступных микрофонов и звуковых карт
    async function refreshAudioDevices(){
      if(!navigator.mediaDevices || !navigator.mediaDevices.enumerateDevices) return;
      try {
        const devs = await navigator.mediaDevices.enumerateDevices();
        const inputs = devs.filter(d => d.kind === 'audioinput');
        const cur = devSel.value;
        devSel.innerHTML = '<option value="">🎙 Вход: Авто</option>';
        inputs.forEach((d, idx) => {
          const opt = document.createElement('option');
          opt.value = d.deviceId;
          opt.textContent = d.label || `Аудиовход ${idx + 1}`;
          devSel.appendChild(opt);
        });
        if(cur) devSel.value = cur;
      } catch(e){}
    }
    refreshAudioDevices();

    let bpm = 120, micOn = false, audioCtx = null, bassAnalyser = null, vocalAnalyser = null;
    let bassArr = null, vocalTimeArr = null, streamRef = null;
    let lastBeatTime = 0, cctFlip = false, tapTimes = [], smoothVocal = 0;

    bpmInp.onchange = () => { bpm = Math.max(40, Math.min(240, +bpmInp.value || 120)); bpmInp.value = bpm; };
    tapBtn.onclick = () => {
      const now = Date.now();
      if(tapTimes.length && now - tapTimes[tapTimes.length - 1] > 2000) tapTimes = [];
      tapTimes.push(now);
      if(tapTimes.length > 4) tapTimes.shift();
      if(tapTimes.length >= 2){
        bpm = Math.max(40, Math.min(240, Math.round(60000 / ((tapTimes[tapTimes.length - 1] - tapTimes[0]) / (tapTimes.length - 1)))));
        bpmInp.value = bpm;
      }
      fireBeat();
    };

    async function startAudioCapture(){
      if(streamRef) streamRef.getTracks().forEach(tr => tr.stop());
      const constraints = {
        audio: devSel.value
          ? { deviceId: { exact: devSel.value }, echoCancellation: false, noiseSuppression: false, autoGainControl: false }
          : { echoCancellation: false, noiseSuppression: false, autoGainControl: false }
      };
      streamRef = await navigator.mediaDevices.getUserMedia(constraints);
      await refreshAudioDevices();

      audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const src = audioCtx.createMediaStreamSource(streamRef);

      // 1. Канал анализа баса (для режимов Бит)
      bassAnalyser = audioCtx.createAnalyser();
      bassAnalyser.fftSize = 256;
      src.connect(bassAnalyser);
      bassArr = new Uint8Array(bassAnalyser.frequencyBinCount);

      // 2. Полосовой фильтр вокала/голоса (вырезает басы < 300 Гц и ВЧ > 3400 Гц из песни!)
      const hpFilter = audioCtx.createBiquadFilter();
      hpFilter.type = 'highpass';
      hpFilter.frequency.value = 320; // Отрезаем бочку и бас-гитару

      const lpFilter = audioCtx.createBiquadFilter();
      lpFilter.type = 'lowpass';
      lpFilter.frequency.value = 3400; // Отрезаем тарелки и шипение

      vocalAnalyser = audioCtx.createAnalyser();
      vocalAnalyser.fftSize = 512;

      src.connect(hpFilter);
      hpFilter.connect(lpFilter);
      lpFilter.connect(vocalAnalyser);
      vocalTimeArr = new Uint8Array(vocalAnalyser.fftSize);

      micOn = true;
      micBtn.classList.add('act');
      if(modeSel.value === 'off') modeSel.value = 'voice';
    }

    micBtn.onclick = async () => {
      if(micOn){
        micOn = false;
        micBtn.classList.remove('act');
        if(streamRef) streamRef.getTracks().forEach(tr => tr.stop());
        vuFill.style.width = '0%';
        return;
      }
      try { await startAudioCapture(); }
      catch(e){ alert('Не удалось открыть выбранный аудиовход'); }
    };

    // Переподключение на лету при смене звуковой карты в списке
    devSel.onchange = async () => {
      if(micOn){
        try { await startAudioCapture(); } catch(e){}
      }
    };

    function fireBeat(){
      const mode = modeSel.value;
      const sel = fx.filter(f => f.s);
      if(mode === 'dim' && sel.length){
        sel.forEach(f => { f.d = 100; f.cd = 100; });
        ui(); rnd(); rndLayout();
        setTimeout(() => { if(modeSel.value === 'dim'){ sel.forEach(f => f.d = 15); ui(); rnd(); rndLayout(); } }, 120);
      } else if(mode === 'rgb' && sel.length){
        const hue = Math.floor(Math.random() * 360);
        sel.forEach(f => { f.mode = 'hsi'; f.h = hue; f.sat = 100; f.d = 100; f.cd = 100; });
        ui(); rnd(); rndLayout();
      } else if(mode === 'cct' && sel.length){
        cctFlip = !cctFlip;
        sel.forEach(f => { f.mode = 'cct'; f.c = cctFlip ? 3200 : 5600; f.d = 100; f.cd = 100; });
        ui(); rnd(); rndLayout();
      } else if(mode === 'cue' && cues.length){
        runCue((curCue + 1) % cues.length);
      }
    }

    setInterval(() => {
      const mode = modeSel.value;
      const now = Date.now();
      if(mode === 'off'){ vuFill.style.width = '0%'; return; }

      // Режим 1: Вокал / Голос (полосовой фильтр 320-3400 Гц без басов!)
      if(mode === 'voice' && micOn && vocalAnalyser && vocalTimeArr){
        vocalAnalyser.getByteTimeDomainData(vocalTimeArr);
        let sumSq = 0;
        for(let i = 0; i < vocalTimeArr.length; i++){
          const norm = (vocalTimeArr[i] - 128) / 128;
          sumSq += norm * norm;
        }
        const rms = Math.sqrt(sumSq / vocalTimeArr.length);
        const gain = +gainInp.value || 4.5;
        const basePct = +baseInp.value || 0;

        const gated = rms < 0.01 ? 0 : Math.min(1, (rms - 0.01) * gain * 2.8);
        const target = Math.round(basePct + gated * (100 - basePct));
        const alpha = target > smoothVocal ? 0.5 : 0.25;
        smoothVocal += (target - smoothVocal) * alpha;
        const outDim = Math.round(smoothVocal);

        vuFill.style.width = outDim + '%';
        const sel = fx.filter(f => f.s);
        if(sel.length){
          sel.forEach(f => { f.d = outDim; f.cd = outDim; });
          ui(); rnd(); rndLayout();
        }
        return;
      }

      // Режим 2: Ударные / Бас по микрофону
      if(micOn && bassAnalyser && bassArr){
        bassAnalyser.getByteFrequencyData(bassArr);
        let bass = 0;
        for(let i = 0; i < 8; i++) bass += bassArr[i];
        const pct = Math.min(100, Math.round(((bass / 8) / 230) * 100));
        vuFill.style.width = pct + '%';
        if(pct > 62 && now - lastBeatTime > 230){
          lastBeatTime = now;
          fireBeat();
        }
      } else {
        // Режим 3: Внутренний BPM-генератор
        const intervalMs = 60000 / bpm;
        const phase = (now - lastBeatTime) / intervalMs;
        vuFill.style.width = Math.max(0, Math.round((1 - Math.min(1, phase)) * 100)) + '%';
        if(now - lastBeatTime >= intervalMs){
          lastBeatTime = now;
          fireBeat();
        }
      }
    }, 30);
  }, 400);
})();
