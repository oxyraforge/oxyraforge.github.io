"use strict";

const javaTabs = [
  {id:"daily",title:"На сегодня",icon:"clock"},
  {id:"all",title:"Все карточки",icon:"layers"},
  {id:"progress",title:"Прогресс",icon:"level"}
];
const topics = ["basics","types","collections","streams","threads","oop","design","spring","core","boot","mvc","data","tx","aop","testing"]
  .map(id => decks.find(d => d.id === id));
const bank = topics.flatMap(deck => deck.cards.map(([q,a],i) =>
  ({id:deck.id+"-"+i, deck, q, a})));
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

function makeDaily(days, today) {
  const last = {};
  for (const date of Object.keys(days).filter(k=>k<today).sort()) {
    Object.assign(last,days[date].marks);
  }
  // Random keys give sampling without replacement. Reserve half for recent misses.
  const cards = bank.map(({id})=>({id, key:Math.random() ** (last[id] === true ? 4 : 1)}))
    .sort((a,b)=>b.key-a.key).map(c=>c.id);
  const retry = cards.filter(id=>last[id] === false).slice(0,goal/2);
  const ids = retry.concat(cards.filter(id=>!retry.includes(id))).slice(0,goal);
  for(let i=ids.length-1;i>0;i--) {
    const j = Math.floor(Math.random()*(i+1));
    [ids[i],ids[j]]=[ids[j],ids[i]];
  }
  return {ids,marks:{},position:0};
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
    <div class="week">${Array.from({length:7},(_,i)=>{
      const key=dayKey(i-6);
      const n=countDay(days[key]);
      return `<div><span>${key.slice(8)}.${key.slice(5,7)}</span><div><i style="height:${n/goal*100}%"></i></div><b>${n}</b></div>`;
    }).join("")}</div>
    <div class="day-history"><h2>История занятий</h2>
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
  if(id==="progress") return javaProgress(days);
  const date = dayKey();
  const deck = topics.find(d=>d.id===id);
  if(daily && !days[date]) {
    days[date]=makeDaily(days,date);
    save();
  }
  // Free practice and review never mutate the daily answers.
  const free = user.java ??= {};
  const stats = daily ? days[date] : {marks:{},position:free[id]?.position || 0};
  const cards = daily ? stats.ids.map(key=>byId.get(key)) : bank.filter(c=>!deck || c.deck===deck);
  if(!daily) {
    for(const c of cards) {
      const [topic,i]=c.id.split("-");
      const mark=free[topic]?.marks?.[i];
      if(mark!==undefined)stats.marks[c.id]=mark;
    }
  }
  let current=stats.position;
  let review=false;
  const reviewed=new Set();
  const options = topics.map((d,i)=>
    (i===0?'<optgroup label="Основы Java">':i===5?'</optgroup><optgroup label="ООП">':i===7?'</optgroup><optgroup label="Spring">':"")+
    `<option value="${d.id}" ${d===deck?"selected":""}>${d.title} · ${d.cards.length}</option>`).join("")+"</optgroup>";
  function show() {
    const n=countDay(stats), yes=correct(stats);
    const missed=cards.filter(c=>stats.marks[c.id]===false);
    const list=review?missed.filter(c=>!reviewed.has(c.id)):cards;
    const complete=daily && n===goal && !review;
    const card=complete?null:list[current];
    main.innerHTML=`<section class="study">
      <div class="deck-title"><h1>${daily?"Карточки дня":"Все карточки"}</h1>
      ${daily?`<span>${dateLabel(date)}</span>`:`<select id="topic" aria-label="Тема"><option value="all">Все темы · ${bank.length}</option>${options}</select>`}</div>
      ${daily?`<div class="score">Сегодня ${n} / ${goal}<progress aria-label="Ответов за день" value="${n}" max="${goal}"></progress><span>Знаю · ${yes}</span><span>Не знаю · ${n-yes}</span></div>`:'<p class="free-note">Свободная тренировка · Ответы не влияют на прогресс дня</p>'}
      ${card?`<div class="flip-zone"><button id="flip" aria-pressed="false">
        ${[card.q,card.a].map((text,i)=>`<span class="side ${i?"reverse":""}" aria-hidden="${!!i}">
          <span class="pill">${icon(card.deck.icon,17)} ${card.deck.title} · ${current+1} / ${list.length}</span>
          <span class="phrase">${escapeHTML(text)}</span>
          <span class="turn">${icon("repeat",18)} ${i?"Вернуться к вопросу":"Показать ответ"}</span>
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
      <p class="muted" role="status">${review?"Повторение без изменения результатов":daily?"Каждый день 20 вопросов. Ошибки будут встречаться чаще.":"Знаю · "+yes+"　Не знаю · "+(n-yes)}</p>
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
