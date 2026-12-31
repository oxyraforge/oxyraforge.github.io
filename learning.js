"use strict";

function javaSnippet(card) {
  return card.code ? `<code class="snippet">${escapeHTML(card.code)}</code>` : "";
}

function learningStats(days) {
  const offset=364+(new Date().getDay()+6)%7;
  const cells=Array.from({length:offset+1},(_,i)=>{
    const date=dayKey(i-offset), n=countDay(days[date]);
    const tip=dateLabel(date)+" · "+n+" из 20";
    return `<i title="${tip}" aria-label="${tip}" data-n="${Math.ceil(n/5)}"></i>`;
  }).join("");
  const first=dayKey(-29);
  const scores=mastery(Object.fromEntries(Object.entries(days).filter(([date])=>date<first)));
  const series=Array.from({length:30},(_,i)=>{
    const date=dayKey(i-29);
    for(const [id,yes] of Object.entries(days[date]?.marks||{}))
      scores[id]=Math.min(100,Math.max(0,(scores[id]||0)+(yes?10:-10)));
    return Object.values(scores).reduce((a,b)=>a+b,0)/10;
  });
  const points=series.at(-1);
  const ranks=[[0,"Новичок"],[20,"Ученик"],[100,"Практик"],[500,"Специалист"],[1500,"Эксперт"],[3000,"Мастер"]];
  const rank=ranks.filter(([min])=>points>=min).at(-1);
  const next=ranks.find(([min])=>points<min);
  const low=Math.min(...series), high=Math.max(low+2,...series);
  const xy=series.map((v,i)=>[56+19*i,144-120*(v-low)/(high-low)]);
  return `<article class="card insight"><h2>${rank[1]} · ${points} баллов</h2>
    ${next?`<progress value="${points-rank[0]}" max="${next[0]-rank[0]}" aria-label="До следующего уровня"></progress>
    <p>До уровня «${next[1]}» осталось ${next[0]-points} баллов</p>`:"Высший уровень"}
    <p class="muted">Каждые 10% освоения карточки дня дают один балл. Если прогресс снижается, баллы тоже снимаются.</p>
    <h3>Знания за 30 дней</h3>
    <svg viewBox="0 0 650 174" role="img" aria-label="Баллы по дням от ${series[0]} до ${points}">
      ${[low,high].map((v,i)=>`<path d="M56 ${144-i*120}h551" stroke="#dedbea"/><text x="0" y="${149-i*120}">${v}</text>`).join("")}
      <polygon points="56,144 ${xy.join(" ")} 607,144" fill="#723cec14"/>
      <polyline points="${xy.join(" ")}" fill="none" stroke="#703eee" stroke-width="3"/>
      ${xy.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#703eee"><title>${dateLabel(dayKey(i-29))} · ${series[i]}</title></circle>
      ${i%7===0?`<text x="${x}" y="169" text-anchor="middle">${dayKey(i-29).slice(5).split("-").reverse().join(".")}</text>`:""}`).join("")}
    </svg></article>
    <article class="card insight"><h2>Активность за год</h2>
    <div class="heat-scroll" dir="rtl"><div class="heat" dir="ltr">
    ${["Пн","","Ср","","Пт","","Вс"].map(d=>"<span>"+d+"</span>").join("")}${cells}</div></div>
    <p class="scale">Карточек за день · 0 ${[0,1,2,3,4].map(n=>`<i data-n="${n}"></i>`).join("")} 20</p></article>`;
}

let interviewTimer;
function shuffled(items) {
  const copy=items.slice();
  for(let i=copy.length-1;i>0;i--) {
    const j=Math.floor(Math.random()*(i+1));
    [copy[i],copy[j]]=[copy[j],copy[i]];
  }
  return copy;
}

function interviewView() {
  clearInterval(interviewTimer);
  const exam=user.exam;
  const frame=body=>main.innerHTML=`<section class="study"><h1>Собеседование</h1>
    <article class="card insight exam">${body}</article></section>`;
  if(!exam) {
    frame(`<h2>Выбери сложность</h2><p>30 случайных вопросов · 60 секунд на каждый. Выбери один ответ. Таймер продолжает идти, даже если закрыть страницу.</p>
      <p class="muted">Разбор появится в конце. Баллы ежедневных карточек не изменятся.</p>
      ${levels.map(l=>`<button class="soft">${l} →</button>`).join("")}`);
    main.querySelectorAll(".exam button").forEach((button,level)=>button.onclick=()=>{
      const items=shuffled(bank.filter(c=>c.level===level)).slice(0,30).map(c=>{
        const pool=shuffled(bank.filter(other=>other.deck===c.deck && other.a!==c.a));
        const options=[c];
        for(const other of pool) {
          if(!options.some(o=>o.a===other.a)) options.push(other);
          if(options.length===4)break;
        }
        return {id:c.id,options:shuffled(options.map(o=>o.id))};
      });
      user.exam={level,items,answers:[],deadline:Date.now()+60000};
      save();
      interviewView();
    });
    return;
  }
  const {items,answers,level}=exam;
  const total=items.length;
  const label=levels[level];
  const before=answers.length;
  while(answers.length<total && Date.now()>=exam.deadline) {
    answers.push(null);
    exam.deadline+=60000;
  }
  if(answers.length!==before)save();
  if(answers.length===total) {
    const errors=items.filter((item,i)=>item.id!==answers[i]);
    const weak=[...new Set(errors.map(item=>byId.get(item.id).deck))];
    frame(`<h2>${label} · ${total-errors.length} из ${total} верно</h2>
      <button class="primary" id="restart">Новое собеседование</button>
      ${weak.length?`<h3>Повтори темы</h3>${weak.map(d=>`<a href="#java/${d.id}">${d.title} →</a>`).join("")}`:"<p>Все ответы верны!</p>"}
      ${errors.map(item=>{
        const c=byId.get(item.id), choice=byId.get(answers[items.indexOf(item)]);
        return `<details><summary>${items.indexOf(item)+1}. ${escapeHTML(c.q)}</summary>${javaSnippet(c)}
        <p>Твой ответ · ${escapeHTML(choice?.a||"Пропуск")}</p><b>Верно · ${escapeHTML(c.a)}</b></details>`;
      }).join("")}`);
    $("#restart").onclick=()=>{delete user.exam;save();interviewView()};
    return;
  }
  const item=items[answers.length], c=byId.get(item.id);
  frame(`<div class="deck-title">${label} · Вопрос ${answers.length+1} / ${total}<b id="seconds"></b></div>
    <h2>${escapeHTML(c.q)}</h2>${javaSnippet(c)}
    ${item.options.map(id=>`<button class="soft">${escapeHTML(byId.get(id).a)}</button>`).join("")}
    <button class="soft">Пропустить →</button>`);
  main.querySelectorAll(".exam button").forEach((b,i)=>b.onclick=()=>{
    if(Date.now()<exam.deadline) {
      answers.push(item.options[i]??null);
      exam.deadline=Date.now()+60000;
      save();
    }
    interviewView();
  });
  function tick() {
    const remaining=Math.ceil((exam.deadline-Date.now())/1000);
    if(remaining<=0)return interviewView();
    $("#seconds").textContent=remaining+" с";
  }
  interviewTimer=setInterval(tick,250);
  tick();
}
