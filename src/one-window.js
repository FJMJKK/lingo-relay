// One window for everything. Your shell and the programs in it run as usual, and each translation
// appears right under its original. What you type in your language is translated when you press Enter.

import { setTimeout as wait } from 'node:timers/promises';
import { styleText } from 'node:util';
import { add, create, read } from './conversation.js';
import { languageName, needsTranslation } from './languages.js';
import { createMemory } from './memory.js';
import { createScreen, letters } from './screen.js';
import { conversations } from './settings.js';
import { startShell, typeMessage } from './terminal.js';
import { translate, translateParts } from './translate.js';
import { createTyping } from './typing.js';
import { compose, draw, widths, withoutSign, wrap } from './view.js';

const SHELL = /^-?(?:ba|z|fi|da|k|c|tc)?sh$|^(?:nu|pwsh|powershell)/;
const MOUSE = /\x1b\[<(\d+);(\d+);(\d+)([Mm])/g;
const STOP = ['\x1b', '\x1b[27u', '\x03', '\x1b[99;5u']; // Esc and Ctrl+C.
const WHEEL_LINES = 3;
const RETRY = 10_000; // How long to wait after the translation service failed.
const REQUEST = 400; // Several short requests at once are faster than a long one.
const ECHO = 2000; // How long it may take until typed text appears.

export function openOneWindow({ me, terminal: theirs, service }) {
  const { stdin, stdout } = process;
  if (!stdin.isTTY || !stdout.isTTY) throw new Error('Run this in a terminal window.');
  const size = () => ({ cols: stdout.columns, rows: Math.max(1, stdout.rows - 1) }); // The last line is ours.
  const screen = createScreen(size(), 5000);
  const { terminal } = screen;
  terminal.unicode.register(widths);
  terminal.unicode.activeVersion = widths.version;
  const conversation = create(conversations, { me, terminal: theirs });
  const program = startShell(size());
  const save = (message) => add(conversation, { ...message, model: service.model });
  const options = () => ({ history: read(conversation).slice(1), service });
  const memory = createMemory();
  const typing = createTyping();
  const typedLines = new Set(); // The letters of what you typed before.

  // ---- What the window shows ----

  let view = { lines: [], parts: [] };
  let up; // How many lines the window is scrolled back, once the wheel has been used.
  let drawn = []; // What each line of the window shows now.
  let cursorShown = true;
  let running = 0;
  let message = '';
  let painting;
  const paintSoon = () => { painting ??= setTimeout(paint, 10); };
  const say = (text = '') => { message = text; paintSoon(); };

  // A question keeps its translation when its answer is typed after it.
  function find(key) {
    const isAnswer = (typed) => typed && key.endsWith(typed) && memory.find(key.slice(0, -typed.length));
    const answer = !memory.find(key) && [letters(typing.text), ...typedLines].find(isAnswer);
    return memory.find(answer ? key.slice(0, -answer.length) : key);
  }

  function under({ key, indent }) {
    const found = find(key);
    if (!found) return [];
    const { cols } = size();
    const edge = Math.min(indent, cols >> 1);
    const rows = (text, color) => text.split('\n').filter((line) => line.trim())
      .flatMap((line) => wrap(line, cols - edge - 1))
      .map((row) => ' '.repeat(edge) + styleText(color, row));
    return [...rows(found.translation, 'cyan'), ...rows(found.doubts?.length ? `! Check this one: ${found.doubts.join('; ')}` : '', 'yellow')];
  }

  function paint() {
    painting = undefined;
    const { cols, rows } = size();
    view = compose(terminal, { height: rows, up, under, isTyped: (key) => typedLines.has(key) });
    const buffer = terminal.buffer.active;
    const lines = view.lines.map(({ text, y }) => (text === undefined ? draw(buffer.getLine(y), cols) : `${text}\x1b[K`));
    while (lines.length < rows) lines.push('\x1b[K');
    const about = `lingo-relay · ${languageName(theirs)} + ${languageName(me)}${running ? ' · translating…' : ''}`;
    lines.push(`${styleText(message ? 'yellow' : 'dim', wrap(message || about, cols - 1)[0])}\x1b[K`);

    const changed = lines.map((line, row) => (line === drawn[row] ? '' : `\x1b[${row + 1};1H${line}`)).join('');
    drawn = lines;
    const row = view.lines.findIndex(({ text, y }) => text === undefined && y === buffer.baseY + buffer.cursorY);
    // Even a hidden cursor has to be in the right place, because that is where an input method for
    // Chinese or Japanese opens.
    const place = row < 0 ? '' : `\x1b[${row + 1};${Math.min(buffer.cursorX, cols - 1) + 1}H`;
    stdout.write(`${changed && '\x1b[?25l'}${changed}${passModes()}${place}\x1b[?25${cursorShown && place ? 'h' : 'l'}`);
  }

  // ---- What the program and the real terminal tell each other ----

  let modes = {};
  function passModes() {
    const { mouseTrackingMode: mouse, bracketedPasteMode, sendFocusMode, applicationCursorKeysMode } = terminal.modes;
    const now = {
      1: applicationCursorKeysMode,
      1004: sendFocusMode,
      2004: bracketedPasteMode,
      1003: mouse === 'any',
      1002: mouse === 'drag',
      1000: !['any', 'drag'].includes(mouse), // Always there, because the wheel has to scroll this window.
    };
    const changed = Object.keys(now).filter((mode) => Boolean(now[mode]) !== Boolean(modes[mode]));
    modes = now;
    // Off first, because turning off one way to use the mouse can turn off all of them.
    return [false, true].flatMap((on) => changed.filter((mode) => Boolean(now[mode]) === on).map((mode) => `\x1b[?${mode}${on ? 'h' : 'l'}`)).join('');
  }

  const pass = (text) => { stdout.write(text); return true; };
  for (const id of [
    { final: 'c' }, { prefix: '>', final: 'c' }, { prefix: '>', final: 'q' }, // Which terminal is this?
    { prefix: '?', final: 'u' }, { prefix: '>', final: 'u' }, { prefix: '<', final: 'u' }, { prefix: '=', final: 'u' }, { prefix: '>', final: 'm' }, // How are keys sent?
    { intermediates: ' ', final: 'q' }, // The shape of the cursor.
  ]) {
    terminal.parser.registerCsiHandler(id, (values) => pass(`\x1b[${id.prefix ?? ''}${values.join(';').replace(/^0$/, '')}${id.intermediates ?? ''}${id.final}`));
  }
  for (const final of ['h', 'l']) {
    terminal.parser.registerCsiHandler({ prefix: '?', final }, (values) => {
      if (values.includes(25)) cursorShown = final === 'h';
      if (values.includes(2031)) pass(`\x1b[?2031${final}`); // Tell me when dark mode starts or ends.
      return false; // The screen needs these as well.
    });
  }
  // The title, colors, the folder, notifications and the clipboard.
  for (const code of [0, 1, 2, 4, 7, 9, 10, 11, 12, 52, 99, 104, 110, 111, 112, 777]) {
    terminal.parser.registerOscHandler(code, (data) => pass(`\x1b]${code};${data}\x07`));
  }
  terminal.onBell(() => pass('\x07'));
  terminal.onData((data) => program.write(data)); // Such as where the cursor is.
  program.onData((data) => screen.write(data, paintSoon));

  // ---- Translating what the program says ----

  const asked = new Set();
  let notBefore = 0;
  function translateNew() {
    if (Date.now() < notBefore) return;
    const mine = letters(typing.text); // Not finished, and not for you.
    const isMine = ({ key }) => mine && (key.endsWith(mine) || (mine.length > 5 && key.includes(mine)));
    const groups = [];
    let length = Infinity;
    for (const part of memory.waiting(view.parts)) {
      if (asked.has(part.key) || isMine(part) || find(part.key)) continue;
      asked.add(part.key);
      if (length + part.text.length > REQUEST) length = groups.push([]) && 0;
      groups.at(-1).push(part);
      length += part.text.length;
    }
    groups.forEach(translateGroup);
  }
  async function translateGroup(parts) {
    running += 1;
    paintSoon();
    try {
      const results = await translateParts(parts.map(({ text }) => text), { from: theirs, to: me, ...options() });
      results.forEach(({ translation, doubts }, index) => {
        const { key, text } = parts[index];
        if (!translation) return memory.leaveOut(key);
        memory.set(key, { translation: withoutSign(translation), doubts });
        save({ from: 'terminal', original: text, translation, doubts });
      });
      message = '';
    } catch (error) {
      message = error.message;
      notBefore = Date.now() + RETRY;
    }
    parts.forEach(({ key }) => asked.delete(key));
    running -= 1;
    paintSoon();
  }

  // ---- Typing ----

  // What stands before the cursor, from the start of the line or the box you type in.
  function beforeCursor() {
    const { baseY, cursorY, cursorX } = terminal.buffer.active;
    const buffer = terminal.buffer.active;
    let y = baseY + cursorY;
    let text = buffer.getLine(y).translateToString(true, 0, cursorX);
    while (y > 0 && letters(buffer.getLine(y - 1).translateToString(true))) {
      y -= 1;
      text = buffer.getLine(y).translateToString(true) + text;
    }
    return text;
  }

  // The end is enough, because a long text may not fit in the box you type in.
  const lastTyped = () => letters(typing.beforeCursor).slice(-100);

  // Forgets keys that never became text, such as a number that answered a menu, and text that the
  // program has cleared.
  function forgetGone() {
    const line = beforeCursor();
    if (/\[Pasted/i.test(line)) return; // Some programs show long pasted text like this.
    const typed = lastTyped();
    const there = letters(line);
    let size = typed.length;
    while (size && !there.endsWith(typed.slice(-size))) size -= 1;
    if (size === typed.length) return;
    // A program that hides the cursor may have left it somewhere else.
    if (!size && !cursorShown && letters(screen.visible()).includes(typed)) return;
    while (lastTyped().length > size) typing.dropFirst();
  }

  let pressedAt = 0;
  function type(data) {
    if (Date.now() - pressedAt > ECHO) forgetGone();
    pressedAt = Date.now();
    typing.press(data);
    program.write(data);
  }

  // Sends what is there without changing it.
  function submit() {
    const mine = letters(typing.text);
    if (mine) {
      for (const key of [mine, ...view.parts.map((part) => part.key).filter((each) => each.endsWith(mine))]) {
        typedLines.add(key);
        if (!memory.find(key)) memory.set(key, null);
      }
    }
    typing.clear();
    program.write('\r');
  }

  // Takes away what you typed, and types the translation instead.
  async function replace(original, translation) {
    const typed = letters(typing.text).slice(-100);
    program.write((modes[1] ? '\x1bOC' : '\x1b[C').repeat(typing.toEnd) + '\x7f'.repeat(typing.length));
    typing.clear();
    for (let tries = 0; tries < 40 && letters(beforeCursor()).endsWith(typed); tries += 1) await wait(25);
    // Your own words appear under the translation, line by line if possible.
    const [mine, sent] = [original, translation].map((text) => text.split('\n').filter((line) => line.trim()));
    const pairs = mine.length === sent.length ? sent.map((line, index) => [line, mine[index]]) : [[translation, original]];
    for (const [line, words] of pairs) {
      memory.set(letters(line), { translation: words, typed: true });
      typedLines.add(letters(line));
    }
    if (!await typeMessage(translation, { write: (data) => program.write(data), screen })) {
      throw new Error("the program isn't waiting for text.");
    }
  }

  let held; // Keys that wait until your message is translated.
  let stop;
  async function enter() {
    if (typing.text.endsWith('\\')) { // This starts a new line in most programs.
      typing.press('\x7f\n');
      return program.write('\r');
    }
    // Text that has to be translated gets more time to appear, for example over a slow connection.
    const patience = needsTranslation(typing.text, me, theirs) ? ECHO : 300;
    while (Date.now() - pressedAt < patience && !letters(beforeCursor()).endsWith(lastTyped())) await wait(20);
    forgetGone();
    const original = typing.text.trim();
    const atShell = process.platform !== 'win32' && SHELL.test(program.process); // Windows can't tell.
    if (!original || atShell || !needsTranslation(original, me, theirs)) return submit();

    say('Translating what you typed. Press Esc to stop.');
    const stopped = new Promise((resolve) => { stop = resolve; });
    const result = await Promise.race([translate(original, { from: me, to: theirs, prompt: 'typed.md', ...options() }), stopped]);
    if (!result) return say();
    say(result.doubts.length ? `! Check this one: ${result.doubts.join('; ')}` : '');
    if (result.translation === original) return submit();
    await replace(original, result.translation);
    save({ from: 'me', original, ...result });
  }

  // The mouse belongs to the program, but the wheel first shows lines that didn't fit in the window.
  function moveMouse(data) {
    const { mouseTrackingMode, applicationCursorKeysMode } = terminal.modes;
    const { type: kind, baseY } = terminal.buffer.active;
    return data.replace(MOUSE, (event, button, x, y, action) => {
      const turn = { 64: WHEEL_LINES, 65: -WHEEL_LINES }[button & 67] ?? 0;
      if (turn > 0 ? view.more : turn < 0 && view.up > 0) {
        up = Math.max(0, view.up + turn);
        view.up = up; // Another step may come before the window is drawn again.
        paintSoon();
        return '';
      }
      const line = (view.lines[y - 1] ?? view.lines.at(-1))?.y ?? baseY;
      if (mouseTrackingMode !== 'none') return `\x1b[<${button};${x};${line - baseY + 1}${action}`;
      if (!turn || kind !== 'alternate') return '';
      return `\x1b${applicationCursorKeysMode ? 'O' : '['}${turn > 0 ? 'A' : 'B'}`.repeat(WHEEL_LINES);
    });
  }

  function onKeys(input) {
    if (held !== undefined) {
      if (STOP.includes(input)) stop();
      else held += input;
      return;
    }
    const data = moveMouse(input);
    if (!data) return;
    if (data === input && up !== undefined) {
      up = undefined;
      paintSoon();
    }
    if (!/(?:^|[^\x1b])\r$/.test(data) || typing.pasting) return type(data);
    if (data.length > 1) type(data.slice(0, -1));
    held = '';
    enter().catch((error) => say(`Not sent: ${error.message}`)).finally(() => {
      const rest = held;
      held = undefined;
      if (rest) onKeys(rest);
    });
  }

  // ---- Start and end ----

  const restore = () => stdout.write(`\x1b[?1l\x1b[?1000l\x1b[?1002l\x1b[?1003l\x1b[?1004l\x1b[?1006l\x1b[?2004l\x1b[?2031l\x1b[0m\x1b[?25h\x1b[?1049l`);
  process.on('exit', restore);
  program.onExit(({ exitCode }) => process.exit(exitCode));
  for (const signal of ['SIGHUP', 'SIGTERM']) process.on(signal, () => process.exit(0));

  stdout.write('\x1b[?1049h\x1b[2J\x1b[?1006h');
  stdin.setRawMode(true).setEncoding('utf8').on('data', onKeys);
  stdout.on('resize', () => {
    program.resize(size().cols, size().rows);
    screen.resize(size());
    drawn = [];
    paintSoon();
  });
  setInterval(translateNew, 150);
  paintSoon();
}
