import assert from 'node:assert/strict';
import { test } from 'node:test';
import { createTyping } from '../src/typing.js';

const LEFT = '\x1b[D';
const BACKSPACE = '\x7f';

function type(...keys) {
  const typing = createTyping();
  keys.forEach(typing.press);
  return typing;
}

test('follows what is typed and changed before Enter', () => {
  assert.equal(type('Helo', LEFT, 'l').text, 'Hello');
  assert.equal(type('你好嗎', BACKSPACE, BACKSPACE, '們好').text, '你們好');
  assert.equal(type('two words', '\x1b[H', 'My ', '\x1b[F', '.').text, 'My two words.');
  assert.equal(type('wrong', '\x15', 'right').text, 'right'); // Ctrl+U
  assert.equal(type('first', '\x1b\r', 'second').text, 'first\nsecond'); // Option+Enter
  assert.equal(type('👍🏽 ', 'e\u0301').length, 4);
});

test('a pasted text may contain Enter', () => {
  const typing = type('\x1b[200~first\rsecond');
  assert.ok(typing.pasting);
  typing.press('\x1b[201~');
  assert.ok(!typing.pasting);
  assert.equal(typing.text, 'first\nsecond');
});

test('other keys and answers from the terminal are not text', () => {
  assert.equal(type('\t', '\x1b', '\x1b[A', '\x1b[I', '\x1b[?62;c', '\x1b]11;rgb:0000/0000/0000\x07', '\x1b[<0;3;4M').text, '');
});
