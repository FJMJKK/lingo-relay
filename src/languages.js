const names = new Intl.DisplayNames('en', { type: 'language' });

// Unicode has one script for all Chinese characters, and some languages mix several scripts.
const SCRIPTS = {
  Hans: ['Hani'],
  Hant: ['Hani'],
  Jpan: ['Hani', 'Hira', 'Kana'],
  Kore: ['Hang', 'Hani'],
};

function scriptsOf(code) {
  const { script } = new Intl.Locale(code).maximize();
  return SCRIPTS[script] ?? [script];
}
const inScripts = (scripts) => new RegExp(scripts.map((name) => `\\p{Script=${name}}`).join('|'), 'gu');

// Turns a language code such as "zh-Hant" into its English name, "Traditional Chinese".
export function languageName(code) {
  let name;
  try {
    name = names.of(code);
  } catch {
    // Not a valid code. Reported below, together with codes that have no name.
  }
  if (!name || name === code) {
    throw new Error(`Unknown language code "${code}". Use a code such as en, es, zh-Hans or zh-Hant.`);
  }
  return name;
}

// False when almost none of the letters belong to the language's writing system.
// It can't tell apart languages that share one, such as English and Spanish.
export function looksLike(text, code) {
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  const ownLetters = text.match(inScripts(scriptsOf(code)))?.length ?? 0;
  return letters < 5 || ownLetters / letters >= 0.1;
}

// Whether something you typed may have to be translated. Your letters show it if the program's
// language uses other ones. If both use the same, like Spanish and English, only the translator can
// tell, so then it gets everything longer than one word.
export function needsTranslation(text, me, terminal) {
  const theirs = scriptsOf(terminal);
  if (/\p{L}/u.test(text.replace(inScripts(theirs), ''))) return true;
  if (!scriptsOf(me).some((name) => theirs.includes(name))) return false;
  const words = [...new Intl.Segmenter(me, { granularity: 'word' }).segment(text)].filter(({ isWordLike }) => isWordLike);
  return words.length > 1;
}
