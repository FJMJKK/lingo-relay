import assert from 'node:assert/strict';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import { test } from 'node:test';
import { setTimeout as wait } from 'node:timers/promises';
import { add, create, latest, read } from '../src/conversation.js';

function temporaryFolder(t) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), 'lingo-relay-'));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  return path.join(folder, 'conversations');
}

test('a conversation can be read again, without a line that was cut off', (t) => {
  const file = create(temporaryFolder(t), { me: 'zh-Hant', terminal: 'en' });
  add(file, { from: 'me', original: '你好', translation: 'Hello' });
  fs.appendFileSync(file, '{"from":"termi');
  assert.deepEqual(read(file).map((record) => record.original), [undefined, '你好']);
});

test('the latest conversation is the newest file', async (t) => {
  const folder = temporaryFolder(t);
  assert.equal(latest(folder), undefined);
  create(folder, {});
  await wait(5);
  const second = create(folder, {});
  assert.equal(latest(folder), second);
});
