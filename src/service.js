// The only file that talks to a translation service. Anything that accepts OpenAI-style
// chat requests works: DeepSeek, other paid services, or a local server such as Ollama.

import { setTimeout as wait } from 'node:timers/promises';

const WORTH_RETRYING = [408, 429, 500, 502, 503, 504];

export function keyFor({ keyEnv }) {
  if (!keyEnv) return undefined;
  const key = process.env[keyEnv];
  if (!key) throw new Error(`No key found. Set the environment variable ${keyEnv} and start again.`);
  return key;
}

// Tries up to three times when the service is busy or the connection drops.
async function send(url, request, seconds, attempt = 1) {
  const last = attempt === 3;
  try {
    const response = await fetch(url, { ...request, signal: AbortSignal.timeout(seconds * 1000) });
    const text = await response.text();
    if (last || !WORTH_RETRYING.includes(response.status)) return { response, text };
  } catch (error) {
    if (error.name === 'TimeoutError') throw new Error(`No answer within ${seconds} seconds from ${url}`, { cause: error });
    if (last) throw new Error(`Can't reach ${url}`, { cause: error });
  }
  await wait(attempt * 1000);
  return send(url, request, seconds, attempt + 1);
}

// The default time limit is generous: a local model can take a while to load, and an agent's
// answer can be long.
export async function ask(service, prompt, seconds = 300) {
  const key = keyFor(service);
  const { response, text } = await send(`${service.url.replace(/\/+$/, '')}/chat/completions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(key && { Authorization: `Bearer ${key}` }) },
    body: JSON.stringify({
      model: service.model,
      messages: [{ role: 'user', content: prompt }],
      ...service.extra,
    }),
  }, seconds);

  let body = {};
  try {
    body = JSON.parse(text);
  } catch {} // An error page, for example.
  if (!response.ok) {
    throw new Error(`The translation service answered ${response.status}: ${body.error?.message ?? response.statusText}`);
  }
  const choice = body.choices?.[0];
  if (choice?.finish_reason === 'length') {
    throw new Error('The translation was cut off. Send the message in smaller parts.');
  }
  // Some local models print their reasoning before the answer.
  const answer = choice?.message?.content?.replace(/^\s*<think>[\s\S]*?<\/think>/, '').trim();
  if (!answer) throw new Error('The translation service sent an empty answer.');
  return answer;
}
