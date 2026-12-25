// Automatic checks for mistakes that are easy to miss without knowing both languages.
// They only compare text, so they cost nothing and work with every translation service.

import { languageName, looksLike } from './languages.js';

const CODE = /```[\s\S]*?```|`[^`\n]+`/g;
const LINK = /https?:\/\/[^\s<>"'`，。！？；、（）「」《》]+/g;

const find = (text, pattern) => text.match(pattern) ?? [];
const links = (text) => find(text, LINK).map((link) => link.replace(/[.,;:!?)\]]+$/, ''));
const prose = (text) => text.replace(CODE, ' ').replace(LINK, ' ').normalize('NFKC');

// 1,250.50 and 1.250,50 are the same number, so only the digits count. 3:00 counts as 3.
const numbers = (text) =>
  find(text.replace(/(?<=\d):00(?!\d)/g, '').replace(/(?<=\d)[.,:'’\s](?=\d)/g, ''), /\d+/g);

// In many languages a month such as 12月 becomes a word.
const withoutMonths = (text) => text.replace(/\d+\s*[月월]/g, ' ');

// Returns the wanted items that weren't found, counting repeats.
function missing(wanted, found) {
  const left = [...found];
  return wanted.filter((item) => {
    const index = left.indexOf(item);
    if (index >= 0) left.splice(index, 1);
    return index < 0;
  });
}

export function findDoubts(original, translation, language) {
  const before = prose(original);
  const after = prose(translation);
  const doubts = [
    ...missing(find(original, CODE), find(translation, CODE)).map((code) => `code changed or missing: ${code}`),
    ...missing(links(original), links(translation)).map((link) => `link changed or missing: ${link}`),
    ...missing(numbers(withoutMonths(before)), numbers(after)).map((number) => `number changed or missing: ${number}`),
  ];
  if (translation === original && find(before, /\p{L}/gu).length >= 5) {
    doubts.push('not translated');
  } else if (!looksLike(after, language)) {
    doubts.push(`not written in ${languageName(language)}`);
  }
  return doubts;
}
