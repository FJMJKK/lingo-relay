import assert from 'node:assert/strict';
import { test } from 'node:test';
import { translate, translateParts } from '../src/translate.js';
import { startFakeService } from './helpers.js';

const languages = { from: 'zh-Hans', to: 'en', prompt: 'typed.md' };

test('sends one request, with the key from the environment', async (t) => {
  const { requests, service } = await startFakeService(t, () => 'Hello');
  process.env.LINGO_TEST_KEY = 'secret';
  t.after(() => delete process.env.LINGO_TEST_KEY);

  const result = await translate('你好', {
    ...languages,
    service: { ...service, keyEnv: 'LINGO_TEST_KEY', extra: { temperature: 0 } },
  });

  assert.deepEqual(result, { translation: 'Hello', doubts: [] });
  assert.equal(requests.length, 1);
  assert.equal(requests[0].path, '/chat/completions');
  assert.equal(requests[0].authorization, 'Bearer secret');
  assert.equal(requests[0].model, 'stand-in');
  assert.equal(requests[0].temperature, 0);
});

test('puts the message into the prompt exactly as written', async (t) => {
  const { requests, service } = await startFakeService(t, () => 'ok');
  const text = '保留 {to} 和 $& 不变';
  await translate(text, { ...languages, service });
  assert.ok(requests[0].messages[0].content.includes(text));
});

test('gives earlier messages as context', async (t) => {
  const { requests, service } = await startFakeService(t, () => 'ok');
  const history = [{ original: '仓库', translation: 'warehouse' }];
  await translate('仓库在哪里？', { ...languages, history, service });
  assert.match(requests[0].messages[0].content, /仓库\n {2}= warehouse/);
});

test('fills in the TranslateGemma format', async (t) => {
  const { requests, service } = await startFakeService(t, () => 'Hello');
  await translate('你好', { ...languages, service: { ...service, prompt: 'translategemma.md' } });
  const prompt = requests[0].messages[0].content;
  assert.match(prompt, /^You are a professional Simplified Chinese \(zh-Hans\) to English \(en\) translator\./);
  assert.match(prompt, /into English:\n\n\n你好$/);
});

test('marks a doubtful translation instead of hiding it', async (t) => {
  const { service } = await startFakeService(t, () => 'It costs 500 yuan');
  const result = await translate('价格是 50 元', { ...languages, service });
  assert.deepEqual(result.doubts, ['number changed or missing: 50']);
});

const screen = { from: 'en', to: 'zh-Hant' };

test('translates the parts of a screen together, and leaves out what needs no translation', async (t) => {
  const { requests, service } = await startFakeService(t, () => `<part id="1">
刪除 12 個檔案嗎？
</part>
<part id="2" none="STATUS"></part>
<part id="3">1. 是</part>
<part id="4">Yes</part>
<part id="5">刪除 99 個</part>`);
  const parts = ['Delete 12 files?', '✻ Working…', '1. Yes', '2. Yes, always', 'Delete 11 files', 'Not answered'];
  assert.deepEqual(await translateParts(parts, { ...screen, service }), [
    { translation: '刪除 12 個檔案嗎？', doubts: [] },
    { translation: '', doubts: [] },
    { translation: '1. 是', doubts: [] },
    { translation: '', doubts: [] }, // Only copied.
    { translation: '刪除 99 個', doubts: ['number not in the original: 99'] },
    { translation: '', doubts: [] },
  ]);
  assert.equal(requests.length, 1);
  assert.match(requests[0].messages[0].content, /<part id="2">\n✻ Working…\n<\/part>/);
});

test('a part keeps its translation if the translator confuses its id with the number of a list', async (t) => {
  const { service } = await startFakeService(t, () => '<part id="5">5. 選擇清楚的名稱。</part>');
  assert.equal((await translateParts(['5. Choose clear names.'], { ...screen, service }))[0].translation, '5. 選擇清楚的名稱。');
});

test('a model that can only translate gets one part at a time', async (t) => {
  const { requests, service } = await startFakeService(t, (prompt) => (prompt.endsWith('Yes') ? '是' : '否'));
  const local = { ...service, prompt: 'translategemma.md', translateOnly: true };
  const results = await translateParts(['Yes', 'No'], { ...screen, service: local });
  assert.deepEqual(results.map(({ translation }) => translation), ['是', '否']);
  assert.equal(requests.length, 2);
});

test('tries again when the connection drops or the service is busy', async (t) => {
  const answers = [null, { status: 503, error: 'busy' }, 'Hello'];
  const { requests, service } = await startFakeService(t, (prompt, count) => answers[count - 1]);
  assert.equal((await translate('你好', { ...languages, service })).translation, 'Hello');
  assert.equal(requests.length, 3);
});

test('says what went wrong', async (t) => {
  const { service } = await startFakeService(t, () => ({ status: 401, error: 'Invalid key' }));
  const attempt = (changes) => translate('你好', { ...languages, service: { ...service, ...changes } });
  await assert.rejects(attempt({}), /answered 401: Invalid key/);
  await assert.rejects(attempt({ keyEnv: 'LINGO_MISSING_KEY' }), /LINGO_MISSING_KEY/);
  await assert.rejects(attempt({ url: 'http://127.0.0.1:1' }), /Can't reach/);
  await assert.rejects(translate('你好', { ...languages, to: 'xx', service }), /Unknown language code "xx"/);
});
