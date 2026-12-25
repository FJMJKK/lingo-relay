// One terminal window of a conversation. It doesn't know what translates, or whether a person
// or an agent is on the other side.

import readline from 'node:readline';
import { styleText } from 'node:util';
import { add, follow, read } from './conversation.js';
import { translate } from './translate.js';

// Lines that arrive within this many milliseconds were pasted together, so they are one message.
const PASTE_PAUSE = 50;

const indent = (text) => text.replaceAll('\n', '\n  ');

// side is 'me' or 'other'. answer is only given when an agent replies to what you send.
export function openWindow({ file, side, service, answer }) {
  const otherSide = side === 'me' ? 'other' : 'me';
  const [languages] = read(file);
  const terminal = Boolean(process.stdin.isTTY && process.stdout.isTTY);
  const input = readline.createInterface({ input: process.stdin, output: process.stdout, terminal, prompt: '> ' });
  let opened = false;
  let closed = false;

  // Writes above the line being typed, then puts that line back.
  function print(text) {
    const typing = terminal && !closed;
    if (typing) {
      readline.moveCursor(process.stdout, 0, -input.getCursorPos().rows);
      readline.cursorTo(process.stdout, 0);
      readline.clearScreenDown(process.stdout);
      input.prevRows = 0; // Otherwise readline moves up again and overwrites the new text.
    }
    process.stdout.write(`${text}\n`);
    if (typing) input.prompt(true);
  }

  function show({ from, original, translation, doubts = [] }) {
    if (!from) return; // The first record only describes the conversation.
    const sent = from === side;
    const lines = [sent ? styleText('dim', `  ${indent(translation)}`) : `< ${indent(translation)}`];
    // What you just typed is already on the screen. Messages from earlier aren't.
    if (sent && !opened) lines.unshift(`> ${indent(original)}`);
    if (doubts.length) lines.push(styleText('yellow', `  ! Check this one: ${doubts.join('; ')}`));
    if (doubts.length && !sent) lines.push(styleText('dim', `  Original: ${indent(original)}`));
    print(lines.join('\n'));
  }

  const convert = (text, from, to) =>
    translate(text, { from: languages[from], to: languages[to], history: read(file).slice(1), service });

  function save(message) {
    add(file, { ...message, model: service.model });
    update();
  }

  async function send(text) {
    const sent = await convert(text, side, otherSide).catch((error) => {
      throw new Error(`Not sent. ${error.message}`, { cause: error });
    });
    save({ from: side, original: text, ...sent });
    if (!answer) return;

    print(styleText('dim', '  Waiting for an answer...'));
    const reply = await answer(sent.translation);
    // The answer took time and quota, so keep it even when it can't be translated.
    const received = await convert(reply.text, otherSide, side).catch((error) => ({
      translation: reply.text,
      doubts: [`not translated: ${error.message}`],
    }));
    save({ from: otherSide, original: reply.text, ...received, session: reply.session });
  }

  let queue = Promise.resolve();
  let lines = [];
  let pause;

  function submit() {
    const text = lines.join('\n').trim();
    lines = [];
    if (!text) return;
    queue = queue.then(() => send(text)).catch((error) => print(styleText('red', `  ${error.message}`)));
  }

  input.on('line', (line) => {
    lines.push(line);
    clearTimeout(pause);
    pause = setTimeout(() => {
      // Text left on the line means the end of a pasted message is still waiting for Enter.
      if (!input.line) submit();
    }, PASTE_PAUSE);
    if (terminal) input.prompt();
  });

  input.on('close', async () => {
    closed = true;
    clearTimeout(pause);
    submit();
    await queue; // Finish what was already entered.
    stop();
  });

  // Leaving at once also stops an agent that is still working.
  input.on('SIGINT', () => process.exit());
  for (const signal of ['SIGINT', 'SIGTERM', 'SIGHUP']) process.on(signal, () => process.exit());

  const { update, stop } = follow(file, show);
  opened = true;
  if (terminal) input.prompt();
}
