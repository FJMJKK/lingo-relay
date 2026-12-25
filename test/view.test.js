import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createScreen } from '../src/screen.js';
import { compose, draw, widths, wrap } from '../src/view.js';

async function open(text, { cols = 40, rows = 12 } = {}) {
  const { terminal, write } = createScreen({ cols, rows });
  terminal.unicode.register(widths);
  terminal.unicode.activeVersion = widths.version;
  await new Promise((done) => write(text.replaceAll('\n', '\r\n'), done));
  return terminal;
}

// Returns the lines a person would see. In place of a translation, the text of the whole part stands
// under it after a "=", to show which lines were taken together.
async function show(text, { height, up, ...size } = {}) {
  const terminal = await open(text, size);
  const under = (part) => [`${' '.repeat(part.indent)}= ${part.text.replaceAll('\n', ' ')}`];
  const { lines } = compose(terminal, { height: height ?? 40, up, under });
  return lines.map(({ text: added, y }) => added ?? terminal.buffer.active.getLine(y).translateToString(true));
}

test('each translation stands right under its original', async () => {
  assert.deepEqual(await show(`⏺ I found two problems in the settings
  file. Both are easy to fix:

  1. The port is wrong.
  2. The name of the last folder has a
     space in it.

│ Shall I fix them?     │
│ ❯ 1. Yes              │
│   2. No               │`), [
    '⏺ I found two problems in the settings',
    '  file. Both are easy to fix:',
    '  = ⏺ I found two problems in the settings file. Both are easy to fix:',
    '',
    '  1. The port is wrong.',
    '  = 1. The port is wrong.',
    '  2. The name of the last folder has a',
    '     space in it.',
    '  = 2. The name of the last folder has a space in it.',
    '',
    '│ Shall I fix them?     │',
    '  = Shall I fix them?',
    '│ ❯ 1. Yes              │',
    '    = ❯ 1. Yes',
    '│   2. No               │',
    '    = 2. No',
  ]);
});

test('lines that were not cut to fit the window are not one paragraph', async () => {
  const lines = await show('Server started.\nIt listens on port 3000 now.\nOpen localhost:3000 in your browser to see it.', { cols: 60 });
  assert.deepEqual(lines.filter((line) => line.startsWith('=')), [
    '= Server started.',
    '= It listens on port 3000 now.',
    '= Open localhost:3000 in your browser to see it.',
  ]);
  // The terminal itself cut this one, in the middle of a word.
  assert.equal((await show('This line is so long that the terminal has to cut it.')).at(-1), '= This line is so long that the terminal has to cut it.');
});

test('a paragraph stays together if a program cuts its lines a little earlier than it could', async () => {
  const lines = await show('Put passwords in the settings of your computer\nand never in Git, and use only relative\npaths in all of your code.', { cols: 60 });
  assert.equal(lines.at(-1), '= Put passwords in the settings of your computer and never in Git, and use only relative paths in all of your code.');
});

test('a line that was cut off does not go on in the next one', async () => {
  const lines = await show('> Tell me which of these files I can delete now, and…\n  three of them are not used anywhere in this project.', { cols: 60 });
  assert.deepEqual([lines[1], lines[3]], ['  = > Tell me which of these files I can delete now, and…', '  = three of them are not used anywhere in this project.']);
});

test('the end stays in view, and the wheel shows what is above it', async () => {
  const text = Array.from({ length: 6 }, (_, index) => `Question ${index + 1}`).join('\n\n');
  assert.deepEqual(await show(text, { height: 4 }), ['= Question 5', '', 'Question 6', '= Question 6']);
  assert.deepEqual(await show(text, { height: 4, up: 3 }), ['= Question 4', '', 'Question 5', '= Question 5']);
  assert.deepEqual(await show(text, { height: 4, up: 99 }), ['Question 1', '= Question 1', '', 'Question 2']);
});

const WHOLE_WINDOW = '\x1b[?1049h\x1b[H';

test('empty lines make room before anything leaves the window', async () => {
  const text = `${WHOLE_WINDOW}Welcome!\n\n\n\n\nType a message\n> `;
  assert.deepEqual(await show(text, { rows: 8, height: 8 }), ['Welcome!', '= Welcome!', '', '', 'Type a message', '= Type a message', '> ', '']);
});

test('the line with the cursor never leaves the window', async () => {
  const lines = Array.from({ length: 8 }, (_, index) => `Line ${index + 1}`);
  const shown = await show(`${WHOLE_WINDOW}${lines.join('\n')}\x1b[2;1H`, { rows: 8, height: 8 });
  assert.ok(shown.includes('Line 2'), shown.join('\n'));
});

test('lines look exactly as the program drew them', async () => {
  const styled = '\x1b[1;31mred\x1b[0m \x1b[97;104mon blue\x1b[0m \x1b[48;2;1;2;3m sky \x1b[0m \x1b[4;38;5;1m綠色\x1b[0m 👍 ❤️ ok \x1b[7m  \x1b[0m';
  const before = (await open(styled)).buffer.active.getLine(0);
  const after = (await open(draw(before, 40))).buffer.active.getLine(0);
  const look = (line) => Array.from({ length: 40 }, (_, x) => {
    const cell = line.getCell(x);
    return [cell.getChars() || ' ', cell.getWidth(), cell.getFgColorMode(), cell.getFgColor(), cell.getBgColorMode(), cell.getBgColor(), cell.isBold(), cell.isUnderline(), cell.isInverse()];
  });
  assert.deepEqual(look(after), look(before));
});

test('a translation is cut between words, or between Chinese characters', () => {
  assert.deepEqual(wrap('Turn left at the old church.', 12), ['Turn left at', 'the old', 'church.']);
  assert.deepEqual(wrap('要刪除所有檔案，對嗎？', 14), ['要刪除所有檔', '案，對嗎？']); // No row starts with a mark.
  assert.deepEqual(wrap('See https://example.com/a', 10), ['See', 'https://ex', 'ample.com/', 'a']);
});
