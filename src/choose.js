// Asks which language you read.

import readline from 'node:readline/promises';
import { languageName } from './languages.js';

const COMMON = ['en', 'es', 'fr', 'de', 'pt', 'ja', 'ko', 'zh-Hans', 'zh-Hant'];

// Everybody recognizes the name of a language in that language.
const ownName = (code) => new Intl.DisplayNames(code, { type: 'language' }).of(code);

// Returns the code of the chosen language. now is the current one, if there is one.
export async function chooseLanguage(now) {
  const { stdin: input, stdout: output } = process;
  if (!input.isTTY) throw new Error('Choose the language you read, for example with --me es.');
  const list = COMMON.map((code, index) => `  ${index + 1}  ${ownName(code)}${code === now ? '  (now)' : ''}`);
  console.log(`Which language do you want to read?\n\n${list.join('\n')}\n`);
  const question = readline.createInterface({ input, output });
  try {
    for (;;) {
      const answer = (await question.question('Type a number, or another code such as it or vi: ')).trim();
      const code = COMMON[answer - 1] ?? (answer || now);
      if (!code) continue;
      try {
        languageName(code);
        return code;
      } catch (error) {
        console.log(error.message);
      }
    }
  } finally {
    question.close();
  }
}
