"use strict";

// One worker per run. Only the private port is connected to the editor.
const runner = String.raw`
import ast, codecs, io, os, sys, tempfile, traceback
from contextlib import contextmanager, redirect_stdout, redirect_stderr
from pyodide.ffi import run_sync

class TerminalInput(io.RawIOBase):
    def __init__(self, request_line):
        self.request_line = request_line
        self.pending = b""
        self.eof = False

    def readable(self):
        return True

    def readinto(self, target):
        if not self.pending and not self.eof:
            # Suspend this Python stack. No re-execution and no polling.
            line = run_sync(self.request_line())
            if line is None:
                self.eof = True
            else:
                self.pending = (line + "\n").encode("utf-8")
        count = min(len(target), len(self.pending))
        target[:count] = self.pending[:count]
        self.pending = self.pending[count:]
        return count

class TerminalOutput(io.RawIOBase):
    def __init__(self, stream, write_chunk):
        self.stream = stream
        self.write_chunk = write_chunk
        self.decoder = codecs.getincrementaldecoder("utf-8")("replace")

    def writable(self):
        return True

    def write(self, data):
        self.write_chunk(self.stream, self.decoder.decode(data))
        return len(data)

@contextmanager
def execution(given, request_line, send, grading):
    result = []
    previous_input = sys.stdin
    previous_dir = os.getcwd()
    output = io.StringIO()
    remaining = 32000

    def write_chunk(stream, text):
        nonlocal remaining
        remaining -= len(text)
        if remaining < 0:
            raise RuntimeError("Вывод больше 32 000 символов. Проверь цикл.")
        if grading:
            output.write(text)
        elif text:
            send(stream, text)

    def writer(stream):
        raw = TerminalOutput(stream, write_chunk)
        return io.TextIOWrapper(raw, encoding="utf-8", write_through=True)

    error = ""
    with tempfile.TemporaryDirectory() as folder:
        try:
            os.chdir(folder)
            if given is None:
                raw = TerminalInput(request_line)
                sys.stdin = io.TextIOWrapper(io.BufferedReader(raw), encoding="utf-8")
            else:
                sys.stdin = io.StringIO(given + ("\n" if given else ""))
            with redirect_stdout(writer("stdout")), redirect_stderr(writer("stderr")):
                yield result
        except SystemExit as exc:
            if exc.code:
                error = str(exc)
        except BaseException as exc:
            error = "".join(traceback.format_exception(
                type(exc), exc, exc.__traceback__.tb_next, limit=-8
            ))[-4000:]
            if isinstance(exc, EOFError) and given is not None:
                error += "Строки ввода закончились. Проверь количество вызовов input()."
        finally:
            sys.stdin = previous_input
            os.chdir(previous_dir)
    result.extend((output.getvalue(), error))

def run_source(source):
    # Compile a script, allowing notebook-style await on Pyodide's running event loop.
    code = compile(source, "main.py", "exec", flags=ast.PyCF_ALLOW_TOP_LEVEL_AWAIT)
    return eval(code, {"__name__": "__main__"})

def interactive(source, request_line, send):
    with execution(None, request_line, send, False) as result:
        pending = run_source(source)
        if pending is not None:
            run_sync(pending)
    return result

async def batch(source, given, send, grading):
    with execution(given, None, send, grading) as result:
        pending = run_source(source)
        if pending is not None:
            await pending
    return result
`;

async function initialize(base, files) {
  // The frame forbids network access. Serve the loader's three data requests
  // from immutable blobs transferred by the parent, then restore native fetch.
  const nativeFetch = self.fetch;
  self.fetch = async url => {
    const file = String(url).slice(base.length);
    if (!String(url).startsWith(base) || !Object.hasOwn(files, file)) throw Error("Unknown runtime file");
    return new Response(files[file]);
  };
  // The pinned Emscripten loader accepts a preallocated memory (64 KiB pages).
  const create = self._createPyodideModule;
  self._createPyodideModule = settings => create({
    ...settings,
    wasmMemory: new WebAssembly.Memory({ initial: 320, maximum: 2048 })
  });
  try {
    const py = await loadPyodide({ indexURL: base, jsglobals: Object.create(null) });
    py.runPython(runner);
    return { interactive: py.globals.get("interactive"), batch: py.globals.get("batch") };
  } finally {
    self.fetch = nativeFetch;
  }
}

self.onmessage = async ({ data: { code, inputs, grading, base, files }, ports: [port] }) => {
  self.onmessage = null;
  const post = message => port.postMessage(message);
  function requestLine() {
    return new Promise(resolve => {
      port.onmessage = ({ data }) => {
        port.onmessage = null;
        resolve(data);
      };
      post({ status: "input" });
    });
  }
  function send(stream, text) {
    post({ status: "output", stream, text });
  }
  try {
    const execute = await initialize(base, files);
    post({ status: "running" });
    const results = [];
    for (const given of inputs) {
      const pair = given === null
        ? await execute.interactive.callPromising(code, requestLine, send)
        : await execute.batch(code, given, send, grading);
      try {
        results.push(pair.toJs());
      } finally {
        pair.destroy();
      }
    }
    post({ status: "done", results });
  } catch (error) {
    post({ status: "failed", error: String(error).slice(-2000) });
  }
};
