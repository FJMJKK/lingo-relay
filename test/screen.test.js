import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createScreen } from '../src/screen.js';

// Draws text on a small screen. Time is given in milliseconds, so the tests don't have to wait.
function open() {
  const screen = createScreen({ cols: 40, rows: 8 });
  const draw = (text) => new Promise((done) => screen.write(text.replaceAll('\n', '\r\n'), done));
  return { screen, draw };
}

test('text is reported once, as soon as it stops changing', async () => {
  const { screen, draw } = open();
  await draw('Hello, I am ');
  assert.equal(screen.takeNew(0), '');
  await draw('ready.\n');
  assert.equal(screen.takeNew(500), ''); // It has just changed.
  assert.equal(screen.takeNew(1200), 'Hello, I am ready.');
  assert.equal(screen.takeNew(3000), '');
});

test('a pause in the middle of a line does not cut it in two', async () => {
  const { screen, draw } = open();
  await draw('The answer is');
  screen.takeNew(0);
  assert.equal(screen.takeNew(1200), '');
  await draw(' 42.');
  screen.takeNew(1300);
  assert.equal(screen.takeNew(2000), 'The answer is 42.');
});

test('lines that only moved are not new', async () => {
  const { screen, draw } = open();
  await draw('one apple\ntwo pears\nthree plums\nfour figs\nfive limes\nsix dates\n');
  screen.takeNew(0);
  assert.match(screen.takeNew(1000), /^one apple\n[\s\S]*six dates$/);
  await draw('seven kiwis\neight melons\nnine grapes\n'); // The first lines scroll away.
  screen.takeNew(1100);
  assert.equal(screen.takeNew(2000), 'seven kiwis\neight melons\nnine grapes');
});

test('finished paragraphs are reported while the next one is being written', async () => {
  const { screen, draw } = open();
  await draw('The first paragraph.\n\nThe second');
  screen.takeNew(0);
  await draw(' one goes');
  screen.takeNew(500);
  await draw(' on');
  assert.equal(screen.takeNew(900), 'The first paragraph.');
});

test('clocks and spinners are ignored', async () => {
  const { screen, draw } = open();
  for (let time = 0; time <= 900; time += 150) {
    await draw(`\r${'*+x'[time % 450 / 150]} Working (${Math.ceil(time / 1000)}s)`);
    assert.equal(screen.takeNew(time), '');
  }
  await draw('\r\x1b[KThe answer is 42.\n');
  screen.takeNew(1100);
  assert.equal(screen.takeNew(2000), 'The answer is 42.');
});

test('a changed number or sign is not always an animation', async () => {
  const { screen, draw } = open();
  await draw('**Result');
  screen.takeNew(0);
  await draw('\r\x1b[KResult'); // Some programs hide such signs once the text is complete.
  screen.takeNew(150);
  assert.equal(screen.takeNew(1700), 'Result');
  await draw(' 42'); // The program went on after a long pause.
  screen.takeNew(1800);
  assert.equal(screen.takeNew(3400), 'Result 42');
  await draw('\x1b[2J\x1b[HWhat is 3 x 4?');
  screen.takeNew(3500);
  assert.equal(screen.takeNew(4500), 'What is 3 x 4?');
  await draw('\x1b[2J\x1b[HWhat is 5 x 6?'); // The next question, on an empty screen.
  screen.takeNew(9000);
  assert.equal(screen.takeNew(10000), 'What is 5 x 6?');
});

test('a question that waits for input is reported, what is typed after it is not', async () => {
  const { screen, draw } = open();
  await draw('Your name: ');
  screen.takeNew(0);
  assert.equal(screen.takeNew(1000), 'Your name:');
  screen.input('Ann', 1050);
  await draw('Ann');
  screen.takeNew(1100);
  assert.equal(screen.takeNew(2000), '');

  await draw('\nYour name: '); // The same question again.
  screen.takeNew(2100);
  assert.equal(screen.takeNew(3000), 'Your name:');

  screen.willType('Good morning');
  await draw('\n> Good morning\nGood morning\nWe say: Good morning\n');
  screen.takeNew(3100);
  assert.equal(screen.takeNew(4000), 'Good morning\nWe say: Good morning'); // The answer, not the echo.
});

// Draws the whole screen again, as programs such as Claude Code do.
const CLEAR = '\x1b[2J\x1b[H';
const ANSWER = 'Turn left at the old church.\nThen walk straight on.\n';
const QUESTION = 'May I open the map?\n> 1. Yes\n  2. No\n';

test('text that comes back when a question closes is not new, but the same question is', async () => {
  const { screen, draw } = open();
  screen.willType('Where is the station?');
  await draw(`> Where is the station?\n${ANSWER}`);
  screen.takeNew(0);
  assert.equal(screen.takeNew(1000), ANSWER.trim());

  for (const time of [2000, 6000]) {
    await draw(`${CLEAR}Then walk straight on.\n${QUESTION}`); // The question pushes lines off the screen.
    screen.takeNew(time);
    assert.equal(screen.takeNew(time + 1000), QUESTION.trim());
    await draw(`${CLEAR}> Where is the station?\n${ANSWER}It is ${time} steps away.\n`);
    screen.takeNew(time + 2000);
    assert.equal(screen.takeNew(time + 3000), `It is ${time} steps away.`);
  }
});

test('text is not new when the window gets another size, or when someone scrolls', async () => {
  const { screen, draw } = open();
  await draw(ANSWER);
  screen.takeNew(0);
  assert.equal(screen.takeNew(1000), ANSWER.trim());

  screen.resize({ cols: 24, rows: 8 }, 2000);
  await draw(`${CLEAR}Turn left at the old\nchurch. Then walk\nstraight on.\n`);
  screen.takeNew(2100);
  assert.equal(screen.takeNew(3000), '');

  await draw(`${CLEAR}The last line.\n`);
  screen.takeNew(6000);
  assert.equal(screen.takeNew(7000), 'The last line.');
  screen.input('\x1b[<64;5;5M', 8000); // The mouse wheel.
  await draw(`${CLEAR}church. Then walk\nstraight on.\n`);
  screen.takeNew(8100);
  assert.equal(screen.takeNew(9000), '');
});

test('a screen that is only drawn again is not new, even halfway', async () => {
  const { screen, draw } = open();
  await draw(ANSWER);
  screen.takeNew(0);
  assert.equal(screen.takeNew(1000), ANSWER.trim());
  await draw(`${CLEAR}Turn left at the old church.\n`);
  screen.takeNew(1100);
  await draw('Then walk straight on.\n');
  screen.takeNew(1250);
  assert.equal(screen.takeNew(3000), '');
});

test('a long list in a small window is reported completely, and only once', async () => {
  const { screen, draw } = open();
  const items = Array.from({ length: 30 }, (_, index) => `${index + 1}. Fruit ${'abcdefghijklmnopqrstuvwxyzABCD'[index]}`);
  const reported = [];
  await draw('\x1b[?1049h'); // The program uses the whole window, so nothing scrolls back.
  for (let count = 1; count <= items.length + 10; count += 1) {
    await draw(`${CLEAR}${items.slice(0, count).slice(-6).join('\n')}\n> `);
    reported.push(...screen.takeNew(count * 200).split('\n').filter(Boolean));
  }
  assert.deepEqual(reported, items);
});
