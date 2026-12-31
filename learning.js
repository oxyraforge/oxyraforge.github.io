"use strict";

function javaSnippet(card) {
  return card.code ? `<code class="snippet">${highlightJava(card.code)}</code>` : "";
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
    ${knowledgeRadar(days)}
    <article class="card insight"><h2>Активность за год</h2>
    <div class="heat-scroll" dir="rtl"><div class="heat" dir="ltr">
    ${["Пн","","Ср","","Пт","","Вс"].map(d=>"<span>"+d+"</span>").join("")}${cells}</div></div>
    <p class="scale">Карточек за день · 0 ${[0,1,2,3,4].map(n=>`<i data-n="${n}"></i>`).join("")} 20</p></article>`;
}
