// Automatic checks for mistakes that are easy to miss without knowing both languages.
// They only compare text, so they cost nothing and work with every translation service.

import { languageName, looksLike } from './languages.js';

const plain = (text) => (text.normalize('NFKC').match(/[\p{L}\p{N}]/gu) ?? []).join('');

const CODE = /```[\s\S]*?```|`[^`\n]+`/g;
const LINK = /https?:\/\/[^\s<>"'`，。！？；、（）「」《》]+/g;
const FOLDER = /[!-~]*[\\/][!-~]*/g; // Such as ~/project/src or C:\project\src.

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

// A translation that leaves parts out on purpose may still not contain anything new.
function invented(original, translation) {
  const known = plain(original);
  const unknown = (items) => items.filter((item) => !known.includes(plain(item)));
  return [
    ...unknown(find(translation, CODE)).map((code) => `code not in the original: ${code}`),
    ...unknown(links(translation)).map((link) => `link not in the original: ${link}`),
    // "Three" may become 3, so single digits prove nothing.
    ...unknown(numbers(withoutMonths(prose(translation))).filter((number) => number.length > 1))
      .map((number) => `number not in the original: ${number}`),
  ];
}

export function findDoubts(original, translation, language, { shortened = false } = {}) {
  const before = prose(original);
  const after = prose(translation);
  const doubts = shortened ? invented(original, translation) : [
    ...missing(find(original, CODE), find(translation, CODE)).map((code) => `code changed or missing: ${code}`),
    ...missing(links(original), links(translation)).map((link) => `link changed or missing: ${link}`),
    ...missing(numbers(withoutMonths(before)), numbers(after)).map((number) => `number changed or missing: ${number}`),
  ];
  // Folders are the same in every language, and a short piece of the screen can be only names.
  const words = after.replace(FOLDER, ' ');
  if (!looksLike(words, language) && !(shortened && plain(words).length < 20)) doubts.push(`not written in ${languageName(language)}`);
  return doubts;
}
