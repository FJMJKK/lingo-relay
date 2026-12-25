import { findDoubts } from './check.js';
import { languageName } from './languages.js';
import { fillPrompt } from './prompts.js';
import { letters } from './screen.js';
import { ask } from './service.js';

const CONTEXT_MESSAGES = 6;

const shorten = (text) => text.slice(0, 500).toWellFormed();

// prompt is the file with the rules. history holds the earlier messages, each with its original
// and translation.
function request(text, { from, to, prompt, history = [], service }) {
  const earlier = history
    .slice(-CONTEXT_MESSAGES)
    .map((message) => `- ${shorten(message.original)}\n  = ${shorten(message.translation)}`);
  return ask(service, fillPrompt(service.prompt ?? prompt, {
    from: languageName(from),
    fromCode: from,
    to: languageName(to),
    toCode: to,
    history: earlier.join('\n') || '(none)',
    text,
  }));
}

export async function translate(text, options) {
  const translation = await request(text, options);
  // Text from the screen is cleaned up on the way, so parts of it may be missing.
  return { translation, doubts: findDoubts(text, translation, options.to, { shortened: options.prompt === 'screen.md' }) };
}

// Translates parts of the screen together, so the translator sees what belongs to what. A part that
// needs no translation gets an empty one. So does a part of which the translator only copied words.
export async function translateParts(parts, options) {
  const found = [];
  if (options.service.translateOnly) {
    for (const part of parts) found.push(await request(part, options));
  } else {
    const text = parts.map((part, index) => `<part id="${index + 1}">\n${part}\n</part>`).join('\n');
    const answer = await request(text, { ...options, prompt: 'parts.md' });
    const answers = [...answer.matchAll(/<part id="(\d+)"[^>]*>\s*([^]*?)\s*<\/part>/g)];
    // The order is safer than the id, which can be wrong if a part starts with a number of its own.
    answers.forEach(([, id, part], index) => { found[answers.length === parts.length ? index : id - 1] = part; });
  }
  return parts.map((part, index) => {
    const translation = found[index] ?? '';
    if (letters(part).includes(letters(translation))) return { translation: '', doubts: [] };
    return { translation, doubts: findDoubts(part, translation, options.to, { shortened: true }) };
  });
}
