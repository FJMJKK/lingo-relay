#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { chooseLanguage } from '../src/choose.js';
import { create, latest } from '../src/conversation.js';
import { languageName } from '../src/languages.js';
import { review } from '../src/review.js';
import { openOneWindow } from '../src/one-window.js';
import { keyFor } from '../src/service.js';
import { conversations, file, loadSettings, pick, saveLanguages } from '../src/settings.js';
import { runTerminal } from '../src/terminal.js';
import { openWindow } from '../src/window.js';

const HELP = `Use any program in a terminal in your own language.

  lingo-relay                 Open a terminal, and a window that translates both ways
  lingo-relay one             Use a single window, with each translation under its original
  lingo-relay language        Choose the language you read
  lingo-relay here            Use the window you are in as the terminal
  lingo-relay review [file]   Look for mistakes in a saved conversation (default: the latest)

Options
  --me <code>         The language you read, such as ko, ja or zh-Hans. It is remembered.
  --terminal <code>   The language the terminal gets, such as en or es. It is remembered.
  --both              Show the original text above each translation
  --service <name>    What translates: deepseek, local, or one from your settings
  --help              Show this text

Your settings are in ${file}`;

async function main() {
  const { values: { help, ...options }, positionals: [command, target] } = parseArgs({
    allowPositionals: true,
    options: {
      me: { type: 'string' },
      terminal: { type: 'string' },
      both: { type: 'boolean' },
      service: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (help) return console.log(HELP);
  if (command && !['one', 'language', 'here', 'review'].includes(command)) {
    throw new Error(`There is no command "${command}". Run lingo-relay on its own, then start ${command} in the terminal window that opens.`);
  }

  const settings = loadSettings(options);
  if (command === 'language' || !settings.me) {
    settings.me = await chooseLanguage(settings.me);
    saveLanguages({ me: settings.me });
    if (command === 'language') {
      return console.log(`lingo-relay now translates into ${languageName(settings.me)}. If it is running, close it and start it again.`);
    }
    process.stdin.resume(); // The question has stopped it.
  }
  const { me, terminal, both } = settings;
  [me, terminal].forEach(languageName); // Stops here if a language code is wrong.
  if (command === 'here') return runTerminal(target ?? create(conversations, { me, terminal }));

  const service = pick(settings.services, settings.service, 'service');
  keyFor(service); // Report a missing key now, not after the first message.
  if (command === 'review') {
    const conversation = target ?? latest(conversations);
    if (!conversation) throw new Error('There is no conversation yet.');
    return review(conversation, service);
  }

  const { service: _, both: __, ...languages } = options;
  saveLanguages(languages);
  if (command === 'one') return openOneWindow({ me, terminal, service });
  return openWindow({ me, terminal, both, service });
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
