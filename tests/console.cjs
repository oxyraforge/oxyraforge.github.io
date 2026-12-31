// Run against a static server. See README for the Playwright setup.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

async function test(page, url) {
  const errors = [];
  page.on("pageerror", e => errors.push(e.message));
  page.setDefaultTimeout(95000);
  await page.goto(url + "#sandbox");
  const output = () => page.locator("#stdout").textContent();

  async function waitForInputOrExit() {
    await page.waitForFunction(() =>
      !document.querySelector("#console-input").hidden || document.querySelector("#stop").hidden
    );
    return output();
  }

  async function start(code, button = "#run") {
    await page.fill("#code", code);
    await page.click(button);
    return waitForInputOrExit();
  }

  async function enter(value) {
    await page.fill("#answer", String(value));
    await page.press("#answer", "Enter");
    return waitForInputOrExit();
  }

  // Follow the hints without controlling the RNG or changing the program.
  const game = `import random

number = random.randint(1, 100)

while True:
    guess = int(input("Введи число: "))

    if guess < number:
        print("Больше!")
    elif guess > number:
        print("Меньше!")
    else:
        print("Ты угадал!")
        break`;
  assert.equal(await start(game), "Введи число: ");
  assert.equal(await page.innerText("#run-state"), "Ожидание ввода");
  await page.waitForTimeout(9300); // Longer than the execution budget.
  assert.match(await enter(0), /Больше!/);
  assert.match(await enter(101), /Меньше!/);
  let min = 1;
  let max = 100;
  for (let i = 0; i < 7; i++) {
    const guess = Math.floor((min + max) / 2);
    const reply = (await enter(guess)).split("\n").at(-2);
    if (reply === "Ты угадал!") break;
    if (reply === "Больше!") min = guess + 1;
    else if (reply === "Меньше!") max = guess - 1;
    else assert.fail(reply);
    assert.ok(min <= max);
  }
  assert.match(await output(), /Ты угадал!\n$/);
  assert.ok(await page.locator("#stop").isHidden());

  const dialogue = 'import sys\nprint("готов",end="")\nprint("Внимание",file=sys.stderr)\n' +
    'a=input("Ввод: ")\nprint(repr(a))\nb=sys.stdin.readline()\nprint(b.strip())';
  assert.equal(await start(dialogue), "готовВнимание\nВвод: ");
  assert.equal(await page.textContent("#stdout .stderr"), "Внимание\n");
  assert.match(await enter(""), /''\n/);
  assert.match(await enter("Привет 🐍"), /Привет 🐍\nПривет 🐍\n$/);
  await start("import sys\nprint(repr(sys.stdin.read()))");
  await enter("раз");
  await enter("два");
  await page.click("#eof");
  assert.match(await waitForInputOrExit(), /'раз\\nдва\\n'/);
  await start("input()");
  await page.press("#answer", "Control+d");
  assert.match(await waitForInputOrExit(), /EOFError/);
  await start("int(input())");
  assert.match(await enter("NaN"), /ValueError/);
  assert.match(await start("if :"), /SyntaxError/);

  await page.check("#batch");
  await page.fill("#stdin", "5\n10");
  assert.equal(await start("print(int(input())+int(input()))"), "15\n");
  assert.match(await start("for _ in range(3): input()"), /EOFError/);
  await page.uncheck("#batch");

  await start("input()");
  await page.click("#stop");
  assert.match(await output(), /остановлено/);
  assert.ok(await page.locator("#console-input").isHidden());
  await page.fill("#code", 'print("живой вывод")\nwhile True: pass');
  await page.click("#run");
  await page.waitForFunction(() => document.querySelector("#stdout").textContent.includes("живой вывод"));
  assert.ok(await page.locator("#stop").isVisible());
  await page.click("#stop");
  assert.match(await output(), /живой вывод[\s\S]+остановлено/);
  assert.match(await start('print("x"*32001)'), /32 000/);
  assert.match(await start("x=bytearray(160*1024*1024)"), /MemoryError/);
  await start("import builtins\nbuiltins.other_session = 1");
  assert.equal(await start('import builtins\nprint(hasattr(builtins, "other_session"))'), "False\n");
  assert.match(await start("while True: pass"), /лимит выполнения/);

  await start("input()");
  await page.click('nav a[href="#practice"]');
  await page.waitForSelector(".filters");
  assert.equal(await page.locator("iframe").count(), 0);
  await page.click('.lesson-row[href="#task/1.5"]');
  await page.waitForSelector("#check");
  assert.match(await start('print("Анна 30")', "#check"), /Тест 2/);
  assert.match(await start("print(input(), int(input())+10)", "#check"), /Верно/);
  await page.click("#profile");
  await page.fill("#username", "Проверка");
  await page.click("dialog .primary");
  await page.reload();
  assert.match(await page.innerText("#profile"), /Проверка/);
  assert.equal(await page.inputValue("#code"), "print(input(), int(input())+10)");
  assert.deepEqual(errors, []);
  console.log("Проверки интерактивной консоли пройдены.");
}

(async () => {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL });
  try {
    await test(await browser.newPage(), process.argv[2] || "http://127.0.0.1:8000/");
  } finally {
    await browser.close();
  }
})().catch(error => {
  console.error(error);
  process.exitCode = 1;
});
