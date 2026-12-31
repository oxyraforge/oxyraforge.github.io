// Run from the repository root with the same Pyodide version as console.js.
const assert = require("node:assert/strict");
const fs = require("node:fs");
const vm = require("node:vm");
const { loadPyodide } = require("pyodide");

function read(file, name) {
  return vm.runInNewContext(fs.readFileSync(file, "utf8") + "\n;" + name, { self: {} });
}

async function test() {
  const chapters = [...read("course.js", "course"), ...read("advanced.js", "advanced")];
  const py = await loadPyodide({ jsglobals: Object.create(null) });
  py.runPython(read("python-worker.js", "runner"));
  const batch = py.globals.get("batch");
  let examples = 0;
  let cases = 0;
  async function check(lesson, code, input, expected) {
    const pair = await batch(code, input, undefined, true);
    try {
      const [actual, error] = pair.toJs();
      const label = lesson.title + " / " + JSON.stringify(input);
      assert.equal(error, "", label);
      assert.equal(actual.trimEnd(), expected, label);
    } finally {
      pair.destroy();
    }
  }
  try {
    for (const chapter of chapters) {
      for (const lesson of chapter.lessons) {
        await check(lesson, lesson.example, lesson.exampleInput || "", lesson.output);
        examples++;
        assert.ok(lesson.tests.length, lesson.title);
        for (const [input, expected] of lesson.tests) {
          await check(lesson, lesson.answer, input, expected);
          cases++;
        }
      }
    }
  } finally {
    batch.destroy();
  }
  console.log(`Проверено примеров: ${examples}. Тестов решений: ${cases}.`);
}

test().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
