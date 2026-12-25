// Runs the real program in one window, with stand-ins for the translation service and for the
// program in the terminal.

import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { latest, read } from '../src/conversation.js';
import { createScreen } from '../src/screen.js';
import { startInTerminal } from '../src/terminal.js';
import { startFakeService, waitFor } from './helpers.js';

const PROGRAM = path.join(import.meta.dirname, '..', 'bin', 'lingo-relay.js');
const QUESTIONS = path.join(import.meta.dirname, 'fake-program.js');
const WHEEL_UP = '\x1b[<64;5;5M';

// All the stand-in translation service knows.
const TYPED = { 小明: 'Ming' };
const SCREEN = {
  'What is your name?': '你叫什麼名字？',
  'Delete all files?': '要刪除所有檔案嗎？',
  '1. Yes': '1. 是',
  '2. No': '2. 否',
  'Nothing was deleted.': '沒有刪除任何檔案。',
};

function answerPrompt(prompt) {
  const typed = prompt.match(/<message>\n([\s\S]*)\n<\/message>/)?.[1];
  if (typed !== undefined) return TYPED[typed] ?? { status: 401, error: 'Invalid key' };
  const parts = [...prompt.split('<screen>').at(-1).matchAll(/<part id="(\d+)">\n([\s\S]*?)\n<\/part>/g)];
  return parts.map(([, id, text]) => `<part id="${id}">${SCREEN[text] ?? ''}</part>`).join('\n');
}

async function open(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lingo-relay-'));
  const { service } = await startFakeService(t, answerPrompt);
  fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify({ service: 'stand-in', services: { 'stand-in': service } }));
  const env = { ...process.env, LINGO_RELAY_HOME: home };
  if (process.platform !== 'win32') Object.assign(env, { SHELL: '/bin/sh', HOME: home }); // The shell saves its history in HOME.

  const size = { cols: 90, rows: 13 };
  const screen = createScreen(size); // Plays the part of the real window.
  const program = startInTerminal(process.execPath, [PROGRAM, 'one'], { ...size, env });
  const ended = new Promise((resolve) => program.onExit(resolve));
  program.onData((data) => screen.write(data));
  screen.terminal.onData((data) => program.write(data));
  t.after(async () => {
    program.kill();
    await ended;
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  });

  const lines = () => screen.visible().split('\n').map((line) => line.trimEnd());
  // Waits until these lines stand under each other in the window.
  const see = async (...wanted) => {
    const isThere = () => lines().some((_, index, all) => wanted.every((text, offset) => all[index + offset]?.endsWith(text)));
    await waitFor(isThere, 30).catch(() => { throw new Error(`Never saw:\n${wanted.join('\n')}\n\nThe window shows:\n${lines().join('\n')}`); });
  };
  await see('9  繁體中文'); // Nobody has chosen a language yet.
  program.write('9\r');
  await waitFor(() => screen.terminal.buffer.active.type === 'alternate' && lines()[0], 30); // The shell is ready.
  return { home, screen, ended, lines, see, type: (keys) => program.write(keys) };
}

test('one window shows each translation under its original, and translates what is typed', async (t) => {
  const { home, screen, ended, lines, see, type } = await open(t);
  type(`node "${QUESTIONS}"\r`);
  await see('What is your name?', '你叫什麼名字？');

  // Nothing is sent if it can't be translated.
  type('失敗\r');
  await see('Not sent: The translation service answered 401: Invalid key');
  await see('What is your name? 失敗', '你叫什麼名字？');
  type('\x7f\x7f小明\r');
  await see('Welcome, Ming.');
  await see('Delete all files?', '要刪除所有檔案嗎？', '  1. Yes', '  1. 是', '  2. No', '  2. 否');

  // Keys go straight to the program.
  type('2');
  await see('Nothing was deleted.', '沒有刪除任何檔案。');

  // The question is above the window now.
  assert.ok(!lines().includes('你叫什麼名字？'));
  type(WHEEL_UP.repeat(4));
  await see('What is your name? Ming', '你叫什麼名字？');

  if (process.platform !== 'win32') { // A command for the shell itself stays as it is.
    type('echo 小明\r');
    await see('echo 小明', '小明');
  }
  type('exit\r');
  assert.equal((await ended).exitCode, 0);
  await waitFor(() => screen.terminal.buffer.active.type === 'normal'); // What was there before is back.

  const saved = read(latest(path.join(home, 'conversations'))).map(({ original, translation }) => [original, translation]);
  assert.deepEqual(saved.slice(1, 3), [['What is your name?', '你叫什麼名字？'], ['小明', 'Ming']]);
});
