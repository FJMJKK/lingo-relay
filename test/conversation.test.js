import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { add, create, follow, latest, read } from '../src/conversation.js';
import { waitFor } from './helpers.js';

function temporaryFolder(t) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lingo-relay-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return path.join(folder, 'conversations');
}

test('a window sees earlier and new messages once, in order', async (t) => {
  const file = create(temporaryFolder(t), { me: 'zh-Hans', other: 'en' });
  add(file, { from: 'me', original: '你好', translation: 'Hello' });

  const seen = [];
  const { stop } = follow(file, (record) => seen.push(record), 10);
  add(file, { from: 'other', original: 'Hi', translation: '嗨' });
  await waitFor(() => seen.length === 3);
  stop();

  assert.deepEqual(seen.map((record) => record.original), [undefined, '你好', 'Hi']);
  assert.deepEqual(read(file), seen);
});

test('a half-written line is read only once it is complete', async (t) => {
  const file = create(temporaryFolder(t), {});
  const seen = [];
  const { stop } = follow(file, (record) => seen.push(record), 10);

  // Byte 15 is in the middle of the first Chinese character.
  const line = Buffer.from(`${JSON.stringify({ original: '终端' })}\n`);
  fs.appendFileSync(file, line.subarray(0, 15));
  await wait(100);
  assert.equal(seen.length, 1);

  fs.appendFileSync(file, line.subarray(15));
  await waitFor(() => seen.length === 2);
  stop();
  assert.equal(seen[1].original, '终端');
});

test('the latest conversation is the newest file', async (t) => {
  const folder = temporaryFolder(t);
  assert.equal(latest(folder), undefined);
  create(folder, {});
  await wait(5);
  const second = create(folder, {});
  assert.equal(latest(folder), second);
});
