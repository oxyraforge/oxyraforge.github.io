// Python runs outside the UI thread. The page can terminate this worker even during a loop.
const base = "https://cdn.jsdelivr.net/pyodide/v0.27.7/full/";
let runtime;

const runner = `
import io, os, sys, tempfile, traceback
from contextlib import redirect_stdout, redirect_stderr

class Console(io.StringIO):
    def write(self, text):
        if self.tell() + len(text) > 32000:
            raise RuntimeError("Вывод больше 32 000 символов. Проверь цикл.")
        return super().write(text)

def execute(source, given):
    previous_input = sys.stdin
    previous_dir = os.getcwd()
    output = Console()
    error = ""
    space = {"__name__": "__main__"}
    with tempfile.TemporaryDirectory() as folder:
        try:
            os.chdir(folder)
            sys.stdin = io.StringIO(given + ("\\n" if given else ""))
            with redirect_stdout(output), redirect_stderr(output):
                exec(compile(source, "main.py", "exec"), space)
        except SystemExit as exc:
            if exc.code:
                error = str(exc)
        except BaseException as exc:
            error = "".join(traceback.format_exception(
                type(exc), exc, exc.__traceback__.tb_next, limit=-8
            ))[-4000:]
            if isinstance(exc, EOFError):
                error += "Добавь в поле «Ввод» по строке для каждого input()."
        finally:
            sys.stdin = previous_input
            os.chdir(previous_dir)
    return output.getvalue(), error
`;

async function initialize() {
  importScripts(base + "pyodide.js");
  const py = await loadPyodide({ indexURL: base });
  py.runPython(runner);
  return py.globals.get("execute");
}

self.onmessage = async ({ data: { code, inputs } }) => {
  try {
    runtime ??= await initialize();
    self.postMessage({ status: "running" });
    const results = inputs.map(input => {
      const pair = runtime(code, input);
      try {
        return pair.toJs();
      } finally {
        pair.destroy();
      }
    });
    self.postMessage({ status: "done", results });
  } catch (error) {
    self.postMessage({ status: "failed", error: String(error) });
  }
};
