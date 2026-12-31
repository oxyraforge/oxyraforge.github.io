"use strict";

const javaTabs = [
  {id:"daily",title:"На сегодня",icon:"clock"},
  {id:"all",title:"Все карточки",icon:"layers"},
  {id:"progress",title:"Прогресс",icon:"level"}
];
const chapters = [
  ["Знакомство с Java","intro basics"],
  ["Основы языка","types syntax flow arrays"],
  ["Классы и методы","methods"],
  ["Объектно-ориентированное программирование","oop models generics patterns functions design"],
  ["Исключения","exceptions"],
  ["Коллекции","collections sorting"],
  ["Ввод и вывод","io files"],
  ["Строки","regex"],
  ["Многопоточность","threads locks"],
  ["Асинхронность","async"],
  ["Stream API","streams pipeline"],
  ["Модульность","modules"],
  ["Стандартная библиотека","math"],
  ["JAR и зависимости","jar"],
  ["Рефлексия","reflection"],
  ["Аннотации","annotations"],
  ["Нативные интерфейсы","native"],
  ["Spring","spring core boot mvc data tx aop testing"],
  ["Практика с кодом","output bugs"],
  ...additional.map(d=>[d.title,d.id])
].map(([title, ids])=>({title, decks:ids.split(" ").map(id=>decks.find(d=>d.id===id))}));
const topics = chapters.flatMap(group=>group.decks);
const springDecks = new Set([...chapters.find(g=>g.title==="Spring").decks,topics.find(d=>d.id==="security")]);
const levels=["Junior","Middle","Senior"];
function difficulty(id) {
  if("locks async native reflection tx aop".split(" ").includes(id))return 2;
  return Number("threads generics functions design io files regex streams pipeline modules annotations core mvc data testing".split(" ").includes(id));
}
const bank = topics.flatMap(deck => deck.cards.map(([q,a,level=difficulty(deck.id),code],i) =>
  ({id:deck.id+"-"+i, deck, q, a, level, code})));
const byId = new Map(bank.map(c => [c.id,c]));
const goal = 20;
function dayKey(offset = 0) {
  const d = new Date();
  d.setDate(d.getDate()+offset);
  return [d.getFullYear(),String(d.getMonth()+1).padStart(2,"0"),String(d.getDate()).padStart(2,"0")].join("-");
}
const dateLabel = day => new Date(day+"T12:00:00").toLocaleDateString("ru-RU",{day:"numeric",month:"long",year:"numeric"});
const countDay = day => Object.keys(day?.marks || {}).length;
const correct = day => Object.values(day.marks).filter(Boolean).length;

function mastery(days) {
  const scores = {};
  for(const date of Object.keys(days).sort()) {
    const day = days[date];
    for(const [id,yes] of Object.entries(day.marks)) {
      scores[id]=Math.max(0, Math.min(100, (scores[id]||0) + (yes ? 10 : -10)));
    }
  }
  return scores;
}

function progressBand(score) {
  return score===100 ? "gold" : score>=80 ? "green" : score>=50 ? "blue" : score>=30 ? "orange" : score>0 ? "red" : "new";
}
function cardFormat(c) {
  return c.code ? c.q : "Понятие";
}

function catalog(days) {
  const scores=mastery(days);
  const average = cards => Math.floor(cards.reduce((sum,c)=>sum+(scores[c.id]||0),0)*10/cards.length)/10;
  const groups=chapters.filter(g=>g.title!=="Практика с кодом");
  main.innerHTML=`<section class="library">
    <div class="shelf">
      <div><small>JAVA / ${bank.length} КАРТОЧЕК</small>
      <h1>Библиотека тем</h1>
      <a href="#java/mix">Все карточки ${icon("arrow",17)}</a>
    </div>
      <div class="papers" aria-hidden="true"><i></i><i></i><i> { } <b>JAVA</b></i></div>
    </div>
    <div class="tools">
      <input type="search" id="find-card" placeholder="Поиск по темам, вопросам и коду" aria-label="Поиск карточек">
      <select id="chapter" aria-label="Раздел"><option value="">Все разделы</option>${groups.map((g,i)=>`<option value="${i}">${g.title}</option>`).join("")}</select>
      <select id="difficulty" aria-label="Сложность"><option value="">Все уровни</option>${levels.map(l=>"<option>"+l+"</option>").join("")}</select>
    </div>
    <div id="catalog-list"></div></section>`;
  function draw() {
    const query=$("#find-card").value.toLowerCase().trim();
    const level=$("#difficulty").value;
    const group=$("#chapter").value;
    const matches=(c,title)=> (!level||level===levels[c.level]) &&
      [c.q,c.code,cardFormat(c),title,c.deck.title].join(" ").toLowerCase().includes(query);
    function link(c){
      const score=scores[c.id]||0;
      const label=c.code||c.q;
      return `<a class="question-link ${score===100?"golden":""}" data-band="${progressBand(score)}" href="#java/${c.id.replace("-","/")}">
        <span><span class="tags"><small>${levels[c.level]}</small><small>${escapeHTML(cardFormat(c))}</small></span>${escapeHTML(label)}</span><b>${score===100?"★ ":""}${score}%</b></a>`;
    }
    const rows=groups.map(({title,decks},i)=>{
      if(group!=="" && +group!==i)return "";
      const cards=bank.filter(c=>decks.includes(c.deck));
      const tiles=decks.map(deck=>{
        const pool=cards.filter(c=>c.deck===deck);
        const visible=pool.filter(c=>matches(c,title));
        if(!visible.length)return "";
        const score=average(pool);
        return `<article class="tile">
          <div class="tile-top"><a href="#java/${deck.id}">${topicIcon(deck)} ${deck.title} ${icon("arrow",17)}</a><b>${score}%</b></div>
          <progress value="${score}" max="100" aria-label="Освоение темы"></progress>
          <details ${query||level?"open":""}><summary>Карточки · ${visible.length} ${icon("down",16)}</summary>${visible.map(c=>link(c)).join("")}</details>
        </article>`;
      }).join("");
      if(!tiles)return "";
      return `<details class="collection" data-key="${decks[0].id}" ${query||level||group||!user.collapsed?.[decks[0].id]?"open":""}><summary><h2><small>${String(i+1).padStart(2,"0")}</small>${title}<b>${average(cards)}%</b></h2>${icon("down",18)}</summary><div class="tiles">${tiles}</div></details>`;
    }).join("");
    const extra=group===""?bank.filter(c=>["output","bugs"].includes(c.deck.id)&&matches(c,"Практика с кодом")):[];
    $("#catalog-list").innerHTML=(rows+(extra.length?`<details class="tile" ${query||level?"open":""}><summary>Дополнительная практика · ${extra.length} ${icon("down",16)}</summary>${extra.map(c=>link(c)).join("")}</details>`:""))||"<p>Карточек по этим условиям нет.</p>";
    for(const section of main.querySelectorAll(".collection")) {
      const initial=section.open;
      let previous=initial;
      section.ontoggle=()=>{
        if(section.open===previous || !section.isConnected)return;
        previous=section.open;
        user.collapsed??={};
        user.collapsed[section.dataset.key]=!section.open;
        save();
      };
    }
  }
  $("#chapter").onchange=$("#difficulty").onchange=$("#find-card").oninput=draw;
  draw();
}

function makeDaily(days, today) {
  const past=Object.fromEntries(Object.entries(days).filter(([date])=>date<today));
  const scores=mastery(past);
  const last={};
  for(const date of Object.keys(past).sort()) Object.assign(last,past[date].marks);
  function pick(spring, quota) {
    // Weighted random permutation within each subject, without replacement.
    const pool=bank.filter(c=>springDecks.has(c.deck)===spring && (spring || !additional.includes(c.deck))).map(({id})=>{
      const level=scores[id]||0;
      const missed=last[id]===false && level<100;
      const weight=level===100 ? 0.0001 : missed ? 3 : 1-level/100;
      return {id,missed,key:Math.log(1-Math.random())/weight};
    }).sort((a,b)=>b.key-a.key);
    const retry=pool.filter(c=>c.missed).slice(0,quota/2);
    return retry.concat(pool.filter(c=>!retry.includes(c))).slice(0,quota).map(c=>c.id);
  }
  const ids = [...pick(false,16),...pick(true,4)];
  for(let i=ids.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  return {ids,marks:{},position:0,ratio:1};
}

function javaProgress(days) {
  const dates = Object.keys(days).sort().reverse();
  let streak = 0;
  const start = countDay(days[dayKey()])===goal ? 0 : 1;
  while (countDay(days[dayKey(-start-streak)]) === goal) streak++;
  const today = countDay(days[dayKey()]);
  main.innerHTML = `<section class="study">
    <div class="deck-title"><h1>Мой прогресс</h1><a class="primary" href="#java/daily">На сегодня ${icon("arrow")}</a></div>
    <div class="summary card">
      <div>Сегодня<strong>${today} / ${goal}</strong></div>
      <div>Серия дней<strong>${streak}</strong></div>
      <div>Дней с целью<strong>${dates.filter(k=>countDay(days[k])===goal).length}</strong></div>
    </div>
    ${learningStats(days)}
    <a class="soft" href="#java/all">Прогресс по темам ${icon("arrow")}</a><div class="day-history"><h2>История занятий</h2>
    ${dates.filter(key=>countDay(days[key])).map(key=>{
      const day=days[key], n=countDay(day), yes=correct(day);
      return `<div class="day-record card"><b>${dateLabel(key)}</b><span>${n} / ${goal}</span><span>Знаю · ${yes}</span><span>Не знаю · ${n-yes}</span></div>`;
    }).join("") || "<p>Оцени первую карточку дня, чтобы увидеть статистику.</p>"}
    </div></section>`;
}

let displayedDate;
function javaView(id) {
  displayedDate = dayKey();
  const daily = id === "daily" || !id;
  const days = user.days ??= {};
  if(id==="all") return catalog(days);
  if(id==="progress") return javaProgress(days);
  const date = dayKey();
  const deck = topics.find(d=>d.id===id);
  if(daily && (!days[date] || (!days[date].ratio && !countDay(days[date])))) {
    days[date]=makeDaily(days,date);
    save();
  }
  // Free practice and review never mutate the daily answers.
  const free = user.java ??= {};
  const stats = daily ? days[date] : {marks:{},position:free[id]?.position || 0};
  const cards = daily ? stats.ids.map(key=>byId.get(key)) : bank.filter(c=>!deck || c.deck===deck);
  // Keep the original format decks first for saved positions and direct links.
  if(!daily && ["output","bugs"].includes(id)) {
    cards.push(...bank.filter(c=>c.deck!==deck && c.code && c.q===deck.title));
  }
  if(!daily) {
    for(const c of cards) {
      const [topic,i]=c.id.split("-");
      const mark=free[topic]?.marks?.[i];
      if(mark!==undefined)stats.marks[c.id]=mark;
    }
  }
  const target=Number(location.hash.split("/")[2]);
  let current=!daily && cards[target] ? target : stats.position;
  if(!cards[current]) current=0;
  let review=false;
  const reviewed=new Set();
  const options=chapters.map(group=>`<optgroup label="${group.title}">${group.decks.map(d=>`<option value="${d.id}" ${d===deck?"selected":""}>${d.title} · ${["output","bugs"].includes(d.id)?bank.filter(c=>c.code&&c.q===d.title).length:d.cards.length}</option>`).join("")}</optgroup>`).join("");
  function show() {
    const n=countDay(stats), yes=correct(stats);
    const missed=cards.filter(c=>stats.marks[c.id]===false);
    const list=review?missed.filter(c=>!reviewed.has(c.id)):cards;
    const complete=daily && n===goal && !review;
    const card=complete?null:list[current];
    const level=card ? mastery(days)[card.id]||0 : 0;
    main.innerHTML=`<section class="study session">
      <div class="deck-title"><h1>${daily?"Карточки дня":"Тренировка"}</h1>
      ${daily?`<span>${dateLabel(date)}</span>`:`<select id="topic" aria-label="Тема"><option value="mix">Все темы · ${bank.length}</option>${options}</select>`}</div>
      ${daily?`<div class="score">Сегодня ${n} / ${goal}<progress aria-label="Ответов за день" value="${n}" max="${goal}"></progress><span>Знаю · ${yes}</span><span>Не знаю · ${n-yes}</span></div>`:'<p class="free-note"><a href="#java/all">← К темам</a> · Свободная тренировка</p>'}
      ${card?`<div data-band="${progressBand(level)}" class="flip-zone ${level===100?"golden":""}"><button id="flip" aria-pressed="false">
        ${[card.q,card.a].map((text,i)=>`<span class="side ${i?"reverse":""}" aria-hidden="${!!i}">
          <span class="pill">${topicIcon(card.deck)} ${card.deck.title} · ${levels[card.level]} · ${cardFormat(card)} · ${current+1} / ${list.length}</span>
          <span class="phrase">${escapeHTML(text)}</span>${i?"":javaSnippet(card)}
          <span class="mastery">${level===100?"★ Выучено · ":"Прогресс · "}${level}%</span><span class="turn">${icon("repeat",18)} ${i?"Вернуться к вопросу":"Показать ответ"}</span>
        </span>`).join("")}</button></div>
        <div class="grading">
          <button id="prev" aria-label="Предыдущая карточка">${icon("back")}</button>
          <button id="no" aria-pressed="${stats.marks[card.id]===false}">Не знаю</button>
          <button id="yes" aria-pressed="${stats.marks[card.id]===true}">${icon("check",18)} Знаю</button>
          <button id="next" aria-label="Следующая карточка">${icon("arrow")}</button>
        </div>`:`<div class="card congrats"><h2>${complete?"Цель дня выполнена!":"Повторение завершено!"}</h2><p>${complete?"Все 20 карточек разобраны. Завтра появится новый набор.":"Все ошибки разобраны."}</p></div>`}
      <div class="after-card">
      ${complete?'<a class="primary" href="#java/progress">Мой прогресс</a>':""}
      ${(!daily||complete||review)?`<button class="soft" id="review" ${!review&&!missed.length?"disabled":""}>${review?"Назад":"Повторить ошибки ("+missed.length+")"}</button>`:""}
      </div>
      <p class="muted" role="status">${review?"Повторение без изменения результатов":daily?"16 по Java · 4 по Spring. «Знаю» +10%, «Не знаю» −10%.":"Знаю · "+yes+"　Не знаю · "+(n-yes)}</p>
    </section>`;
    if(!daily) $("#topic").onchange=e=>location.hash="java/"+e.target.value;
    if($("#review")) $("#review").onclick=()=>{
      review=!review;
      reviewed.clear();
      current=0;
      show();
    };
    if(!card)return;
    const flip=$("#flip");
    flip.onclick=()=>{
      const back=flip.classList.toggle("turned");
      flip.setAttribute("aria-pressed",back);
      flip.children[0].setAttribute("aria-hidden",back);
      flip.children[1].setAttribute("aria-hidden",!back);
    };
    function move(step,value) {
      if(daily && dayKey()!==date) return render();
      if(value!==undefined) {
        if(review) {
          if(value) { reviewed.add(card.id); }
        } else stats.marks[card.id]=value;
      }
      if(review && value===true) current=current%Math.max(1,list.length-1);
      else current=(current+step+list.length)%list.length;
      if(!daily&&!review) {
        const [topic,i]=card.id.split("-");
        free[topic] ??= {marks:{},position:0};
        free[id] ??= {marks:{},position:0};
        if(value!==undefined)free[topic].marks[i]=value;
        free[id].position=current;
        if(!location.hash.endsWith(id)) window.history.replaceState(null,"","#java/"+id);
        save();
      }
      if(daily&&!review){
        if(value!==undefined && countDay(stats)<goal){
          while(Object.hasOwn(stats.marks,list[current].id))current=(current+1)%list.length;
        }
        stats.position=current;
        save();
      }
      show();
      ($("#flip")||$("#review")).focus({preventScroll:true});
    }
    $("#prev").onclick=()=>move(-1);
    $("#next").onclick=()=>move(1);
    $("#yes").onclick=()=>move(1,true);
    $("#no").onclick=()=>move(1,false);
  }
  show();
}

function checkCalendar() {
  if (["#java/daily","#java/progress","#java"].includes(location.hash) && displayedDate!==dayKey()) render();
}
window.addEventListener("focus", checkCalendar);
setInterval(checkCalendar, 30000);
