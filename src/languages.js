const names = new Intl.DisplayNames('en', { type: 'language' });

// Unicode has one script for all Chinese characters, and some languages mix several scripts.
const SCRIPTS = {
  Hans: ['Hani'],
  Hant: ['Hani'],
  Jpan: ['Hani', 'Hira', 'Kana'],
  Kore: ['Hang', 'Hani'],
};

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
  const { script } = new Intl.Locale(code).maximize();
  const own = (SCRIPTS[script] ?? [script]).map((name) => `\\p{Script=${name}}`).join('|');
  const letters = text.match(/\p{L}/gu)?.length ?? 0;
  const ownLetters = text.match(new RegExp(own, 'gu'))?.length ?? 0;
  return letters < 5 || ownLetters / letters >= 0.1;
}
