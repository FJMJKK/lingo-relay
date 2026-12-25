// The lingo-relay window. You type here in your language, and read here what the terminal says.

import readline from 'node:readline';
import { PassThrough } from 'node:stream';
import { setTimeout as wait } from 'node:timers/promises';
import { styleText } from 'node:util';
import { add, create, read } from './conversation.js';
import { languageName } from './languages.js';
import { join } from './link.js';
import { letters } from './screen.js';
import { conversations, file as settingsFile, terminals } from './settings.js';
import { openTerminalWindow } from './terminal.js';
import { translate } from './translate.js';

// Lines that arrive within this many milliseconds were pasted together, so they are one message.
const PASTE_PAUSE = 50;
// On an empty line these keys go to the terminal: Enter, Esc, Tab, Shift+Tab and the arrows.
const KEYS = ['\r', '\x1b', '\t', '\x1b[Z', '\x1b[A', '\x1b[B', '\x1b[C', '\x1b[D'];

// A short reply such as "Done." or "42". It is never clutter, but the translator may think so.
const SHORT_REPLY = /^[^\p{L}\p{N}]*[\p{L}\p{N}][\p{L}\p{N}\s.,:;!?¿¡'’"-]{0,40}$/u;

const indent = (text) => text.replaceAll('\n', '\n  ');

export async function openWindow({ me, terminal, both, service }) {
  const { stdin, stdout } = process;
  const interactive = Boolean(stdin.isTTY && stdout.isTTY);
  const typing = new PassThrough();
  const input = readline.createInterface({ input: typing, output: stdout, terminal: interactive, prompt: '> ' });
  let closed = false;

  // Writes above the line being typed, then puts that line back.
  function print(text) {
    const busy = interactive && !closed;
    if (busy) {
      readline.moveCursor(stdout, 0, -input.getCursorPos().rows);
      readline.cursorTo(stdout, 0);
      readline.clearScreenDown(stdout);
      input.prevRows = 0; // Otherwise readline moves up again and overwrites the new text.
    }
    stdout.write(`${text}\n`);
    if (busy) input.prompt(true);
  }
  const note = (text, color = 'dim') => print(styleText(color, `  ${indent(text)}`));

  let conversation;
  const convert = (text, options) =>
    translate(text, { ...options, history: read(conversation).slice(1), service });
  const save = (message) => add(conversation, { ...message, model: service.model });
  const warn = (doubts) => { if (doubts.length) note(`! Check this one: ${doubts.join('; ')}`, 'yellow'); };

  // What the terminal says. Text that arrives during a translation goes into the next one.
  let unread = [];
  // What the translator left out once, such as a status line, is left out again without asking it.
  const ignored = [];
  const isNew = (line) => letters(line).length < 8 || !ignored.some((text) => text.includes(letters(line)));
  let reading = Promise.resolve();
  async function readTerminal() {
    if (!unread.length) return;
    const original = unread.join('\n\n').split('\n').filter(isNew).join('\n').trim();
    unread = [];
    if (!letters(original)) return;
    try {
      let { translation, doubts } = await convert(original, { from: terminal, to: me, prompt: 'screen.md' });
      if (/^\W*NOTHING\W*$/.test(translation)) {
        if (!SHORT_REPLY.test(original)) {
          ignored.push(letters(original));
          return;
        }
        ({ translation } = await convert(original, { from: terminal, to: me, prompt: 'typed.md' }));
      }
      if (both) note(original);
      print(`< ${indent(translation)}`);
      warn(doubts);
      save({ from: 'terminal', original, translation, doubts });
    } catch (error) {
      note(`${error.message}\nNot translated:\n${original}`, 'red');
    }
  }

  let typed; // Reports whether the terminal accepted the message.
  const onMessage = (message) => {
    if ('typed' in message) return typed?.(message.typed);
    unread.push(message.text);
    reading = reading.then(readTerminal);
  };
  const onClose = () => {
    if (closed) return;
    note('The terminal window was closed.');
    input.close();
  };

  let link = await join(terminals, onMessage, onClose);
  if (!link) {
    print('Opening a terminal window...');
    openTerminalWindow(create(conversations, { me, terminal }));
    for (let tries = 1; !link; tries += 1) {
      if (tries === 50) print('No window yet. Open another terminal window yourself and run: lingo-relay here');
      await wait(300);
      link = await join(terminals, onMessage, onClose);
    }
  }
  conversation = link.hello.conversation;
  print(`Connected. Start any program in the terminal window, or type its name here.
You read ${languageName(me)}. The terminal gets ${languageName(terminal)}.
Change this with --me and --terminal, or in ${settingsFile}
On an empty line, the arrow keys, Enter and Esc go to the terminal. Ctrl+C leaves.
`);

  async function send(text) {
    const asIs = /^[!-~]$/.test(text) || text.startsWith('/'); // A single key or a command.
    const { translation, doubts } = asIs
      ? { translation: text, doubts: [] }
      : await convert(text, { from: me, to: terminal, prompt: 'typed.md' });
    if (!asIs) note(translation);
    warn(doubts);
    const accepted = new Promise((resolve) => { typed = resolve; });
    link.send({ text: translation });
    if (!await accepted) {
      throw new Error("Not sent: the terminal isn't waiting for text. If it shows a menu, answer with a number, or with the arrow keys and Enter.");
    }
    if (!asIs) save({ from: 'me', original: text, translation, doubts });
  }

  let sending = Promise.resolve();
  let lines = [];
  let pause;
  function submit() {
    const text = lines.join('\n').trim();
    lines = [];
    if (text) sending = sending.then(() => send(text)).catch((error) => note(error.message, 'red'));
  }

  input.on('line', (line) => {
    lines.push(line);
    clearTimeout(pause);
    pause = setTimeout(() => {
      // Text left on the line means the end of a pasted message is still waiting for Enter.
      if (!input.line) submit();
    }, PASTE_PAUSE);
    if (interactive) input.prompt();
  });
  input.on('SIGINT', () => input.close());
  input.on('close', async () => {
    clearTimeout(pause);
    submit();
    await sending;
    closed = true;
    if (interactive) stdout.write('\nThe terminal window keeps running. To connect again, run: lingo-relay\n');
    process.exit();
  });

  if (interactive) {
    stdin.setRawMode(true);
    input.prompt();
  }
  stdin.on('data', (data) => {
    if (interactive && !input.line && !lines.length && KEYS.includes(String(data))) link.send({ key: String(data) });
    else typing.write(data);
  });
  stdin.on('end', () => typing.end());
}
