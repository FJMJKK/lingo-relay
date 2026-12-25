import fs from 'node:fs';
import path from 'node:path';
import { findDoubts } from './check.js';
import { languageName } from './languages.js';
import { ask } from './service.js';

const PROMPTS = path.join(import.meta.dirname, '..', 'prompts');
const CONTEXT_MESSAGES = 6;

const shorten = (text) => text.slice(0, 500).toWellFormed();

// history holds the earlier messages, each with its original and translation.
export async function translate(text, { from, to, history = [], service }) {
  const template = fs.readFileSync(path.resolve(PROMPTS, service.prompt ?? 'translate.md'), 'utf8').trim();
  const earlier = history
    .slice(-CONTEXT_MESSAGES)
    .map((message) => `- ${shorten(message.original)}\n  = ${shorten(message.translation)}`);
  const values = {
    from: languageName(from),
    fromCode: from,
    to: languageName(to),
    toCode: to,
    history: earlier.join('\n') || '(none)',
    text,
  };
  // One pass, so anything that looks like a placeholder inside the message stays as it is.
  const prompt = template.replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder);
  const translation = await ask(service, prompt);
  return { translation, doubts: findDoubts(text, translation, to) };
}
