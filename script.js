"use strict";

/* ===== Helpers ===== */
const $  = (s)=>document.querySelector(s);
const $$ = (s)=>Array.from(document.querySelectorAll(s));
const speak = (text)=>{
  try{
    const u = new SpeechSynthesisUtterance(String(text));
    u.lang = "en-US"; u.rate = .98;
    speechSynthesis.cancel(); speechSynthesis.speak(u);
  }catch(e){}
};
const shuffle = (arr)=>{ const a=arr.slice(); for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];} return a;};
const lettersOnly = (s)=> (s.match(/[A-Za-z]/g)||[]).map(c=>c.toUpperCase());

/* ===== Data: Countries ===== */
const COUNTRIES_BEGINNER = [
  { flag:"🇫🇷", country:"France",        demonym:"French",        dish:"baguette (long crusty bread)",      landmark:"The Eiffel Tower" },
  { flag:"🇦🇷", country:"Argentina",     demonym:"Argentinian",   dish:"asado (grilled barbecue)",          landmark:"the Obelisco (Buenos Aires)" },
  { flag:"🇨🇳", country:"China",         demonym:"Chinese",       dish:"dumplings (meat/veg in dough)",     landmark:"the Great Wall of China" },
  { flag:"🇹🇷", country:"Turkey",        demonym:"Turkish",       dish:"kebab (grilled meat skewer)",       landmark:"the Hagia Sophia" },
  { flag:"🇮🇹", country:"Italy",         demonym:"Italian",       dish:"pizza (flatbread with toppings)",   landmark:"the Colosseum" },
  { flag:"🇪🇸", country:"Spain",         demonym:"Spanish",       dish:"paella (rice with seafood/meat)",   landmark:"the Sagrada Família" },
  { flag:"🇺🇸", country:"United States", demonym:"American",      dish:"burger (meat patty in a bun)",      landmark:"the Statue of Liberty" },
  { flag:"🇷🇺", country:"Russia",        demonym:"Russian",       dish:"borscht (beet soup)",               landmark:"the Saint Basil’s Cathedral" },
  { flag:"🇧🇷", country:"Brazil",        demonym:"Brazilian",     dish:"feijoada (bean & pork stew)",       landmark:"the Christ the Redeemer" },
  { flag:"🇰🇷", country:"South Korea",   demonym:"South Korean",  dish:"kimchi (spicy fermented cabbage)",  landmark:"Gyeongbokgung Palace" },
  { flag:"🇯🇵", country:"Japan",         demonym:"Japanese",      dish:"sushi (rice with fish/seafood)",    landmark:"Mount Fuji" }
];

const COUNTRIES_INTERMEDIATE = [
  { flag:"🇨🇦", country:"Canada",          demonym:"Canadian",      dish:"poutine (fries with gravy & cheese)", landmark:"CN Tower / Niagara Falls" },
  { flag:"🇲🇽", country:"Mexico",          demonym:"Mexican",       dish:"tacos (folded tortillas with filling)", landmark:"the Chichén Itzá" },
  { flag:"🇬🇧", country:"United Kingdom",  demonym:"British",       dish:"fish and chips (fried fish & fries)", landmark:"Big Ben" },
  { flag:"🇩🇪", country:"Germany",         demonym:"German",        dish:"bratwurst (grilled sausage)",        landmark:"the Brandenburg Gate" },
  { flag:"🇳🇱", country:"Netherlands",     demonym:"Dutch",         dish:"stroopwafel (thin caramel waffle)",  landmark:"the Kinderdijk windmills" },
  { flag:"🇧🇪", country:"Belgium",         demonym:"Belgian",       dish:"waffles (sweet griddled batter)",    landmark:"the Grand Place (Brussels)" },
  { flag:"🇨🇭", country:"Switzerland",     demonym:"Swiss",         dish:"fondue (melted cheese pot)",         landmark:"the Matterhorn" },
  { flag:"🇸🇪", country:"Sweden",          demonym:"Swedish",       dish:"meatballs (seasoned meat balls)",    landmark:"the Gamla Stan (Stockholm)" },
  { flag:"🇳🇴", country:"Norway",          demonym:"Norwegian",     dish:"salmon (prepared many ways)",        landmark:"the Preikestolen" },
  { flag:"🇩🇰", country:"Denmark",         demonym:"Danish",        dish:"smørrebrød (open-faced sandwich)",   landmark:"the Little Mermaid statue" },
  { flag:"🇫🇮", country:"Finland",         demonym:"Finnish",       dish:"salmon soup (creamy fish soup)",     landmark:"Helsinki Cathedral" },
  { flag:"🇵🇹", country:"Portugal",        demonym:"Portuguese",    dish:"pastéis de nata (custard tart)",     landmark:"Belém Tower" },
  { flag:"🇬🇷", country:"Greece",          demonym:"Greek",         dish:"souvlaki (grilled meat skewers)",    landmark:"the Parthenon" },
  { flag:"🇵🇱", country:"Poland",          demonym:"Polish",        dish:"pierogi (filled dumplings)",         landmark:"the Wawel Castle" },
  { flag:"🇨🇿", country:"Czech Republic",  demonym:"Czech",         dish:"trdelník (sweet pastry roll)",       landmark:"Charles Bridge" },
  { flag:"🇭🇺", country:"Hungary",         demonym:"Hungarian",     dish:"goulash (meat & paprika stew)",      landmark:"the Hungarian Parliament" },
  { flag:"🇮🇳", country:"India",           demonym:"Indian",        dish:"curry (spiced sauce dishes)",        landmark:"the Taj Mahal" },
  { flag:"🇹🇭", country:"Thailand",        demonym:"Thai",          dish:"pad thai (stir-fried noodles)",      landmark:"the Grand Palace (Bangkok)" },
  { flag:"🇦🇺", country:"Australia",       demonym:"Australian",    dish:"meat pie (savory pastry)",           landmark:"the Sydney Opera House" },
  { flag:"🇳🇿", country:"New Zealand",     demonym:"New Zealander", dish:"pavlova (meringue dessert)",         landmark:"the Milford Sound / Hobbiton" }
];

/* ===== Global STATE ===== */
const STATE = {
  game: null,     // 'flashcards' | 'spelling' | 'matchFC' | 'matchDN' | 'quiz' | 'learn'
  level: null,    // 'beg' | 'int'
  speaker: 'on',  // for spelling: 'on' | 'off'
  list: [],       // current dataset (countries)
  idx: 0,         // current index for flashcards/spelling
  // Match:
  pairs: { page:0, correctPairs:[] }, // correctPairs: [{id, leftText, rightText, row}]
  // Quiz:
  quiz: { items:[], qIndex:0 },
};

/* ===== UI Wiring ===== */
$("#btn-bw").onclick = ()=> document.body.classList.toggle("bw");
$("#btn-start").onclick = ()=> show("#screen-games");
$$(".btn-back").forEach(b=> b.onclick = ()=> show(b.getAttribute("data-back")));
$$(".game-btn").forEach(b=> b.onclick = ()=>{
  STATE.game = b.dataset.game;
  show("#screen-levels");
});
$$(".level-btn").forEach(b=> b.onclick = ()=>{
  STATE.level = b.dataset.level;
  STATE.list = (STATE.level==='beg')? COUNTRIES_BEGINNER.slice() : COUNTRIES_INTERMEDIATE.slice();
  if(STATE.game==='spelling'){ show("#screen-speaker"); return; }
  startGame();
});
$$(".speaker-btn").forEach(b=> b.onclick = ()=>{
  STATE.speaker = b.dataset.speaker;
  startGame();
});

$("#btn-exit").onclick = ()=> show("#screen-games");

/* HUD index picker */
$("#hud-index").onclick = ()=> openPicker();
window.addEventListener("click",(e)=>{
  const p=$("#picker");
  if(!p.classList.contains("hidden") && e.target!==$("#hud-index") && !p.contains(e.target)){
    p.classList.add("hidden");
  }
});

/* ===== Screen helpers ===== */
function show(sel){
  $$(".screen").forEach(s=>s.classList.remove("active"));
  $(sel).classList.add("active");
  window.scrollTo({top:0,behavior:"smooth"});
}

/* ===== Start specific game ===== */
function startGame(){
  $("#hud-activity").textContent = labelGame(STATE.game);
  $("#hud-level").textContent    = (STATE.level==='beg'?'Beginner':'Intermediate');
  $("#hud-extra").hidden = (STATE.game!=='spelling');
  $("#hud-mode").textContent = (STATE.speaker==='on'?'With Speaker':'No Speaker');

  $("#picker").classList.add("hidden");
  show("#screen-game");
  const wrap=$("#game-wrap"); wrap.innerHTML="";

  if(STATE.game==='flashcards'){ initFlashcards(); }
  else if(STATE.game==='spelling'){ initSpelling(); }
  else if(STATE.game==='matchFC'){ initMatch("flag","country"); }
  else if(STATE.game==='matchDN'){ initMatch("country","demonym"); }
  else if(STATE.game==='quiz'){ initQuiz(); }
  else if(STATE.game==='learn'){ initLearn(); }
}

/* ===== Labels ===== */
function labelGame(code){
  return {
    flashcards:'Flashcards',
    spelling:'Spelling Bee',
    matchFC:'Match: Flag ↔ Country',
    matchDN:'Match: Country ↔ Nationality',
    quiz:'Quiz',
    learn:'Learn the Words'
  }[code] || '—';
}

/* ===== Picker ===== */
function openPicker(){
  const p = $("#picker");
  p.innerHTML="";
  const total = (STATE.game==='quiz') ? STATE.quiz.items.length : STATE.list.length;
  $("#hud-total").textContent = total;

  if(STATE.game==='quiz'){
    STATE.quiz.items.forEach((_,i)=>{
      const d=document.createElement("div");
      d.className="pick-item";
      d.innerHTML = `<span>Q${i+1}</span><small>${i+1}/${total}</small>`;
      d.onclick=()=>{ STATE.quiz.qIndex=i; p.classList.add("hidden"); renderQuiz(); };
      p.appendChild(d);
    });
  }else{
    STATE.list.forEach((it,i)=>{
      const d=document.createElement("div");
      d.className="pick-item";
      d.innerHTML = `<span>${it.flag} ${it.country}</span><small>${i+1}/${total}</small>`;
      d.onclick=()=>{
        if(STATE.game==='flashcards' || STATE.game==='spelling'){ STATE.idx=i; p.classList.add("hidden"); renderCurrent(); }
      };
      p.appendChild(d);
    });
  }

  const box=$("#hud-index").getBoundingClientRect();
  p.style.left = (box.left)+"px";
  p.style.top  = (box.bottom+6+window.scrollY)+"px";
  p.classList.remove("hidden");
}

/* =========================================================
   FLASHCARDS
========================================================= */
function initFlashcards(){ STATE.idx = 0; $("#hud-idx").textContent = "1"; renderFlashcard(); }
function renderFlashcard(){
  const wrap=$("#game-wrap"); wrap.innerHTML="";
  const it = STATE.list[STATE.idx];
  $("#hud-idx").textContent = String(STATE.idx+1);
  $("#hud-total").textContent = String(STATE.list.length);

  const card = document.createElement("div");
  card.className="flag-card";
  const flag = document.createElement("div"); flag.className="big-flag"; flag.textContent = it.flag;
  const name = document.createElement("h2"); name.className="country-name hidden"; name.textContent = it.country;
  const hint = document.createElement("div"); hint.className="flip-hint"; hint.textContent = "Tap the card to flip (flag ↔ name)";
  card.append(flag,name,hint);
  card.addEventListener("click",()=>{ flag.classList.toggle("hidden"); name.classList.toggle("hidden"); });

  const controls = document.createElement("div"); controls.className="controls";
  const btnPrev = mkBtn("◀ Previous"); const btnQ = mkBtn("Open Questions"); const btnNext = mkBtn("Next ▶");
  btnPrev.onclick=()=>{ STATE.idx=(STATE.idx-1+STATE.list.length)%STATE.list.length; renderFlashcard(); };
  btnNext.onclick=()=>{ STATE.idx=(STATE.idx+1)%STATE.list.length; renderFlashcard(); };
  btnQ.onclick   =()=> renderQuestions();
  controls.append(btnPrev,btnQ,btnNext);

  $("#game-wrap").append(card,controls);
}
function renderQuestions(){
  const wrap=$("#game-wrap"); wrap.innerHTML="";
  const it = STATE.list[STATE.idx];

  const layout = document.createElement("div"); layout.className="columns";
  const left = document.createElement("div"); left.className="flag-card";
  const flag = document.createElement("div"); flag.className="big-flag"; flag.textContent=it.flag;
  const name = document.createElement("h2"); name.className="country-name"; name.textContent=it.country;
  left.append(flag,name);

  const right = document.createElement("div"); right.className="card";
  right.innerHTML = `
    <h3>Questions</h3>
    <ul class="inside-list">
      <li>What do you know about this country?</li>
      <li>What are people called who live here (the nationality)?</li>
      <li>Can you name a popular food from this country?</li>
      <li>Would you like to visit this country? Why/why not?</li>
      <li>Have you seen this country’s famous places? Which ones?</li>
    </ul>
  `;
  layout.append(left,right);
  wrap.appendChild(layout);

  const controls = document.createElement("div"); controls.className="controls";
  const btnPrev = mkBtn("◀ Previous"); const btnClose= mkBtn("Close Questions"); const btnNext = mkBtn("Next ▶");
  btnPrev.onclick=()=>{ STATE.idx=(STATE.idx-1+STATE.list.length)%STATE.list.length; renderQuestions(); };
  btnNext.onclick=()=>{ STATE.idx=(STATE.idx+1)%STATE.list.length; renderQuestions(); };
  btnClose.onclick=()=> renderFlashcard();
  controls.append(btnPrev,btnClose,btnNext);
  wrap.appendChild(controls);
}

/* =========================================================
   SPELLING BEE (Build, With/No Speaker)
========================================================= */
function initSpelling(){ STATE.idx=0; renderSpelling(); }
function renderSpelling(){
  const wrap=$("#game-wrap"); wrap.innerHTML="";
  const it = STATE.list[STATE.idx];
  $("#hud-idx").textContent = String(STATE.idx+1);
  $("#hud-total").textContent = String(STATE.list.length);

  const topRow = document.createElement("div"); topRow.className="controls";
  const big = document.createElement("div"); big.className="big-flag"; big.textContent=it.flag; topRow.appendChild(big);
  if(STATE.speaker==='on'){ const sp=mkBtn("🔊 Speak"); sp.classList.add("sm"); sp.onclick=()=>speak(it.country); topRow.appendChild(sp); }
  const dishBadge=document.createElement("div"); dishBadge.className="badge";
  dishBadge.innerHTML = `<span>🍽️ ${it.dish}</span> <button class="speak">🔊</button>`;
  dishBadge.querySelector(".speak").onclick = ()=> speak(it.dish.replace(/\(.+?\)/,'').trim());
  wrap.append(topRow, dishBadge);

  const slots = document.createElement("div"); slots.className="tile-area";
  const letters = lettersOnly(it.country);
  const slotNodes=[];
  letters.forEach(()=>{ const s=document.createElement("div"); s.className="slot"; slots.appendChild(s); slotNodes.push(s); });
  wrap.appendChild(slots);

  const bank = document.createElement("div"); bank.className="tile-area";
  shuffle(letters).forEach(ch=>{
    const d=document.createElement("div"); d.className="letter"; d.textContent=ch;
    d.onclick=()=>{ const free=slotNodes.find(s=>!s.textContent); if(!free) return; free.textContent=ch; free.classList.add("filled"); d.remove(); };
    bank.appendChild(d);
  });
  wrap.appendChild(bank);

  const controls = document.createElement("div"); controls.className="controls";
  const btnCheck=mkBtn("Check"), btnShow=mkBtn("Show the Answer"), btnNext=mkBtn("Next ▶");
  controls.append(btnCheck,btnShow,btnNext); wrap.appendChild(controls);

  btnCheck.onclick=()=>{
    letters.forEach((ch,i)=>{
      const s=slotNodes[i]; const g=s.textContent||"";
      if(g===ch){ s.classList.add("ok-lock"); }
      else if(g){ s.classList.add("flash-err"); setTimeout(()=>s.classList.remove("flash-err"),1600);
        const back=document.createElement("div"); back.className="letter"; back.textContent=g;
        back.onclick=()=>{ const free=slotNodes.find(z=>!z.textContent); if(!free) return; free.textContent=back.textContent; free.classList.add("filled"); back.remove(); };
        bank.appendChild(back); s.textContent=""; s.classList.remove("filled");
      }
    });
  };
  btnShow.onclick=()=>{ letters.forEach((ch,i)=>{ const s=slotNodes[i]; s.textContent=ch; s.classList.add("filled","ok-lock"); s.classList.remove("flash-err"); }); bank.innerHTML=""; };
  btnNext.onclick=()=>{ STATE.idx=(STATE.idx+1)%STATE.list.length; renderSpelling(); };
}

/* =========================================================
   MATCH GAMES (fixed pairing)
========================================================= */
function initMatch(leftKey,rightKey){
  STATE.pairs.page = 0;
  STATE.pairs.correctPairs = [];
  renderMatch(leftKey,rightKey);
}
function pageSlice(list){
  if(STATE.level==='beg') return list;
  const start = STATE.pairs.page*10;
  return list.slice(start, start+10);
}
function renderMatch(leftKey,rightKey){
  const wrap=$("#game-wrap"); wrap.innerHTML="";
  const sub = pageSlice(STATE.list);                // текущая страница элементов
  const totalPages = (STATE.level==='beg')? 1 : 2;
  $("#hud-idx").textContent = String(STATE.pairs.page+1);
  $("#hud-total").textContent = String(totalPages);

  // Храни выделения (по одному на сторону)
  let selectedL = null; // {id, text, dom}
  let selectedR = null;

  // DOM-обёртки
  const columns = document.createElement("div"); columns.className="columns";
  const leftCol = document.createElement("div"); leftCol.className="match-col";
  const rightCol= document.createElement("div"); rightCol.className="match-col";
  columns.append(leftCol,rightCol);

  const pairsWrap = document.createElement("div");
  pairsWrap.className="pairs-wrap";
  const pairsTitle = document.createElement("h3"); pairsTitle.textContent="Your pairs";
  pairsWrap.appendChild(pairsTitle);

  // Рендер колонок на основе текущего состояния (все, кроме уже правильных в pairs.correctPairs)
  function idsPairedCorrect(){
    return new Set(STATE.pairs.correctPairs.map(p=>p.id));
  }
  function buildItem(side, obj){
    const d=document.createElement("div"); d.className="item"; d.textContent=obj.text;
    d.onclick=()=>{
      // переключение выделения на каждой конкретной стороне без сброса другой
      if(side==="L"){
        if(selectedL && selectedL.dom===d){ d.classList.remove("selected"); selectedL=null; return; }
        if(selectedL){ selectedL.dom.classList.remove("selected"); }
        d.classList.add("selected"); selectedL = { id:obj.id, text:obj.text, dom:d };
      }else{
        if(selectedR && selectedR.dom===d){ d.classList.remove("selected"); selectedR=null; return; }
        if(selectedR){ selectedR.dom.classList.remove("selected"); }
        d.classList.add("selected"); selectedR = { id:obj.id, text:obj.text, dom:d };
      }
      tryPair();
    };
    return d;
  }
  function renderColumns(){
    leftCol.innerHTML=""; rightCol.innerHTML="";
    const taken = idsPairedCorrect();
    const leftPool  = shuffle(sub.map((it,i)=>({ id:i, text:(leftKey==="flag"? it.flag: it[leftKey]) })).filter(o=>!taken.has(o.id)));
    const rightPool = shuffle(sub.map((it,i)=>({ id:i, text:(rightKey==="flag"? it.flag: it[rightKey]) })).filter(o=>!taken.has(o.id)));
    leftPool.forEach(obj=> leftCol.appendChild( buildItem("L",obj) ));
    rightPool.forEach(obj=> rightCol.appendChild( buildItem("R",obj) ));
  }

  function addPairRow(id, leftText, rightText){
    const row=document.createElement("div"); row.className="pair-row";
    row.innerHTML = `<span>${leftText}</span> <span>↔</span> <span>${rightText}</span>`;
    pairsWrap.appendChild(row);
    return row;
  }

  function tryPair(){
    if(!selectedL || !selectedR) return;
    // создаём строку пары и удаляем элементы из колонок
    const row = addPairRow(selectedL.id, selectedL.text, selectedR.text);
    selectedL.dom.remove();
    selectedR.dom.remove();

    // Запись пары во временное хранилище «собранных на странице», пока без проверки
    // Здесь не считаем правильность — это делает кнопка Check.
    // Чтобы учитывать множественный выбор, просто помечать row id idLeft & idRight
    row.dataset.leftId  = String(selectedL.id);
    row.dataset.rightId = String(selectedR.id);

    // сброс выделения
    selectedL = null; selectedR = null;
  }

  renderColumns();

  // Controls
  const controls = document.createElement("div"); controls.className="controls";
  const btnCheck=mkBtn("Check");
  controls.appendChild(btnCheck);
  wrap.append(columns, pairsWrap, controls);

  btnCheck.onclick=()=>{
    // Проверяем пары в pairsWrap (кроме заголовка)
    const rows = Array.from(pairsWrap.querySelectorAll(".pair-row"));
    if(!rows.length){
      // Нечего проверять: просто моргнуть
      btnCheck.classList.add("ok");
      setTimeout(()=>btnCheck.classList.remove("ok"),600);
      return;
    }
    let allCorrect=true;
    // Сначала убрать прошлые классы
    rows.forEach(r=> r.classList.remove("correct","wrong"));

    // выяснить правильные/неправильные
    const correctIds = new Set(STATE.pairs.correctPairs.map(p=>p.id)); // уже зафиксированные ранее (на этой странице)
    const newCorrect=[];
    const wrongRows=[];
    rows.forEach(r=>{
      const lid=Number(r.dataset.leftId), rid=Number(r.dataset.rightId);
      if(lid===rid){
        r.classList.add("correct");
        if(!correctIds.has(lid)){ newCorrect.push({ id:lid, leftText:r.children[0].textContent, rightText:r.children[2].textContent, row:r }); }
      }else{
        r.classList.add("wrong");
        wrongRows.push(r);
        allCorrect=false;
      }
    });

    // Добавить новые корректные пары в постоянное хранилище и сохранить их строки
    STATE.pairs.correctPairs.push(...newCorrect);

    // Неверные пары удалить и пересобрать колонки заново (с перемешиванием) из непаренных id
    wrongRows.forEach(r=> r.remove());
    renderColumns();

    if(allCorrect){
      // Страница завершена
      if(STATE.level==='int' && STATE.pairs.page===0){
        // готово: переходим на страницу 2
        STATE.pairs.page=1;
        STATE.pairs.correctPairs = []; // сброс для новой страницы
        renderMatch(leftKey,rightKey);
      }else{
        const done=document.createElement("div");
        done.className="controls";
        const msg=document.createElement("div"); msg.className="badge"; msg.textContent="✅ All correct!";
        done.appendChild(msg); wrap.appendChild(done);
      }
    }
  };
}

/* =========================================================
   QUIZ (fixed flags-only for flag question + hints)
========================================================= */
function initQuiz(){
  STATE.quiz.items = buildQuizSet(STATE.list);
  STATE.quiz.qIndex = 0;
  renderQuiz();
}
function buildQuizSet(list){
  const items=[];
  list.forEach(it=>{
    items.push({ type:'flag',     prompt:`Tap the flag of ${it.country}.`,                      correct: it, options: pickOptions(list,it) });
    items.push({ type:'demonym',  prompt:`Which country do“${it.demonym}” live in?`, correct: it, options: pickOptions(list,it) });
    items.push({ type:'food',     prompt:`In which country is “${it.dish}” popular?`,           correct: it, options: pickOptions(list,it) });
    items.push({ type:'landmark', prompt:`Where is “${it.landmark}”?`,                           correct: it, options: pickOptions(list,it) });
  });
  return items;
}
function pickOptions(list, correct){
  const others = shuffle(list.filter(x=>x!==correct)).slice(0,3);
  const arr = shuffle([correct, ...others]);
  return arr.map(x=>({ flag:x.flag, country:x.country }));
}
function renderQuiz(){
  const wrap=$("#game-wrap"); wrap.innerHTML="";
  const q = STATE.quiz.items[STATE.quiz.qIndex];
  $("#hud-idx").textContent = String(STATE.quiz.qIndex+1);
  $("#hud-total").textContent = String(STATE.quiz.items.length);

  const qBox = document.createElement("div"); qBox.className="card";
  const prompt = document.createElement("div"); prompt.className="quiz-q"; prompt.textContent = q.prompt;

  const hint = document.createElement("div"); hint.className="flip-hint";
  hint.textContent = ({
    flag:     "Hint: Tap one flag.",
    demonym:  "Hint: Choose the correct country.",
    food:     "Hint: Think where this dish is popular.",
    landmark: "Hint: Match landmark to country."
  }[q.type] || "");

  const choices = document.createElement("div"); choices.className="quiz-choices";

  q.options.forEach(opt=>{
    const btn=document.createElement("button"); btn.className="quiz-btn";
    if(q.type==='flag'){
      // Показываем только флаг
      btn.textContent = opt.flag;
      btn.style.fontSize = "28px";
    }else{
      // Показываем только название страны
      btn.textContent = opt.country;
    }
    btn.onclick=()=>{
      const isOK = (opt.country===q.correct.country);
      if(isOK) btn.classList.add("ok"); else btn.classList.add("err");
      if(!isOK) setTimeout(()=>btn.classList.remove("err"), 1100);
    };
    choices.appendChild(btn);
  });

  const nav = document.createElement("div"); nav.className="quiz-nav";
  const prev = mkBtn("◀ Previous Question");
  const next = mkBtn("Next Question ▶");
  prev.onclick=()=>{ STATE.quiz.qIndex=(STATE.quiz.qIndex-1+STATE.quiz.items.length)%STATE.quiz.items.length; renderQuiz(); };
  next.onclick=()=>{ STATE.quiz.qIndex=(STATE.quiz.qIndex+1)%STATE.quiz.items.length; renderQuiz(); };

  qBox.append(prompt,hint,choices);
  wrap.append(qBox,nav);
  nav.append(prev,next);
}

/* =========================================================
   LEARN THE WORDS
========================================================= */
function initLearn(){
  const wrap=$("#game-wrap"); wrap.innerHTML="";
  $("#hud-idx").textContent="—"; $("#hud-total").textContent=String(STATE.list.length);

  const grid=document.createElement("div"); grid.className="cards-grid";
  STATE.list.forEach(it=>{
    const c=document.createElement("div"); c.className="info-card";

    const flagLine=document.createElement("div");
    const flagSpan=document.createElement("span"); flagSpan.className="info-flag"; flagSpan.textContent=it.flag;
    const ctryBtn=document.createElement("button"); ctryBtn.className="inline-speak"; ctryBtn.textContent="🔊";
    ctryBtn.title="Speak country"; ctryBtn.onclick=()=>speak(it.country);
    flagLine.append(flagSpan, ctryBtn);

    const title=document.createElement("div"); title.className="info-title"; title.textContent=it.country;

    const row1=document.createElement("div"); row1.className="info-row";
    const demBtn=document.createElement("button"); demBtn.className="inline-speak"; demBtn.textContent="🔊";
    demBtn.title="Speak nationality"; demBtn.onclick=()=>speak(it.demonym);
    row1.innerHTML=`<b>Nationality:</b> ${it.demonym} `;
    row1.appendChild(demBtn);

    const row2=document.createElement("div"); row2.className="info-row";
    const dishBtn=document.createElement("button"); dishBtn.className="inline-speak"; dishBtn.textContent="🔊";
    dishBtn.title="Speak dish"; dishBtn.onclick=()=>speak(it.dish.replace(/\(.+?\)/,'').trim());
    row2.innerHTML=`<b>Famous food:</b> ${it.dish} `;
    row2.appendChild(dishBtn);

    const row3=document.createElement("div"); row3.className="info-row";
    const lmBtn=document.createElement("button"); lmBtn.className="inline-speak"; lmBtn.textContent="🔊";
    lmBtn.title="Speak landmark"; lmBtn.onclick=()=>speak(it.landmark);
    row3.innerHTML=`<b>Landmark:</b> ${it.landmark} `;
    row3.appendChild(lmBtn);

    c.append(flagLine,title,row1,row2,row3);
    grid.appendChild(c);
  });
  wrap.appendChild(grid);
}

/* ===== Utility ===== */
function mkBtn(label){ const b=document.createElement("button"); b.className="btn3d"; b.textContent=label; return b; }
function renderCurrent(){ if(STATE.game==='flashcards') renderFlashcard(); if(STATE.game==='spelling') renderSpelling(); }

/* ===== Init ===== */
$("#hud-total").textContent = "—";
show("#screen-home");