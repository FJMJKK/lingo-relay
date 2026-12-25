// Runs the real program in both windows, with stand-ins for the translation service and for the
// program in the terminal.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { stripVTControlCharacters } from 'node:util';
import { startFakeService, waitFor } from './helpers.js';
import { startInTerminal } from '../src/terminal.js';

const PROGRAM = path.join(import.meta.dirname, '..', 'bin', 'lingo-relay.js');
const QUESTIONS = path.join(import.meta.dirname, 'fake-program.js');

// All the stand-in translation service knows.
const TYPED = { 小明: 'Ming', 先不要: 'Not yet', 'OK.': '好。' };
const SCREEN = {
  'What is your name?': '你叫什麼名字？',
  'Welcome, Ming.': '歡迎，Ming。',
  'Delete all files?': '要刪除所有檔案嗎？\n1. 是\n2. 否',
  'Nothing was deleted.': '沒有刪除任何檔案。',
  'Everything was deleted!': '全部都刪除了！',
};

function answerPrompt(prompt) {
  const typed = prompt.match(/<message>\n([\s\S]*)\n<\/message>/)?.[1];
  if (typed !== undefined) return TYPED[typed] ?? typed;
  const screen = prompt.match(/<screen>\n([\s\S]*)\n<\/screen>/)?.[1];
  if (screen === undefined) return 'No mistakes found.';
  return Object.keys(SCREEN).filter((text) => screen.includes(text)).map((text) => SCREEN[text]).join('\n') || 'NOTHING';
}

async function prepare(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lingo-relay-'));
  const { service } = await startFakeService(t, answerPrompt);
  const settings = path.join(home, 'settings.json');
  fs.writeFileSync(settings, JSON.stringify({ me: 'en', service: 'stand-in', services: { 'stand-in': service } }));
  const env = { ...process.env, LINGO_RELAY_HOME: home, DEEPSEEK_API_KEY: '' };
  if (process.platform !== 'win32') Object.assign(env, { SHELL: '/bin/sh', HOME: home }); // The shell saves its history in HOME.

  const stops = [];
  const windows = [];
  t.after(async () => {
    await Promise.all(stops.map((stop) => stop()));
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 10, retryDelay: 200 });
  });
  const run = (...args) => {
    const child = spawn(process.execPath, [PROGRAM, ...args], { env });
    const window = { output: '', type: (text) => child.stdin.write(`${text}\n`) };
    windows.push(window);
    window.ended = new Promise((resolve) => child.on('close', resolve));
    for (const stream of [child.stdout, child.stderr]) {
      stream.setEncoding('utf8').on('data', (text) => { window.output += text; });
    }
    stops.push(() => { child.kill(); return window.ended; });
    return window;
  };
  const openTerminal = (command = 'here') => {
    const terminal = startInTerminal(process.execPath, [PROGRAM, command], { cols: 100, rows: 30, env });
    const window = { output: '', type: (text) => terminal.write(`${text}\r`) };
    windows.push(window);
    window.ended = new Promise((resolve) => terminal.onExit(resolve));
    terminal.onData((text) => { window.output += text; });
    stops.push(() => { terminal.kill(); return window.ended; });
    return window;
  };
  // Waits until a window has shown the text this many times.
  const see = async (window, text, times = 1) => {
    try {
      await waitFor(() => window.output.split(text).length > times, 30);
    } catch {
      const screens = windows.map(({ output }) => stripVTControlCharacters(output).trim());
      throw new Error(`Never saw "${text}". The windows show:\n\n${screens.join('\n\n--------\n')}`);
    }
  };
  return { home, settings, run, openTerminal, see };
}

test('a person talks to a program in the terminal, each in their own language', async (t) => {
  const { home, settings, run, openTerminal, see } = await prepare(t);
  const terminal = openTerminal();
  const waiting = path.join(home, 'terminals'); // Without a terminal that waits, a real window would open.
  await waitFor(() => fs.existsSync(waiting) && fs.readdirSync(waiting).length, 30);
  const window = run('--me', 'zh-Hant', '--terminal', 'en');
  await see(window, 'Connected.');

  window.type(`node "${QUESTIONS}"`);
  await see(window, '< 你叫什麼名字？');
  window.type('小明');
  await see(window, '< 好。'); // A short reply is shown, even if the service would leave it out.
  await see(window, '歡迎，Ming。');
  await see(window, '2. 否');

  // The menu takes no text. Pressing Enter after it would have deleted everything.
  window.type('先不要');
  await see(window, 'Not sent');
  window.type('2');
  await see(window, '沒有刪除任何檔案。');
  assert.doesNotMatch(terminal.output, /Everything was deleted/);

  // The terminal window itself still works as usual.
  terminal.type(`node "${QUESTIONS}"`);
  await see(window, '< 你叫什麼名字？', 2);

  const saved = JSON.parse(fs.readFileSync(settings, 'utf8'));
  assert.deepEqual([saved.me, saved.terminal, saved.service], ['zh-Hant', 'en', 'stand-in']);

  const review = run('review');
  assert.equal(await review.ended, 0);
  assert.match(review.output, /小明\n {3}Ming\n[\s\S]*No mistakes found\./);
});

test('you choose the language you read from a list, and it is remembered', async (t) => {
  const { settings, openTerminal, see } = await prepare(t);
  const first = openTerminal('language');
  await see(first, '1  English  (now)');
  await see(first, '7  한국어');
  first.type('klingonese');
  await see(first, 'Unknown language code "klingonese"');
  first.type('7');
  await see(first, 'lingo-relay now translates into Korean.');
  assert.equal((await first.ended).exitCode, 0);
  assert.equal(JSON.parse(fs.readFileSync(settings, 'utf8')).me, 'ko');

  const again = openTerminal('language');
  await see(again, '7  한국어  (now)');
  again.type(''); // Only Enter keeps it.
  await see(again, 'lingo-relay now translates into Korean.');
});

test('wrong names and missing keys are explained before anything starts', async (t) => {
  const { run } = await prepare(t);
  for (const [args, message] of [
    [['claude'], /There is no command "claude"\. Run lingo-relay on its own/],
    [['--service', 'nobody'], /Unknown service "nobody"\. Choose one of these: deepseek/],
    [['--service', 'deepseek'], /Set the environment variable DEEPSEEK_API_KEY/],
    [['--me', 'klingonese'], /Unknown language code "klingonese"/],
  ]) {
    const window = run(...args);
    assert.equal(await window.ended, 1);
    assert.match(window.output, message);
  }
});
