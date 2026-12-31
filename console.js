"use strict";

// Cache only immutable runtime files. Interpreter state never crosses runs.
const pythonBase = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let runtimeFiles;
async function loadRuntimeFiles(signal) {
  if (runtimeFiles) return runtimeFiles;
  const names = ["pyodide.js", "pyodide.asm.js", "pyodide.asm.wasm", "pyodide-lock.json", "python_stdlib.zip"];
  const files = await Promise.all(names.map(async name => {
    const response = await fetch(pythonBase + name, { signal, credentials: "omit" });
    if (!response.ok) throw new Error(name);
    return response.blob();
  }));
  runtimeFiles = Object.fromEntries(names.map((name, i) => [name, files[i]]));
  return runtimeFiles;
}

// The iframe has no same-origin access. Its lifetime and its private port
// belong to a single execution, including all input requests in a loop.
function startPython(request, receive) {
  const frame = document.createElement("iframe");
  frame.hidden = true;
  frame.sandbox = "allow-scripts";
  frame.title = "Среда Python";
  const { port1: port, port2 } = new MessageChannel();
  const controller = new AbortController();
  const launchFailure = "Не удалось запустить Python. Проверь доступ к cdn.jsdelivr.net и попробуй ещё раз.";
  const timeoutMessage = "Превышен лимит выполнения кода (8 секунд). Проверь циклы.";
  let state = "loading";
  let remaining = 8000;
  let started;
  let inputLeft = 128000;
  let timer = setTimeout(() => fail(launchFailure), 90000);
  const lifetime = setTimeout(() => fail("Сессия завершена через 30 минут."), 1800000);

  function close() {
    if (state === "closed") return;
    state = "closed";
    clearTimeout(timer);
    clearTimeout(lifetime);
    controller.abort();
    window.removeEventListener("message", frameError);
    port.close();
    port2.close();
    frame.contentWindow?.postMessage("stop", "*");
    frame.remove();
  }
  function fail(message) {
    if (state === "closed") return;
    close();
    receive({ status: "failed", error: message });
  }
  function frameError(event) {
    if (event.source === frame.contentWindow && event.data === "worker-error") fail(launchFailure);
  }
  function resume() {
    clearTimeout(timer);
    started = performance.now();
    state = "running";
    timer = setTimeout(() => fail(timeoutMessage), remaining);
  }
  function submit(line) {
    if (state !== "waiting") return;
    inputLeft -= (line?.length || 0) + 1;
    if (inputLeft < 0) return fail("Превышен лимит ввода за сеанс.");
    resume();
    // undefined means end of file. An empty string is a valid line.
    port.postMessage(line);
  }

  port.onmessage = ({ data }) => {
    if (state === "closed") return;
    switch (data.status) {
      case "running":
        resume();
        break;
      case "input":
        if (state !== "running") return;
        remaining -= performance.now() - started;
        if (remaining <= 0) return fail(timeoutMessage);
        state = "waiting";
        clearTimeout(timer);
        timer = setTimeout(() => fail("За 10 минут не поступил ответ. Программа остановлена."), 600000);
        break;
      case "output":
        break;
      case "done":
        close();
        break;
      case "failed":
        return fail(state === "loading" ? launchFailure + "\n" + data.error : data.error);
      default:
        return;
    }
    receive(data);
  };
  window.addEventListener("message", frameError);
  frame.onload = async () => {
    try {
      const response = await fetch("python-worker.js?v=2", { signal: controller.signal });
      if (!response.ok) return fail(launchFailure);
      const [source, files] = await Promise.all([response.text(), loadRuntimeFiles(controller.signal)]);
      if (state === "loading") {
        frame.contentWindow.postMessage({ source, request, files, base: pythonBase }, "*", [port2]);
      }
    } catch {
      fail(launchFailure);
    }
  };
  frame.src = "python-frame.html";
  document.body.append(frame);
  return { close, submit };
}
