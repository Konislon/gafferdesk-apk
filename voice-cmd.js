(function(){
  const t = setInterval(() => {
    const bar = document.querySelector('.topbar');
    if(!bar || document.getElementById('voiceCmdBox')) return;
    clearInterval(t);

    const box = document.createElement('div');
    box.id = 'voiceCmdBox';
    box.style.cssText = 'display:flex;align-items:center;gap:5px;background:#141418;padding:4px 8px;border-radius:10px;border:1px solid #32323a;flex:1;max-width:340px';
    box.innerHTML = `
      <button class="b" id="btnVoiceRec" style="padding:4px 8px;font-size:12px;font-weight:800;border-color:#ff9500" title="Голосовая команда (или клавиша V)">🎙️</button>
      <input id="inpVoiceCmd" placeholder="Команда: «Контровой 50% синий»..." style="background:#0b0b0e;color:#f2f2f7;border:1px solid #2c2c34;border-radius:6px;padding:4px 8px;font-size:11px;flex:1;outline:none">
      <button class="b" id="btnVoiceRun" style="padding:4px 8px;font-size:11px;font-weight:800;color:#34c759">➔</button>
    `;

    // Вставляем командную строку в верхнюю панель перед часами
    const clock = document.querySelector('.iphone-clock');
    bar.insertBefore(box, clock || bar.lastElementChild);

    const recBtn = document.getElementById('btnVoiceRec');
    const cmdInp = document.getElementById('inpVoiceCmd');
    const runBtn = document.getElementById('btnVoiceRun');

    const COLOR_WORDS = [
      { re: /(красн|red)/i, fn: () => hsi(0, 100) },
      { re: /(оранж|orange|янтар)/i, fn: () => hsi(28, 100) },
      { re: /(желт|жёлт|yellow)/i, fn: () => hsi(55, 100) },
      { re: /(зелен|зелён|green)/i, fn: () => hsi(120, 100) },
      { re: /(бирюз|голуб|cyan)/i, fn: () => hsi(185, 100) },
      { re: /(син|blue)/i, fn: () => hsi(240, 100) },
      { re: /(фиолет|пурпур|magenta|purple)/i, fn: () => hsi(290, 100) },
      { re: /(тепл|тёпл|3200|tungsten)/i, fn: () => gel(3200, 0) },
      { re: /(холод|5600|дневн|daylight|бел)/i, fn: () => gel(5600, 0) }
    ];

    window.parseLightCommand = function(rawText){
      const txt = (rawText || '').toLowerCase().trim();
      if(!txt) return;

      // 1. Глобальные команды пульта
      if(/(блэкаут|блекаут|blackout)/i.test(txt)){
        const b = document.getElementById('bo'); if(b) b.click(); return;
      }
      if(/(выключи всё|выключи все|стоп|off all|сброс)/i.test(txt)){
        if(window.offEverythingMA) window.offEverythingMA(); return;
      }
      if(/(следующий шаг|дальше|go|гоу)/i.test(txt)){
        const b = document.getElementById('btnGoCue'); if(b) b.click(); return;
      }
      if(/(хайлайт|highlight)/i.test(txt)){
        const b = document.querySelector('#maWing button[data-m="HL"]'); if(b) b.click(); return;
      }

      // 2. Поиск целевых приборов (по "все", имени группы, имени прибора или номеру)
      let matched = false;
      if(/\b(все|всех|всем|all)\b/i.test(txt)){
        fx.forEach(f => f.s = 1);
        matched = true;
      }

      // Проверка совпадения по имени группы
      if(!matched && Array.isArray(groups)){
        const gFound = groups.find(g => g.name && txt.includes(g.name.toLowerCase()));
        if(gFound){
          fx.forEach(f => f.s = gFound.ids.includes(f.id) ? 1 : 0);
          matched = true;
        }
      }

      // Проверка номера группы ("группа 2")
      const grpNumMatch = txt.match(/групп[а-я]*\s*(\d+)/i);
      if(!matched && grpNumMatch){
        const gIdx = parseInt(grpNumMatch[1], 10) - 1;
        if(groups[gIdx]){
          fx.forEach(f => f.s = groups[gIdx].ids.includes(f.id) ? 1 : 0);
          matched = true;
        }
      }

      // Проверка совпадения по имени прибора (например "контровой", "трубка 1", "ключевой")
      if(!matched){
        const byName = fx.filter(f => f.n && txt.includes(f.n.toLowerCase()));
        if(byName.length){
          const ids = new Set(byName.map(x => x.id));
          fx.forEach(f => f.s = ids.has(f.id) ? 1 : 0);
          matched = true;
        }
      }

      // Проверка номера прибора ("прибор 3", "канал 5", "номер 2")
      const fixNumMatch = txt.match(/(?:прибор|канал|номер|fixture|ch)\s*(\d+)/i);
      if(!matched && fixNumMatch){
        const fIdx = parseInt(fixNumMatch[1], 10) - 1;
        if(fx[fIdx]){
          fx.forEach(f => f.s = 0);
          fx[fIdx].s = 1;
          matched = true;
        }
      }

      // 3. Определение яркости (Dimmer)
      let targetDim = null;
      if(/(фулл|full|полн|максимум|включи|зажги)/i.test(txt)) targetDim = 100;
      else if(/(погаси|выключи|ноль|zero|off)/i.test(txt)) targetDim = 0;
      else if(/(половин|50)/i.test(txt)) targetDim = 50;
      else {
        // Ищем число процентов после предлога "на" или со знаком "%" (игнорируя 3200K / 5600K)
        const dimMatch = txt.match(/(?:на|at|диммер|яркость)\s*(\d{1,3})|(\d{1,3})\s*%/i);
        if(dimMatch){
          const num = parseInt(dimMatch[1] || dimMatch[2], 10);
          if(!isNaN(num) && num <= 100) targetDim = num;
        }
      }

      if(targetDim !== null){
        fx.forEach(f => { if(f.s) f.d = targetDim; });
      }

      // 4. Определение цвета / CCT
      const colAction = COLOR_WORDS.find(c => c.re.test(txt));
      if(colAction){
        colAction.fn();
        // Если яркость не была указана, но выбран цвет на выключенном приборе — поднимаем на 100%
        if(targetDim === null){
          fx.forEach(f => { if(f.s && f.d === 0) f.d = 100; });
        }
      }

      save(); ui(); rnd(); rndLayout();
    };

    runBtn.onclick = () => {
      window.parseLightCommand(cmdInp.value);
    };
    cmdInp.onkeydown = e => {
      e.stopPropagation();
      if(e.key === 'Enter') window.parseLightCommand(cmdInp.value);
    };

    // 5. Распознавание речи (Web Speech API)
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    let rec = null, listening = false;

    if(SpeechRec){
      rec = new SpeechRec();
      rec.lang = 'ru-RU';
      rec.interimResults = true;
      rec.maxAlternatives = 1;

      rec.onstart = () => {
        listening = true;
        recBtn.style.backgroundColor = '#ff3b30';
        recBtn.style.color = '#fff';
        cmdInp.placeholder = 'Слушаю команду...';
      };

      rec.onresult = e => {
        const transcript = [...e.results].map(r => r[0].transcript).join('');
        cmdInp.value = transcript;
        if(e.results[e.results.length - 1].isFinal){
          window.parseLightCommand(transcript);
        }
      };

      rec.onend = () => {
        listening = false;
        recBtn.style.backgroundColor = '';
        recBtn.style.color = '';
        cmdInp.placeholder = 'Команда: «Контровой 50% синий»...';
      };

      recBtn.onclick = () => {
        if(listening) rec.stop();
        else try { rec.start(); } catch(err){}
      };

      // Горячая клавиша V для быстрого голосового ввода (как рация Push-to-Talk)
      window.addEventListener('keydown', e => {
        if(['INPUT','SELECT'].includes(document.activeElement.tagName)) return;
        if(e.code === 'KeyV' && !e.repeat){
          e.preventDefault();
          if(!listening) try { rec.start(); } catch(err){}
        }
      });
    } else {
      recBtn.title = 'Голосовой движок не поддерживается, используйте текстовый ввод';
      recBtn.style.opacity = '0.5';
    }
  }, 400);
})();
(function(){
  const t = setInterval(() => {
    const inp = document.getElementById('inpVoiceCmd');
    const recBtn = document.getElementById('btnVoiceRec');
    if(!inp || !recBtn) return;
    clearInterval(t);

    const NUM_WORDS = {
      'один':1,'перв':1,'раз':1,
      'два':2,'втор':2,'две':2,
      'три':3,'трет':3,
      'четыр':4,'четверт':4,
      'пят':5,'шест':6,'сем':7,'восем':8,'девят':9,'десят':10
    };

    function wordsToNums(str){
      let s = str;
      for(const [w, n] of Object.entries(NUM_WORDS)){
        s = s.replace(new RegExp(w + '[а-я]*', 'gi'), String(n));
      }
      return s;
    }

    const COLOR_WORDS = [
      { re: /(красн|red)/i, fn: () => hsi(0, 100) },
      { re: /(оранж|orange|янтар)/i, fn: () => hsi(28, 100) },
      { re: /(желт|жёлт|yellow)/i, fn: () => hsi(55, 100) },
      { re: /(зелен|зелён|green)/i, fn: () => hsi(120, 100) },
      { re: /(бирюз|голуб|cyan)/i, fn: () => hsi(185, 100) },
      { re: /(син|blue)/i, fn: () => hsi(240, 100) },
      { re: /(фиолет|пурпур|magenta|purple)/i, fn: () => hsi(290, 100) },
      { re: /(тепл|тёпл|3200|tungsten)/i, fn: () => gel(3200, 0) },
      { re: /(холод|5600|дневн|daylight|бел)/i, fn: () => gel(5600, 0) }
    ];

    window.parseLightCommand = function(rawText){
      const orig = (rawText || '').toLowerCase().trim();
      if(!orig) return;
      const txt = wordsToNums(orig);

      // 1. Системные команды
      if(/(блэкаут|блекаут|blackout)/i.test(txt)){ const b=document.getElementById('bo'); if(b)b.click(); return; }
      if(/(выключи всё|выключи все|стоп|off all|сброс)/i.test(txt)){ if(window.offEverythingMA)window.offEverythingMA(); return; }
      if(/(следующий шаг|дальше|go|гоу)/i.test(txt)){ const b=document.getElementById('btnGoCue'); if(b)b.click(); return; }
      if(/(хайлайт|highlight)/i.test(txt)){ const b=document.querySelector('#maWing button[data-m="HL"]'); if(b)b.click(); return; }

      // 2. Поиск цели (Все / Группа / Имя прибора / Номер прибора)
      let matched = false;
      if(/\b(все|всех|всем|all)\b/i.test(txt)){
        fx.forEach(f => f.s = 1); matched = true;
      }

      if(!matched && Array.isArray(groups)){
        const gFound = groups.find(g => g.name && txt.includes(g.name.toLowerCase()));
        if(gFound){ fx.forEach(f => f.s = gFound.ids.includes(f.id) ? 1 : 0); matched = true; }
      }

      const grpNumMatch = txt.match(/групп[а-я]*\s*(\d+)/i);
      if(!matched && grpNumMatch){
        const gIdx = parseInt(grpNumMatch[1], 10) - 1;
        if(groups[gIdx]){ fx.forEach(f => f.s = groups[gIdx].ids.includes(f.id) ? 1 : 0); matched = true; }
      }

      // Нечеткий поиск по словам из названия прибора (длина >= 4 символов)
      if(!matched){
        const words = txt.split(/[\s,.-]+/).filter(w => w.length >= 4 && !/^(прибор|канал|номер|включи|погаси|выключи|красный|синий|зеленый|теплый|холодный|процент)/.test(w));
        if(words.length){
          const byPart = fx.filter(f => f.n && words.some(w => f.n.toLowerCase().includes(w)));
          if(byPart.length){
            const ids = new Set(byPart.map(x => x.id));
            fx.forEach(f => f.s = ids.has(f.id) ? 1 : 0);
            matched = true;
          }
        }
      }

      // Номер прибора: "прибор 1", "канал 2", или просто цифра в начале фразы ("1 на 50")
      const fixNumMatch = txt.match(/(?:прибор|канал|номер|fixture|ch)\s*(\d+)/i) || txt.match(/^(\d+)\b/);
      if(!matched && fixNumMatch){
        const fIdx = parseInt(fixNumMatch[1], 10) - 1;
        if(fx[fIdx]){ fx.forEach(f => f.s = 0); fx[fIdx].s = 1; matched = true; }
      }

      // 3. Яркость (Dimmer)
      let targetDim = null;
      if(/(фулл|full|полн|максимум|включи|зажги)/i.test(txt)) targetDim = 100;
      else if(/(погаси|выключи|ноль|zero|off)/i.test(txt)) targetDim = 0;
      else if(/(половин)/i.test(txt)) targetDim = 50;
      else {
        // Берем последнее число от 0 до 100 в фразе (кроме номера самого прибора, если он был в начале)
        const nums = [...txt.matchAll(/\b(\d{1,3})\b/g)].map(m => parseInt(m[1], 10)).filter(n => n <= 100);
        if(nums.length){
          if(matched && fixNumMatch && nums.length > 1) targetDim = nums[nums.length - 1];
          else if(!fixNumMatch) targetDim = nums[nums.length - 1];
          else if(fixNumMatch && nums.length === 1 && /(на|at|%|процент|диммер|яркость)/.test(txt)) targetDim = nums[0];
        }
      }

      if(targetDim !== null){
        fx.forEach(f => { if(f.s) f.d = targetDim; });
      }

      // 4. Цвет / CCT
      const colAction = COLOR_WORDS.find(c => c.re.test(txt));
      if(colAction){
        colAction.fn();
        if(targetDim === null) fx.forEach(f => { if(f.s && f.d === 0) f.d = 100; });
      }

      // Визуальное подтверждение срабатывания команды (зеленая вспышка рамки)
      inp.style.borderColor = '#34c759';
      setTimeout(() => inp.style.borderColor = '#2c2c34', 600);

      save(); ui(); rnd(); rndLayout();
    };

    // Переподключаем SpeechRecognition с гарантированным выполнением в onend
    const SpeechRec = window.SpeechRecognition || window.webkitSpeechRecognition;
    if(SpeechRec){
      const rec = new SpeechRec();
      rec.lang = 'ru-RU';
      rec.interimResults = true;
      let executed = false;

      rec.onstart = () => {
        executed = false;
        inp.value = '';
        recBtn.style.backgroundColor = '#ff3b30';
        recBtn.style.color = '#fff';
        inp.placeholder = 'Говорите...';
      };

      rec.onresult = e => {
        const text = [...e.results].map(r => r[0].transcript).join('');
        inp.value = text;
        if(e.results[e.results.length - 1].isFinal && !executed){
          executed = true;
          window.parseLightCommand(text);
        }
      };

      rec.onend = () => {
        recBtn.style.backgroundColor = '';
        recBtn.style.color = '';
        inp.placeholder = 'Команда: «Первый на 50% синий»...';
        if(!executed && inp.value.trim()){
          executed = true;
          window.parseLightCommand(inp.value);
        }
      };

      recBtn.onclick = () => { try { rec.start(); } catch(err){} };
    }
  }, 450);
})();
