"use strict";

function cupView(id) {
  const key = "pystep.cup.v1." + state.active;
  const empty = {notes:[], archive:[], active:null};
  let cup;
  try {
    cup = JSON.parse(localStorage.getItem(key)) || empty;
  } catch {
    $("#warning").hidden = false;
    cup = user.cup || empty;
  }
  const time = stamp => new Date(stamp).toLocaleString("ru-RU", {
    day:"numeric",month:"long",year:"numeric",hour:"2-digit",minute:"2-digit"
  });
  if (id === "archive") {
    main.innerHTML = `<section class="study cup-archive">
      <div class="deck-title"><h1>Архив задач</h1><a href="#cup" class="primary">К стакану ${icon("arrow")}</a></div>
      <p class="lead">Выполнено задач · ${cup.archive.length}</p>
      ${cup.archive.map(item=>`<article class="card">${icon("check")}<div><strong>${escapeHTML(item.text)}</strong><small>${time(item.completed)}</small></div></article>`).join("") ||
        '<div class="card congrats">Здесь появятся выполненные задачи</div>'}
    </section>`;
    return;
  }
  main.innerHTML = `<div class="cup-layout">
    <section class="cup-stage">
      <div class="cup-counter">В стакане · <strong id="amount"></strong></div>
      <canvas width="1080" height="940" aria-label="Стеклянный стакан с записками"></canvas>
      <div id="picked" hidden></div>
      <button class="primary" id="draw">${icon("spark")} Достать записку</button>
    </section>
    <section class="cup-controls">
      <h1>Стакан задач</h1>
      <p class="lead">Запиши дела на бумажках. Стакан выберет одно случайно. Следующую записку можно достать после выполнения задачи.</p>
      <form class="card" id="add-notes">
        <label for="notes">Новые записки</label>
        <textarea id="notes" rows="4" placeholder="Прочитать главу книги&#10;Решить задачу по Java" required></textarea>
        <small>Одна строка — одна задача, до 300 символов.</small>
        <button class="soft">+ Добавить в стакан</button>
      </form>
      <a class="card cup-link" href="#cup/archive">${icon("check")} Архив выполненных <b>${cup.archive.length}</b> ${icon("arrow",18)}</a>
      <div role="status" id="cup-state"></div>
    </section>
  </div>`;
  const canvas=$(".cup-stage canvas"), picked=$("#picked"), draw=$("#draw"), input=$("#notes");
  let busy=false;
  function persist(){
    try {
      localStorage.setItem(key,JSON.stringify(cup));
    } catch {
      user.cup=cup;
      $("#warning").hidden=false;
    }
  }
  function display(motion) {
    busy=true;
    $("#amount").textContent=cup.notes.length;
    draw.disabled=true;
    $("#add-notes button").disabled=true;
    canvas.style.opacity="1";
    picked.hidden=true;
    const visible=cup.notes.slice(-30);
    const start=performance.now();
    function frame(now){
      if(!canvas.isConnected)return;
      const elapsed=matchMedia("(prefers-reduced-motion: reduce)").matches?10000:now-start;
      if(!drawGlass(canvas,visible,motion,elapsed)){
        requestAnimationFrame(frame);
        return;
      }
      busy=false;
      $("#add-notes button").disabled=false;
      draw.disabled=!!cup.active || !cup.notes.length;
      draw.hidden=!!cup.active;
      if(cup.active){
        drawGlass(canvas,visible);
        canvas.style.opacity=".32";
        picked.innerHTML=`<article class="open-paper"><small>ТВОЯ ЗАДАЧА</small><strong>${escapeHTML(cup.active.text)}</strong></article>
          <button class="primary" id="finish">${icon("check")} Выполнил</button>`;
        picked.hidden=false;
        $("#finish").onclick=()=>{
          if(busy||!cup.active)return;
          cup.archive.unshift({...cup.active,completed:Date.now()});
          cup.active=null;
          persist();
          $(".cup-link b").textContent=cup.archive.length;
          $("#cup-state").textContent="Готово! Задача в архиве.";
          display();
        };
      }
    }
    frame(start);
  }
  input.oninput=()=>input.setCustomValidity("");
  $("#add-notes").onsubmit=event=>{
    event.preventDefault();
    if(busy)return;
    const texts=input.value.split("\n").map(s=>s.trim()).filter(Boolean);
    if(!texts.length || texts.some(t=>t.length>300)){
      input.setCustomValidity("Напиши задачу от 1 до 300 символов в каждой непустой строке.");
      input.reportValidity();
      return;
    }
    for(const text of texts)cup.notes.push({text,seed:Math.floor(Math.random()*100000)});
    persist();
    input.value="";
    $("#cup-state").textContent="Добавлено записок: "+texts.length;
    display({kind:"add",count:Math.min(30,texts.length)});
  };
  draw.onclick=()=>{
    if(busy||cup.active||!cup.notes.length)return;
    const index=Math.floor(Math.random()*cup.notes.length);
    const slot=Math.max(0,index-Math.max(0,cup.notes.length-30));
    cup.active=cup.notes.splice(index,1)[0];
    persist();
    $("#cup-state").textContent="";
    display({kind:"pull",seed:cup.active.seed,index:slot});
  };
  display();
}
window.addEventListener("storage",event=>{
  if(location.hash.startsWith("#cup") && event.key==="pystep.cup.v1."+state.active) render();
});
