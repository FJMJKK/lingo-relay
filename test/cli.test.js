// Runs the real program in separate processes, with stand-ins for the translation service and the agent.

import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { startFakeService, waitFor } from './helpers.js';

const PROGRAM = path.join(import.meta.dirname, '..', 'bin', 'lingo-relay.js');
const AGENT = path.join(import.meta.dirname, 'fake-agent.js');

// The only messages the stand-in translation service knows.
const PHRASES = {
  你好: 'Hello there',
  'How are you?': '你好吗？',
  '第一行\n第二行': 'First line\nSecond line',
  '你还在吗？': 'Are you still there?',
  'I am ready': '我准备好了',
  'Still here': '我还在',
};

function answerPrompt(prompt) {
  const message = prompt.match(/<message>\n([\s\S]*)\n<\/message>/)?.[1];
  if (message === undefined) return 'No mistakes found.';
  return PHRASES[message] ?? { status: 400, error: `Unknown phrase: ${message}` };
}

function openWindow(home, args) {
  const child = spawn(process.execPath, [PROGRAM, ...args], {
    env: { ...process.env, LINGO_RELAY_HOME: home, DEEPSEEK_API_KEY: '' },
  });
  const window = {
    output: '',
    ended: new Promise((resolve) => child.on('close', resolve)),
    type: (text) => child.stdin.write(`${text}\n`),
    finish: () => {
      child.stdin.end();
      return window.ended;
    },
    stop: () => {
      child.kill();
      return window.ended;
    },
  };
  for (const stream of [child.stdout, child.stderr]) {
    stream.setEncoding('utf8').on('data', (text) => { window.output += text; });
  }
  return window;
}

async function prepare(t) {
  const home = fs.mkdtempSync(path.join(os.tmpdir(), 'lingo-relay-'));
  const log = path.join(home, 'agent.log');
  const command = (turn) => `node "${AGENT}" "${log}" ${turn} {session}`;
  const { service } = await startFakeService(t, answerPrompt);
  fs.writeFileSync(path.join(home, 'settings.json'), JSON.stringify({
    service: 'stand-in',
    services: { 'stand-in': service },
    agents: {
      robot: { first: command('first'), next: command('next') },
      helper: { first: command('first'), next: command('next') },
      stranger: { first: command('unknown') },
      broken: { first: 'node -e "process.exit(3)"' },
    },
  }));

  const windows = [];
  t.after(async () => {
    await Promise.all(windows.map((window) => window.stop()));
    fs.rmSync(home, { recursive: true, force: true, maxRetries: 5 });
  });
  const open = (...args) => {
    windows.push(openWindow(home, args));
    return windows.at(-1);
  };
  return { log, open };
}

test('a message typed in either window appears translated in the other', async (t) => {
  const { open } = await prepare(t);
  const mine = open();
  await waitFor(() => mine.output.includes('lingo-relay other'));
  const theirs = open('other');

  mine.type('你好');
  await waitFor(() => theirs.output.includes('< Hello there'));
  theirs.type('How are you?');
  await waitFor(() => mine.output.includes('< 你好吗？'));

  // Lines that are pasted together stay one message.
  mine.type('第一行\n第二行');
  await waitFor(() => theirs.output.includes('< First line\n  Second line'));
});

test('any command-line agent can be the other side, and its session continues', async (t) => {
  const { log, open } = await prepare(t);
  const first = open('robot');
  first.type('你好');
  assert.equal(await first.finish(), 0);
  assert.match(first.output, / {2}Hello there\n[\s\S]*< 我准备好了/);

  const second = open('robot', '--continue');
  second.type('你还在吗？');
  assert.equal(await second.finish(), 0);
  assert.match(second.output, /> 你好\n[\s\S]*< 我还在/);

  const calls = fs.readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(calls.map(({ turn, message }) => [turn, message]), [
    ['first', 'Hello there'],
    ['next', 'Are you still there?'],
  ]);
  assert.match(calls[0].session, /^[0-9a-f-]{36}$/);
  assert.equal(calls[1].session, calls[0].session);
});

test('continuing with a different agent starts a new session for it', async (t) => {
  const { log, open } = await prepare(t);
  for (const args of [['robot'], ['helper', '--continue'], ['robot', '--continue']]) {
    const window = open(...args);
    window.type('你好');
    assert.equal(await window.finish(), 0);
  }

  const calls = fs.readFileSync(log, 'utf8').trim().split('\n').map((line) => JSON.parse(line));
  assert.deepEqual(calls.map((call) => call.turn), ['first', 'first', 'next']);
  assert.notEqual(calls[1].session, calls[0].session);
  assert.equal(calls[2].session, calls[0].session);
});

test('problems are shown, and an answer is never lost', async (t) => {
  const { open } = await prepare(t);
  const stranger = open('stranger');
  stranger.type('你好');
  assert.equal(await stranger.finish(), 0);
  assert.match(stranger.output, /< Something new\n {2}! Check this one: not translated/);

  const broken = open('broken');
  broken.type('你好');
  assert.equal(await broken.finish(), 0);
  assert.match(broken.output, /no answer \(exit code 3\)/);

  const person = open();
  person.type('没有这句话');
  assert.equal(await person.finish(), 0);
  assert.match(person.output, /Not sent\. The translation service answered 400/);
});

test('review shows each original with its translation, then looks for mistakes', async (t) => {
  const { open } = await prepare(t);
  const mine = open();
  mine.type('你好');
  await mine.finish();

  const review = open('review');
  assert.equal(await review.ended, 0);
  assert.match(review.output, /1\. 你好\n {3}Hello there\n[\s\S]*No mistakes found\./);
});

test('wrong names and missing keys are explained before anything starts', async (t) => {
  const { open } = await prepare(t);
  const agent = open('nobody');
  assert.equal(await agent.ended, 1);
  assert.match(agent.output, /Unknown agent "nobody"\. Choose one of these: claude/);

  const service = open('--service', 'deepseek');
  assert.equal(await service.ended, 1);
  assert.match(service.output, /Set the environment variable DEEPSEEK_API_KEY/);

  const language = open('--me', 'klingonese');
  assert.equal(await language.ended, 1);
  assert.match(language.output, /Unknown language code "klingonese"/);
});
