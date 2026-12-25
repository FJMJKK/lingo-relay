import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createScreen } from '../src/screen.js';
import { typeMessage } from '../src/terminal.js';

const MENU = '> 1. Yes\r\n  2. No\r\n';

// Shows a menu, types one key, and returns every key that was pressed.
async function answer(key, reaction = '') {
  const screen = createScreen({ cols: 40, rows: 8 });
  await new Promise((done) => screen.write(MENU, done));
  const pressed = [];
  await typeMessage(key, { screen, write: (data) => { pressed.push(data); screen.write(reaction); } });
  return pressed;
}

test('Enter follows a digit only if the menu is still waiting for it', async () => {
  assert.deepEqual(await answer('1'), ['1', '\r']);
  assert.deepEqual(await answer('2'), ['2']); // The menu didn't select that option.
  assert.deepEqual(await answer('1', '\x1b[2J\x1b[H'), ['1']); // The menu has closed.
  assert.deepEqual(await answer('1', `\x1b[2J\x1b[HDelete it?\r\n${MENU}`), ['1']); // A new question.
});
