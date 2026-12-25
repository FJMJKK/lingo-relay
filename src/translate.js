import { findDoubts } from './check.js';
import { languageName } from './languages.js';
import { fillPrompt } from './prompts.js';
import { ask } from './service.js';

const CONTEXT_MESSAGES = 6;

const shorten = (text) => text.slice(0, 500).toWellFormed();

// history holds the earlier messages, each with its original and translation.
export async function translate(text, { from, to, history = [], service }) {
  const earlier = history
    .slice(-CONTEXT_MESSAGES)
    .map((message) => `- ${shorten(message.original)}\n  = ${shorten(message.translation)}`);
  const prompt = fillPrompt(service.prompt ?? 'translate.md', {
    from: languageName(from),
    fromCode: from,
    to: languageName(to),
    toCode: to,
    history: earlier.join('\n') || '(none)',
    text,
  });
  const translation = await ask(service, prompt);
  return { translation, doubts: findDoubts(text, translation, to) };
}
