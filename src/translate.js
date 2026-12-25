import { findDoubts } from './check.js';
import { languageName } from './languages.js';
import { fillPrompt } from './prompts.js';
import { ask } from './service.js';

const CONTEXT_MESSAGES = 6;

const shorten = (text) => text.slice(0, 500).toWellFormed();

// prompt is the file with the rules. history holds the earlier messages, each with its original
// and translation.
export async function translate(text, { from, to, prompt, history = [], service }) {
  const earlier = history
    .slice(-CONTEXT_MESSAGES)
    .map((message) => `- ${shorten(message.original)}\n  = ${shorten(message.translation)}`);
  const request = fillPrompt(service.prompt ?? prompt, {
    from: languageName(from),
    fromCode: from,
    to: languageName(to),
    toCode: to,
    history: earlier.join('\n') || '(none)',
    text,
  });
  const translation = await ask(service, request);
  // Text from the screen is cleaned up on the way, so parts of it may be missing.
  return { translation, doubts: findDoubts(text, translation, to, { shortened: prompt === 'screen.md' }) };
}
