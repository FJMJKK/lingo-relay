import assert from 'node:assert/strict';
import { test } from 'node:test';
import { needsTranslation } from '../src/languages.js';

test('text in other letters than the program uses has to be translated', () => {
  assert.ok(needsTranslation('請執行 npm test', 'zh-Hant', 'en'));
  assert.ok(needsTranslation('Fix the tests', 'en', 'ja'));
  assert.ok(!needsTranslation('Fix the tests', 'zh-Hant', 'en'));
  assert.ok(!needsTranslation('/model', 'zh-Hant', 'en'));
  assert.ok(!needsTranslation('1', 'zh-Hant', 'en'));
});

test('if both languages use the same letters, the translator decides about more than one word', () => {
  assert.ok(needsTranslation('arregla las pruebas', 'es', 'en'));
  assert.ok(needsTranslation('¿Qué tal?', 'es', 'en'));
  assert.ok(!needsTranslation('y', 'es', 'en'));
  assert.ok(!needsTranslation('/model', 'es', 'en'));
});
