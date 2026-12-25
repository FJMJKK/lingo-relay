import assert from 'node:assert/strict';
import { test } from 'node:test';
import { findDoubts } from '../src/check.js';

test('a faithful translation raises no doubts', () => {
  const original = '请在 15:30 前运行 `npm test`，见 https://example.com/a。';
  const translation = 'Please run `npm test` before 15:30, see https://example.com/a.';
  assert.deepEqual(findDoubts(original, translation, 'en'), []);
});

test('number formats may differ between languages', () => {
  assert.deepEqual(findDoubts('The total is 1,250.50 euros.', 'El total es 1.250,50 euros.', 'es'), []);
});

test('dates and times may be written differently', () => {
  assert.deepEqual(findDoubts('会议在12月25日下午3点', 'The meeting is on December 25 at 3:00 p.m.', 'en'), []);
});

test('technical words in a Chinese sentence are fine', () => {
  const original = 'Run Node.js in GitHub Actions.';
  assert.deepEqual(findDoubts(original, '请在 GitHub Actions 里运行 Node.js。', 'zh-Hans'), []);
});

test('a changed number is reported', () => {
  assert.deepEqual(findDoubts('价格是 1250 元', 'The price is 1520 yuan', 'en'), ['number changed or missing: 1250']);
});

test('changed code and links are reported', () => {
  assert.deepEqual(findDoubts('Run `npm test`, see https://example.com/a', '运行 `npm 测试`，见 https://example.com/b', 'zh-Hans'), [
    'code changed or missing: `npm test`',
    'link changed or missing: https://example.com/a',
  ]);
});

test('text that was not translated is reported', () => {
  assert.deepEqual(findDoubts('Where is the station?', 'Where is the station?', 'es'), ['not translated']);
});

test('text in the wrong language is reported', () => {
  assert.deepEqual(findDoubts('Where is the station?', '¿Dónde está la estación?', 'zh-Hans'), [
    'not written in Simplified Chinese',
  ]);
});
