"use strict";

function applyTheme(dark) {
  document.documentElement.classList.toggle("dark",dark);
  document.querySelector('meta[name="theme-color"]').content=dark?"#121b20":"#ffffff";
  const button=document.querySelector("#theme");
  if(!button)return;
  button.textContent=dark?"☀":"☾";
  button.title=dark?"Светлая тема":"Тёмная тема";
  button.setAttribute("aria-label",button.title);
}
function storedTheme(){
  try{return localStorage.getItem("pystep.theme")==="dark"}catch{return false}
}
applyTheme(storedTheme());
document.addEventListener("DOMContentLoaded",()=>{
  applyTheme(storedTheme());
  document.querySelector("#theme").onclick=()=>{
    const dark=!document.documentElement.classList.contains("dark");
    applyTheme(dark);
    try{localStorage.setItem("pystep.theme",dark?"dark":"light")}catch{}
  };
});

const topicSymbols={
  intro:"rocket",basics:"code",types:"T",syntax:"{}",flow:"branch",arrays:"[]",methods:"f()",oop:"box",models:"layers",
  generics:"<T>",patterns:"?",functions:"λ",design:"bulb",exceptions:"!",collections:"list",sorting:"⇅",io:"⇄",files:"file",
  regex:".*",threads:"⑂",locks:"lock",async:"clock",streams:"≋",pipeline:"→",modules:"layers",math:"calculator",jar:"box",
  reflection:"search",annotations:"@",native:"JNI",spring:"leaf",core:"IoC",boot:"power",mvc:"MVC",data:"db",tx:"TX",aop:"AOP",
  testing:"check",security:"lock",jvm:"JVM",hibernate:"H",sql:"db",algo:"O()",patternsplus:"layers",micro:"branch",
  messaging:"MQ",containers:"box",build:"tools",junit:"check",git:"branch",redis:"layers",http:"web",output:"terminal",bugs:"!"
};
const topicPaths={
  leaf:"M4 20Q7 14 16 9M6 17C0 5 15 7 20 3Q22 21 6 17Z",
  power:"M12 2v10M6 5a9 9 0 1 0 12 0",
  lock:"M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3M12 14v3",
  db:"M3 6a9 4 0 1 0 18 0a9 4 0 1 0-18 0v12a9 4 0 0 0 18 0V6M3 12a9 4 0 0 0 18 0",
  tools:"M4 21l-1-3 9-9A6 6 0 0 1 19 2l-4 4 3 3 4-4a6 6 0 0 1-7 7L6 21Z",
  web:"M2 12a10 10 0 1 0 20 0a10 10 0 1 0-20 0h20M12 2q-9 10 0 20q9-10 0-20"
};
function topicIcon(deck){
  const symbol=topicSymbols[deck.id]||deck.icon;
  const shape=topicPaths[symbol]?`<svg viewBox="0 0 24 24" width="19" height="19" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"><path d="${topicPaths[symbol]}"/></svg>`:
    icons[symbol]?icon(symbol,19):escapeHTML(symbol);
  return `<span aria-hidden="true" class="tech ${springDecks.has(deck)?"spring":additional.includes(deck)?"backend":""}">${shape}</span>`;
}

function highlightJava(source){
  const token=/\/\/[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|@[\w.]+|\b(?:0x[\da-fA-F]+|\d+(?:\.\d+)?)[lLfFdD]?\b|[a-zA-Z_$][\w$]*/g;
  const keywords=/^(abstract|assert|boolean|break|byte|case|catch|char|class|const|continue|default|do|double|else|enum|extends|false|final|finally|float|for|if|implements|import|instanceof|int|interface|long|module|native|new|null|package|private|protected|public|record|requires|return|sealed|short|static|super|switch|synchronized|this|throw|throws|transient|true|try|var|void|volatile|while|yield)$/;
  let html="",end=0;
  for(const match of source.matchAll(token)){
    const word=match[0];
    html+=escapeHTML(source.slice(end,match.index));
    end=match.index+word.length;
    const type=word.startsWith("/")?"comment":/^['"]/.test(word)?"string":keywords.test(word)?"keyword":
      /^[0-9@]/.test(word)?"literal":/^[A-Z]/.test(word)?"type":/^\s*\(/.test(source.slice(end))?"call":"";
    html+=type?`<span class="tok-${type}">${escapeHTML(word)}</span>`:escapeHTML(word);
  }
  return html+escapeHTML(source.slice(end));
}

function knowledgeRadar(days){
  const axes=[
    ["Основы","intro basics types syntax flow arrays methods math"],
    ["ООП","oop models generics patterns functions design"],
    ["Коллекции","collections sorting streams pipeline"],
    ["Потоки","threads locks async"],
    ["Spring","spring core boot mvc data tx aop testing security"],
    ["Ввод и вывод","io files regex exceptions"],
    ["Платформа","modules jar reflection annotations native"],
    ["Код","output bugs"]
  ];
  const scores=mastery(days);
  const values=axes.map(([,ids])=>{
    const pool=bank.filter(c=>ids.split(" ").includes(c.deck.id));
    return pool.reduce((sum,c)=>sum+(scores[c.id]||0),0)/pool.length;
  });
  const point=(i,r)=>[180+r*Math.sin(i*Math.PI/4),150-r*Math.cos(i*Math.PI/4)];
  const polygon=r=>axes.map((_,i)=>point(i,r)).join(" ");
  const pct=v=>Number(v.toFixed(2)).toLocaleString("ru-RU")+"%";
  return `<article class="card insight"><h2>Радар знаний</h2>
    <p class="muted">Средний прогресс карточек из ежедневной программы. Каждое кольцо — 25%.</p>
    <div class="radar"><svg viewBox="0 0 360 300" role="img" aria-label="Освоение восьми направлений Java">
    ${[25,50,75,100].map(r=>`<polygon points="${polygon(r)}" fill="none" stroke="var(--grid)"/>`).join("")}
    ${axes.map(([label],i)=>{const [x,y]=point(i,128);return `<path d="M180 150L${point(i,100)}" stroke="var(--grid)"/><text x="${x}" y="${y+4}" text-anchor="middle">${label}</text>`}).join("")}
    <polygon points="${values.map((v,i)=>point(i,v)).join(" ")}" fill="#31bb9340" stroke="currentColor" stroke-width="2"/>
    ${values.map((v,i)=>{const [x,y]=point(i,v);return `<circle cx="${x}" cy="${y}" r="3" fill="currentColor"><title>${axes[i][0]} · ${pct(v)}</title></circle>`}).join("")}</svg>
    <div>${axes.map(([label],i)=>`<p>${label}<b>${pct(values[i])}</b></p>`).join("")}</div></div></article>`;
}
