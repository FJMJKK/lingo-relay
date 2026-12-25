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
  await draw('* Working (1s)');
  screen.takeNew(0);
  await draw('\r+ Working (2s)');
  screen.takeNew(200);
  assert.equal(screen.takeNew(1000), '');
  await draw('\r\x1b[KThe answer is 42.\n');
  screen.takeNew(1100);
  assert.equal(screen.takeNew(2000), 'The answer is 42.');
});

test('a question that waits for input is reported, what is typed after it is not', async () => {
  const { screen, draw } = open();
  await draw('Your name: ');
  screen.takeNew(0);
  assert.equal(screen.takeNew(1000), 'Your name:');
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

test('a typed message that comes back into view is not new', async () => {
  const { screen, draw } = open();
  screen.willType('Where is the station?');
  await draw('> Where is the station?\n');
  screen.takeNew(0);
  assert.equal(screen.takeNew(1000), '');
  await draw('\x1b[2J\x1b[HPick a map:\n'); // A menu covers the screen, then closes again.
  screen.takeNew(1100);
  assert.equal(screen.takeNew(2000), 'Pick a map:');
  await draw('\x1b[2J\x1b[H> Where is the station?\nTurn left.\n');
  screen.takeNew(2100);
  assert.equal(screen.takeNew(3000), 'Turn left.');
});
