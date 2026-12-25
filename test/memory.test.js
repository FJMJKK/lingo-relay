import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createMemory } from '../src/memory.js';
import { letters } from '../src/screen.js';

// Time is given in milliseconds, so the tests don't have to wait.
function open() {
  const memory = createMemory();
  const waiting = (time, ...texts) => memory.waiting(texts.map((text) => ({ key: letters(text), text })), time).map(({ text }) => text);
  return { memory, waiting };
}

test('a part waits for its translation once it has stopped changing', () => {
  const { memory, waiting } = open();
  assert.deepEqual(waiting(0, 'Hello, I'), []);
  assert.deepEqual(waiting(500, 'Hello, I am ready.'), []);
  assert.deepEqual(waiting(1200, 'Hello, I am ready.'), ['Hello, I am ready.']);
  memory.set(letters('Hello, I am ready.'), { translation: '你好，我準備好了。' });
  assert.deepEqual(waiting(1300, 'Hello, I am\nready.'), []); // Only cut in another place.
});

test('while a clock runs, a part has to stay the same for longer', () => {
  const { waiting } = open();
  waiting(0, 'Working (1s)');
  assert.deepEqual(waiting(1000, 'Working (2s)', 'The answer'), []);
  assert.deepEqual(waiting(2000, 'Working (3s)', 'The answer'), []);
  assert.deepEqual(waiting(2600, 'Working (3s)', 'The answer'), ['The answer']);
});

test('a part that needs no translation is not asked again when its number changes', () => {
  const { memory, waiting } = open();
  waiting(0, 'Baked for 12s');
  memory.leaveOut(letters('Baked for 12s'));
  assert.deepEqual(waiting(1000, 'Baked for 12s'), ['Baked for 12s']); // It may have been a mistake.
  memory.leaveOut(letters('Baked for 12s'));
  assert.deepEqual(waiting(1200, 'Baked for 12s'), []);
  assert.equal(memory.find(letters('Baked for 15s')), null);
});

test('a piece of a part has the same translation, but a piece of what was typed does not', () => {
  const { memory } = open();
  const found = { translation: '我在設定檔裡找到兩個問題。' };
  memory.set(letters('I found two problems in the settings file.'), found);
  memory.set(letters('Ask me "Do you like the blue one better?"'), { translation: '問我', typed: true });
  assert.equal(memory.find(letters('two problems in the settings')), found);
  assert.equal(memory.find(letters('the settings')), undefined); // Too short to be sure.
  assert.equal(memory.find(letters('Do you like the blue one better?')), undefined);
});
