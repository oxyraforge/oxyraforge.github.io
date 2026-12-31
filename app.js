"use strict";

const $ = selector => document.querySelector(selector);
const main = $("main");
const dialog = $("dialog");
const escapeHTML = value => String(value).replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;").replaceAll('"', "&quot;");
const rich = text => escapeHTML(text).replace(/`([^`]+)`/g, "<code>$1</code>");
const icons = {
  book: '<path d="M12 6Q8 3 2 5v15q6-2 10 1 4-3 10-1V5q-6-2-10 1v15"/>',
  code: '<path d="m7 7-5 5 5 5m10-10 5 5-5 5M14 4l-4 16"/>',
  terminal: '<rect x="2" y="3" width="20" height="18" rx="3"/><path d="m6 8 4 4-4 4m7 0h5"/>',
  user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 7 0 0 1 16 0"/>',
  down: '<path d="m6 9 6 6 6-6"/>',
  arrow: '<path d="M4 12h16m-7-7 7 7-7 7"/>',
  back: '<path d="M20 12H4m7-7-7 7 7 7"/>',
  check: '<path d="m4 12 5 5L20 6"/>',
  level: '<path stroke-width="3.5" d="M4 20v-4m7 4v-9m7 9V5"/>',
  rocket: '<path d="M8 16c1-5 6-14 14-14 0 8-9 13-14 14ZM8 14l-2-3-4-.5 4-4 6 .5m-2 9 3 2 .5 4 4-4-.5-6M6 17c-3 0-3 2-4 5 3-1 5-1 5-4"/><circle cx="16" cy="8" r="1.5"/>',
  calculator: '<rect x="4" y="2" height="20" width="16" rx="3"/><path d="M8 7h8m-8 5h.2m3.8 0h.2m3.8 0h.2M8 17h.2m3.8 0h.2m3.8 0h.2"/>',
  branch: '<circle cx="6" cy="5" r="3"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="19" r="3"/><path d="M6 8v8c0-6 12 0 12-7"/>',
  repeat: '<path d="m15 2 4 4-4 4M3 11V9a3 3 0 0 1 3-3h13m-10 8-4 4 4 4m12-9v2a3 3 0 0 1-3 3H5"/>',
  text: '<path d="M3 8V4h18v4m-9-4v16m-4 0h8"/>',
  list: '<path d="M8 6h13M8 12h13M8 18h13M3 6h.5M3 12h.5M3 18h.5"/>',
  layers: '<path d="m2 7 10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5"/>',
  file: '<path d="M5 2h10l5 5v15H5zM14 2v6h6M9 12h7m-7 4h7"/>',
  spark: '<path d="M10 4Q10 13 2 13q8 0 8 9 0-9 8-9-8 0-8-9Zm9-2v6m-3-3h6"/>',
  box: '<path d="m12 2 9 5v10l-9 5-9-5V7zM3 7l9 5 9-5M12 12v10m-5-17 9 5"/>',
  trophy: '<path d="M6 3h12v5c0 10-12 10-12 0ZM6 5H2q0 7 5 7m11-7h4q0 7-5 7m-5 3v5m-5 1h10"/>',
  clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
  play: '<path d="m7 4 12 8-12 8z"/>',
  undo: '<path d="M3 4v6h6M3 10a9 9 0 1 1 2 8"/>',
  search: '<circle cx="10" cy="10" r="7"/><path d="m15 15 6 6"/>',
  bulb: '<path d="M9 17c0-4-4-4-4-9a7 7 0 0 1 14 0c0 5-4 5-4 9zM10 21h4"/>',
  flag: '<path d="M5 22V3c6-4 9 4 16 0v11c-7 4-10-4-16 0"/>'
};
function icon(name, size = 20) {
  return `<svg aria-hidden="true" width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${icons[name]}</svg>`;
}

// Keep module numbers stable: progress, drafts and links use the same IDs.
const sections = [
  {
    id: 1, title: "Основы Python", heading: "Python с нуля", level: "Для начинающих",
    intro: "Изучай Python шаг за шагом, решай задачи и создавай свои первые проекты прямо в браузере.",
    chapters: course, offset: 0, icon: "book", image: "steps.svg"
  },
  {
    id: 2, title: "Продвинутый Python", heading: "Продвинутый Python", level: "Продвинутый уровень",
    intro: "Проектируй классы, запускай корутины и управляй задачами в asyncio. Научись проверять код тестами.",
    chapters: advanced, offset: 12, icon: "layers", image: "advanced.svg"
  }
];
for (const section of sections) {
  section.lessons = section.chapters.flatMap((chapter, i) => {
    const number = section.offset + i + 1;
    return chapter.lessons.map((lesson, j) => ({
      ...lesson, chapter, number, sectionId: section.id, id: `${number}.${j+1}`,
      project: chapter === section.chapters.at(-1)
    }));
  });
}
const lessons = sections.flatMap(s => s.lessons);
const profileKey = "pystep.profiles.v1";
function loadProfiles() {
  try {
    const saved = JSON.parse(localStorage.getItem(profileKey));
    if (saved?.users?.[saved.active]) return saved;
  } catch {
    $("#warning").hidden = false;
  }
  return { active: 0, users: [{ name: "Гость", done: [], read: [], drafts: {} }] };
}
const state = loadProfiles();
let user = state.users[state.active];
function save() {
  try {
    localStorage.setItem(profileKey, JSON.stringify(state));
  } catch {
    $("#warning").hidden = false;
  }
}
function selectUser(index) {
  terminate();
  state.active = index;
  user = state.users[index];
  save();
  dialog.close();
  render();
}
$("#profile").onclick = () => {
  $("#users").innerHTML = state.users.map((u, i) => `<button type="button" data-user="${i}">${escapeHTML(u.name)}${i === state.active ? icon("check") : ""}</button>`).join("");
  $("#transfer").hidden = state.active !== 0 || !(user.done.length || user.read.length || Object.keys(user.drafts).length || user.java);
  $("dialog form").reset();
  $("#username").setCustomValidity("");
  dialog.showModal();
};
$("#users").onclick = event => {
  const target = event.target.closest("button");
  if (target) selectUser(Number(target.dataset.user));
};
$("#close").onclick = () => dialog.close();
$("#username").oninput = event => event.target.setCustomValidity("");
$("dialog form").onsubmit = event => {
  event.preventDefault();
  const field = $("#username");
  const name = field.value.trim();
  if (!name || state.users.some(u => u.name.toLowerCase() === name.toLowerCase())) {
    field.setCustomValidity("Введи другое имя. Это имя пустое или уже занято.");
    return field.reportValidity();
  }
  const transfer = !$("#transfer").hidden && $("#transfer input").checked;
  const entry = transfer ? structuredClone(user) : { done: [], read: [], drafts: {} };
  state.users.push({ ...entry, name });
  selectUser(state.users.length - 1);
};

const solved = l => user.done.includes(l.id);
const studied = l => user.read.includes(l.id);
const amount = (items, test) => items.filter(test).length;
const href = (l, mode = "lesson") => "#" + mode + "/" + l.id;
const badge = chapter => `<span class="badge ${chapter.color}">${icon(chapter.icon, 26)}</span>`;

function lessonRow(l, mode) {
  const done = solved(l);
  const minutes = l.project ? 25 : 5 + Math.floor((l.number - 1) / 2) * 2;
  return `<a class="lesson-row ${done ? "done" : ""}" href="${href(l, mode)}">
    <span class="status">${done ? icon("check", 14) : ""}</span>
    <span class="num">${l.id}</span><span class="row-title">${escapeHTML(l.title)}</span>
    <small>${studied(l) && !done ? icon("book", 16) : ""}${icon("clock", 16)} ${minutes} мин</small>
  </a>`;
}

function sectionLinks(active) {
  return `<div class="sections" role="navigation" aria-label="Разделы курса">
    ${sections.map(s => `<a href="#course/${s.id}" ${s === active ? 'aria-current="page"' : ""}>
      <span class="section-icon">${icon(s.icon, 24)}</span>
      <span><small>Раздел ${s.id}</small><strong>${s.title}</strong></span>
      <span class="section-count">${amount(s.lessons, solved)} / ${s.lessons.length}</span>
    </a>`).join("")}
  </div>`;
}

function courseView(section) {
  const { chapters, lessons, offset } = section;
  const projects = lessons.filter(l => l.project);
  const last = user.history?.[section.id] || user.last;
  const following = sections.find(s => s.id === section.id + 1);
  const next = lessons.find(l => !solved(l));
  const finished = amount(lessons, solved);
  const percent = Math.round(finished / lessons.length * 100);
  const started = finished || lessons.some(l => studied(l) || l.id === last);
  const resume = lessons.find(l => l.id === last && !solved(l)) || next;
  main.innerHTML = `
    ${sectionLinks(section)}
    <section class="hero section-${section.id}">
      <div>
        <span class="pill">${icon("level", 16)} ${section.level}</span>
        <h1>${section.heading}</h1>
        <p>${section.intro}</p>
        <a class="primary" href="${resume ? href(resume) : following ? `#course/${following.id}` : `#practice/${section.id}`}">${!next ? (following ? "Перейти ко второму разделу" : "Повторить задачи") : started ? "Продолжить обучение" : "Начать обучение"} ${icon("arrow", 21)}</a>
      </div>
      <img src="${section.image}" alt="" width="470" height="320">
    </section>
    <div class="dashboard">
      <section>
        <div class="syllabus"><h2>Программа раздела</h2><span>${chapters.length} модулей <b>·</b> ${lessons.length} уроков</span></div>
        ${chapters.map((c, i) => {
          const items = lessons.filter(l => l.chapter === c);
          return `<details class="module card" id="module-${offset+i+1}" ${(resume || lessons[0]).chapter === c ? "open" : ""}>
            <summary>${badge(c)}
              <span><span class="eyebrow">Модуль ${offset+i+1}</span><strong>${c.name}</strong></span>
              <span class="count">${amount(items, solved)} / ${items.length}</span>${icon("down")}
            </summary>
            <div class="rows">${items.map(l => lessonRow(l, "lesson")).join("")}</div>
          </details>`;
        }).join("")}
      </section>
      <aside class="card progress">
        <h2>Мой прогресс ${icon("trophy", 25)}</h2>
        <div class="meter"><progress value="${finished}" max="${lessons.length}" aria-label="Прогресс раздела"></progress><strong>${percent}%</strong></div>
        ${[
          ["book", "Изучено тем", amount(lessons, studied), lessons.length],
          ["code", "Решено задач", finished, lessons.length],
          ["flag", "Готово проектов", amount(projects, solved), projects.length]
        ].map(([symbol, text, count, total]) => `<div class="stat">${icon(symbol)}${text}<strong>${count} <span>/ ${total}</span></strong></div>`).join("")}
        ${!next ? "<p>Раздел пройден! Все задачи решены.</p>" : ""}
      </aside>
    </div>`;
}

function practiceView(sectionId) {
  main.innerHTML = `<h1>Практика</h1><p class="lead">В двух разделах ${lessons.length} задач с тестами, подсказками и решениями. Выбирай любую.</p>
    <div class="filters">
      <label class="search">${icon("search")}<input type="search" aria-label="Поиск задач" placeholder="Поиск по задачам"></label>
      <select aria-label="Раздел или модуль">
        <option value="">Все разделы</option>
        ${sections.map(s => `<option value="section-${s.id}" ${String(s.id) === sectionId ? "selected" : ""}>Раздел ${s.id} · ${s.title}</option>`).join("")}
        ${sections.map(s => `<optgroup label="Раздел ${s.id} · ${s.title}">
          ${s.chapters.map((c, i) => `<option value="${s.offset+i+1}">${s.offset+i+1}. ${c.name}</option>`).join("")}
        </optgroup>`).join("")}
      </select>
      <label><input id="incomplete" type="checkbox"> Только нерешённые</label>
    </div>
    <div id="results"></div>`;
  function filter() {
    const query = $(".search input").value.trim().toLowerCase();
    const module = $(".filters select").value;
    const pending = $("#incomplete").checked;
    $("#results").innerHTML = sections.map(section => {
      const blocks = section.chapters.map((c, i) => {
        const number = section.offset + i + 1;
        if (module && module !== "section-" + section.id && module !== String(number)) return "";
        const items = section.lessons.filter(l => l.chapter === c && (!pending || !solved(l)) &&
          [l.title, l.task, c.name, l.id, l.body].join(" ").toLowerCase().includes(query));
        return items.length ? `<section class="card module"><h2>${badge(c)}${number}. ${c.name}</h2>
          <div class="rows">${items.map(l => lessonRow(l, "task")).join("")}</div></section>` : "";
      }).join("");
      return blocks ? `<h2 class="practice-section">Раздел ${section.id} · ${section.title}</h2>${blocks}` : "";
    }).join("") || "<p>Задач не найдено. Попробуй изменить фильтры.</p>";
  }
  $(".filters").oninput = filter;
  filter();
}

function snippet(text) {
  return `<pre>${escapeHTML(text)}</pre>`;
}
function theory(l) {
  return `<div class="theory">
    ${l.body.split("\n").map(p => `<p>${rich(p)}</p>`).join("")}
    <h3>Пример</h3>${snippet(l.example)}
    <h3>Результат</h3>${snippet(l.output)}
    <div class="note">${icon("bulb")}<span>${rich(l.note)}</span></div>
    <a class="primary" id="read" href="${href(l, "task")}">К заданию ${icon("arrow")}</a>
  </div>`;
}
function task(l) {
  const [input, expected] = l.tests[0];
  return `<div class="assignment">
    <p>${rich(l.task)}</p>
    ${l.sectionId === 2 ? '<p class="muted">Замени многоточия в редакторе своим кодом.</p>' : ""}
    ${input ? "<h3>Пример ввода</h3>" + snippet(input) : ""}
    <h3>Ожидаемый вывод</h3>${snippet(expected)}
    <details><summary>${icon("bulb")} Подсказка ${icon("down")}</summary><p>${rich(l.hint)}</p></details>
    <details><summary>${icon("code")} Показать решение ${icon("down")}</summary>${snippet(l.answer)}</details>
    <p class="muted">При запуске отвечай в консоли или включи предварительный ввод. «Проверить» сравнивает вывод с ответами для ${l.tests.length === 1 ? "одного примера" : "нескольких примеров"}.</p>
  </div>`;
}
function markRead(l) {
  if (!studied(l)) user.read.push(l.id);
  save();
}

function lessonView(l, isTask) {
  user.history ??= { 1: user.last };
  user.last = l.id;
  user.section = l.sectionId;
  user.history[l.sectionId] = l.id;
  save();
  const index = lessons.indexOf(l);
  const next = lessons[index + 1];
  main.innerHTML = `
    <div class="crumb"><a href="#course/${l.sectionId}" id="toc">${icon("back", 18)} Раздел ${l.sectionId}</a> / <span>Модуль ${l.number} · ${l.chapter.name}</span></div>
    <div class="lesson-heading"><h1>${l.id} ${escapeHTML(l.title)}</h1>
      <span class="complete" ${solved(l) ? "" : "hidden"}>${icon("check")} Решено</span>
    </div>
    <div class="workspace">
      <article class="card">
        <div class="tabs">
          <a class="${!isTask ? "current" : ""}" href="${href(l)}">${icon("book")}Теория</a>
          <a class="${isTask ? "current" : ""}" href="${href(l,"task")}">${icon("code")}${l.project ? "Проект" : "Задание"}</a>
        </div>
        ${isTask ? task(l) : theory(l)}
      </article>
      <div id="editor"></div>
    </div>
    <div class="pagination">
      ${index ? `<a href="${href(lessons[index - 1])}">${icon("back")}Предыдущий урок</a>` : ""}
      <a href="${next ? href(next) : `#course/${l.sectionId}`}">${!next ? "К программе" : next.sectionId === l.sectionId ? "Следующий урок" : "Начать раздел 2"} ${icon("arrow")}</a>
    </div>`;
  if (!isTask) {
    $("#read").onclick = $(".tabs a:last-child").onclick = () => markRead(l);
  }
  editor(l, isTask);
}

let execution;
function terminate() {
  execution?.close();
  execution = null;
}
window.addEventListener("pagehide", terminate);
window.addEventListener("pageshow", event => { if (event.persisted) render(); });

function editor(l, isTask) {
  const example = l && !isTask;
  const key = example ? "example-" + l.id : l?.id || "sandbox";
  const initial = example ? l.example : isTask ? l.starter || "" : 'print("Привет, мир!")';
  const initialInput = example ? l.exampleInput || "" : l?.tests[0][0] || "";
  const draft = user.drafts[key];
  $("#editor").innerHTML = `
    <section class="card ide">
      <div class="code-top"><span>${icon("terminal")} ${example ? "Пример" : "main.py"}</span><button id="reset" title="Вернуть исходный код">${icon("undo", 16)} Сбросить</button></div>
      <div class="code-area">
        <pre id="numbers" aria-hidden="true"></pre>
        <textarea id="code" spellcheck="false" autocapitalize="off" autocomplete="off" autocorrect="off" wrap="off" aria-label="Код Python" placeholder="# Напиши свой код здесь"></textarea>
      </div>
      <div class="tools">
        <div class="input-mode">
          <label><input id="batch" type="checkbox"> Ввести данные заранее</label>
          <div id="preset" hidden>
            <label for="stdin">Ввод <span>по строке на каждый input()</span></label>
            <textarea id="stdin" rows="2" placeholder="Данные для программы" spellcheck="false"></textarea>
          </div>
          <small id="compat" hidden>Для интерактивного ввода нужен браузер с поддержкой WebAssembly JSPI. В этом браузере доступен предварительный ввод.</small>
        </div>
        <div class="actions">
          <button id="run" class="${isTask ? "soft" : "primary"}" title="Ctrl + Enter">${icon("play", 18)} Запустить</button>
          ${isTask ? `<button class="primary" id="check">${icon("check", 19)} Проверить</button>` : ""}
          ${example ? `<a id="open-task" href="${href(l, "task")}">К заданию ${icon("arrow", 18)}</a>` : ""}
          <button id="stop" hidden>Остановить</button>
        </div>
        <div class="console-title"><h3>Консоль</h3><span id="run-state" role="status"></span></div>
        <div id="terminal">
          <pre id="stdout" role="log" aria-label="Вывод программы">Здесь появится результат</pre>
          <form id="console-input" hidden autocomplete="off">
            <span aria-hidden="true">›</span>
            <input id="answer" aria-label="Ввод в консоли" placeholder="Введи ответ" spellcheck="false" autocapitalize="off" maxlength="4096" enterkeyhint="send">
            <button type="submit" class="primary" title="Отправить ответ (Enter)" aria-label="Отправить ответ">Enter ↵</button>
            <button type="button" id="eof" title="Завершить ввод (Ctrl+D)" aria-label="Конец ввода">EOF</button>
          </form>
        </div>
        <small>Python загружается при первом запуске. При запросе данных введи ответ и нажми Enter. Кнопка EOF завершает поток ввода.</small>
      </div>
    </section>`;
  if (example) $("#open-task").onclick = () => markRead(l);
  const code = $("#code");
  const input = $("#stdin");
  const out = $("#stdout");
  const batch = $("#batch");
  const promptForm = $("#console-input");
  const answer = $("#answer");
  const stateLabel = $("#run-state");
  const interactive = typeof WebAssembly.Suspending === "function" && typeof WebAssembly.promising === "function";
  let scrollPending = false;
  batch.checked = !interactive || Boolean(draft?.batch);
  batch.disabled = !interactive;
  $("#compat").hidden = interactive;
  if (!interactive) $(".tools > small").textContent = "Python загружается при первом запуске.";
  $("#preset").hidden = !batch.checked;
  batch.onchange = () => {
    $("#preset").hidden = !batch.checked;
    update();
  };
  const lines = $("#numbers");
  const run = $("#run");
  const check = $("#check");
  const stop = $("#stop");
  code.value = draft?.code ?? initial;
  input.value = draft?.input ?? initialInput;
  function numberLines() {
    lines.textContent = Array.from({length: code.value.split("\n").length}, (_, i) => i + 1).join("\n");
    lines.scrollTop = code.scrollTop;
  }
  numberLines();
  code.onscroll = () => { lines.scrollTop = code.scrollTop; };
  function update() {
    numberLines();
    user.drafts[key] = { code: code.value, input: input.value, batch: batch.checked };
    save();
  }
  code.oninput = input.oninput = update;
  code.onkeydown = event => {
    if (event.key === "Enter" && (event.ctrlKey || event.metaKey)) {
      event.preventDefault();
      run.click();
    } else if ((event.key === "Tab" && !event.shiftKey) || (event.key === "Enter" && !event.isComposing)) {
      const row = code.value.slice(0, code.selectionStart).split("\n").pop();
      const indent = row.match(/^ */)[0] + (row.trimEnd().endsWith(":") ? "    " : "");
      const insert = event.key === "Tab" ? "    " : "\n" + indent;
      event.preventDefault();
      // Use native editing when possible to keep the browser undo history.
      if (!document.execCommand("insertText", false, insert)) {
        code.setRangeText(insert, code.selectionStart, code.selectionEnd, "end");
      }
      update();
    }
  };
  $("#reset").onclick = () => {
    if (!confirm("Вернуть начальный код и ввод? Текущий черновик будет заменён.")) return;
    code.value = initial;
    input.value = initialInput;
    update();
    activity();
    display("Здесь появится результат");
  };

  function display(text, kind = "") {
    out.textContent = text;
    out.className = kind;
    out.scrollTop = 0;
  }
  function append(text, stream) {
    if (!text) return;
    let last = out.lastElementChild;
    if (!last || last.className !== stream) {
      last = document.createElement("span");
      last.className = stream;
      out.append(last);
    }
    if (last.lastChild) last.lastChild.appendData(text);
    else last.textContent = text;
    if (!scrollPending) {
      scrollPending = true;
      requestAnimationFrame(() => {
        out.scrollTop = out.scrollHeight;
        scrollPending = false;
      });
    }
  }
  function activity(text = "") {
    stateLabel.textContent = text;
    stateLabel.classList.toggle("waiting", !promptForm.hidden);
  }
  function toggle(running) {
    run.hidden = running;
    if (check) check.hidden = running;
    stop.hidden = !running;
    code.readOnly = input.readOnly = $("#reset").disabled = running;
    batch.disabled = running || !interactive;
    promptForm.hidden = true;
    answer.value = "";
  }
  function abort(text) {
    terminate();
    toggle(false);
    activity("Остановлено");
    if (out.className === "result") append("\n" + text, "stderr");
    else display(text, "error");
  }

  function submitLine(value) {
    if (promptForm.hidden || !execution) return;
    promptForm.hidden = true;
    append(value === undefined ? "^D\n" : value + "\n", "echo");
    answer.value = "";
    activity("Выполняется");
    execution.submit(value);
  }
  promptForm.onsubmit = event => {
    event.preventDefault();
    submitLine(answer.value);
  };
  $("#eof").onclick = () => submitLine(undefined);
  answer.onkeydown = event => {
    if (event.ctrlKey && event.key.toLowerCase() === "d" && answer.value === "") {
      event.preventDefault();
      submitLine(undefined);
    }
  };
  function grade(results) {
    let passed = 0;
    for (const [i, [actual, error]] of results.entries()) {
      const [given, expected] = l.tests[i];
      if (error || actual.trimEnd() !== expected) {
        const sample = given ? "\nВвод\n" + given + "\n" : "";
        display(`Тест ${i+1} из ${results.length} не пройден.\n${sample}\n` +
          (error || `Ожидалось\n${expected}\n\nПолучено\n${actual || "(нет вывода)"}`), "error");
        return;
      }
      passed++;
    }
    if (!solved(l)) user.done.push(l.id);
    markRead(l);
    $(".complete").hidden = false;
    display(`Верно! Пройдено тестов: ${passed} из ${l.tests.length}.\nПрогресс сохранён.`, "success");
  }
  function execute(grading) {
    if (execution) return;
    const inputs = grading ? l.tests.map(t => t[0]) : [batch.checked ? input.value : null];
    if (code.value.length > 128000 || inputs.some(text => text?.length > 128000)) {
      return display("Код и ввод ограничены 128 000 символов каждый.", "error");
    }
    display("Загружаем Python… Первый запуск может занять минуту.");
    activity("Запуск");
    toggle(true);
    execution = startPython({ code: code.value, inputs, grading }, data => {
      switch (data.status) {
        case "running":
          display("", "result");
          activity(grading ? "Проверка" : "Выполняется");
          break;
        case "output":
          append(data.text, data.stream);
          break;
        case "input":
          promptForm.hidden = false;
          activity("Ожидание ввода");
          answer.focus({ preventScroll: true });
          promptForm.scrollIntoView({ block: "nearest" });
          break;
        case "failed":
          abort(data.error);
          break;
        case "done": {
          execution = null;
          toggle(false);
          activity();
          if (grading) return grade(data.results);
          const [, error] = data.results[0];
          if (error) append(error, "stderr");
          if (!out.textContent) display("Программа завершилась без вывода.");
          activity(error ? "Ошибка" : "Завершено");
          break;
        }
      }
    });
  }
  run.onclick = () => execute(false);
  if (check) check.onclick = () => execute(true);
  stop.onclick = () => abort("Выполнение остановлено.");
}

for (const link of document.querySelectorAll("nav a")) link.insertAdjacentHTML("afterbegin", icon(link.dataset.icon));
const pythonNav = $("nav").innerHTML;
let pythonRoute = "#course";
let javaRoute = "#java/daily";
try {
  pythonRoute = sessionStorage.getItem("pystep.pythonRoute") || pythonRoute;
  javaRoute = sessionStorage.getItem("pystep.javaRoute") || javaRoute;
} catch { /* Navigation still works in memory. */ }
$("#language").onchange = event => {
  location.hash = {java: javaRoute, python: pythonRoute, cup: "#cup"}[event.target.value];
};
function render() {
  clearInterval(interviewTimer);
  terminate();
  const [route, id] = location.hash.slice(1).split("/");
  const l = lessons.find(item => item.id === id);
  const page = l && ["lesson", "task"].includes(route) ? route :
    ["practice", "sandbox"].includes(route) ? route : "course";
  const cup = route === "cup";
  const java = route === "java";
  if (java) javaRoute = location.hash;
  else if (!cup) pythonRoute = location.hash || "#course";
  try {
    sessionStorage.setItem(java ? "pystep.javaRoute" : "pystep.pythonRoute", java ? javaRoute : pythonRoute);
  } catch { /* Storage may be disabled. */ }
  $("#language").value = cup ? "cup" : java ? "java" : "python";
  $(".brand").href = cup ? "#cup" : java ? "#java/daily" : "#course";
  $("nav").innerHTML = cup ? `<a href="#cup">${icon("layers")}Стакан задач</a><a href="#cup/archive">${icon("check")}Архив</a>` : java ? javaTabs.map(d => `<a href="#java/${d.id}">${icon(d.icon)}${d.title}</a>`).join("") : pythonNav;
  const tab = cup ? (id==="archive" ? "cup/archive" : "cup") : java ? "java/" + (!id || id === "daily" ? "daily" : ["progress","interview"].includes(id) ? id : "all") : { lesson: "course", task: "practice" }[page] || page;
  for (const a of document.querySelectorAll("nav a")) {
    if (a.hash === "#" + tab) a.setAttribute("aria-current", "page");
    else a.removeAttribute("aria-current");
  }
  $("#profile").innerHTML = `<span class="avatar">${state.active === 0 ? icon("user") : escapeHTML(Array.from(user.name)[0].toUpperCase())}</span><span>${escapeHTML(user.name)}</span>${icon("down", 16)}`;
  if (cup) cupView(id);
  else if (java) javaView(id);
  else if (page === "practice") practiceView(id);
  else if (page === "sandbox") {
    main.innerHTML = '<div class="sandbox"><h1>Песочница</h1><p class="lead">Экспериментируй с Python. Черновик сохраняется в текущем профиле.</p><div id="editor"></div></div>';
    editor();
  } else if (page === "course") {
    const section = sections.find(s => s.id === Number(id || user.section)) || sections[0];
    if (user.section !== section.id) {
      user.section = section.id;
      save();
    }
    courseView(section);
  }
  else lessonView(l, page === "task");
  document.title = $("main h1").textContent + " — PyStep";
  main.focus({preventScroll: true});
  window.scrollTo(0, 0);
}
// Navigation is rebuilt when switching languages.
window.addEventListener("hashchange", render);
render();
