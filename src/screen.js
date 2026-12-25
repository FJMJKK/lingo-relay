// Works out what is new on a terminal screen. It only looks at the text, never at which program
// wrote it, so it works with anything that runs in a terminal.

import headless from '@xterm/headless';

const SETTLED = 600; // Text that hasn't changed for this many milliseconds is finished.
const PAUSE = 1500; // The same for a program that may only have stopped for a moment.
const REDRAWN = 500; // A line that is back within this time was only drawn again.
const MOVED = 1000; // How soon after a new window size or scrolling old text appears again.
const PRESSED = 500; // Text that changes this soon after a key was pressed shows what was typed.
const ANIMATED = 3000; // A line that keeps changing faster than this is a clock or a spinner.
const MAX_LINES = 300;

export const letters = (text) => (text.normalize('NFKC').match(/[\p{L}\p{N}]/gu) ?? []).join('');
const words = (text) => (text.match(/\p{L}/gu) ?? []).join('');

// How sure it is that two lines are the same one. Lines that differ only in numbers or symbols,
// such as a running clock, count as the same.
function likeness(a, b) {
  if (a.text === b.text) return a.letters ? 3 + a.letters.length : 1;
  return a.words && a.words === b.words ? 2 : 0;
}

// Finds each line on the earlier screen, so a line that only moved isn't new.
function match(before, after) {
  const found = [];
  while (found.length < Math.min(before.length, after.length)
    && before[found.length].text === after[found.length].text) found.push(before[found.length]);
  const old = before.slice(found.length);
  const now = after.slice(found.length);
  const width = now.length + 1;
  const best = new Int32Array((old.length + 1) * width);
  for (let i = old.length - 1; i >= 0; i -= 1) {
    for (let j = now.length - 1; j >= 0; j -= 1) {
      const gain = likeness(old[i], now[j]);
      best[i * width + j] = Math.max(
        best[(i + 1) * width + j],
        best[i * width + j + 1],
        gain && gain + best[(i + 1) * width + j + 1],
      );
    }
  }
  const start = found.length;
  for (let i = 0, j = 0; i < old.length && j < now.length;) {
    const gain = likeness(old[i], now[j]);
    if (gain && best[i * width + j] === gain + best[(i + 1) * width + j + 1]) {
      found[start + j] = old[i];
      i += 1;
      j += 1;
    } else if (best[(i + 1) * width + j] >= best[i * width + j + 1]) i += 1;
    else j += 1;
  }
  return found;
}

export function createScreen(size, scrollback = 1000) {
  const terminal = new headless.Terminal({ ...size, scrollback, allowProposedApi: true });
  const known = { normal: [], alternate: [] };
  let typed = []; // The letters lingo-relay typed itself, until they have shown up on the screen.
  let shown = ''; // The letters of everything reported or typed so far.
  let gone = []; // Finished lines that have just disappeared.
  let movedAt = -Infinity; // When the window last got a new size, or someone last scrolled in it.
  let pressedAt = -Infinity; // When a key was last pressed.
  const prompts = new Set(); // Lines that wait for input, such as "$ " or "Your name: ".

  function lines() {
    const buffer = terminal.buffer.active;
    const all = [];
    for (let y = Math.max(0, buffer.length - MAX_LINES); y < buffer.length; y += 1) {
      const line = buffer.getLine(y);
      const text = line.translateToString(true);
      if (line.isWrapped && all.length) all.at(-1).text += text;
      else all.push({ text });
      all.at(-1).typing = y === buffer.baseY + buffer.cursorY && buffer.cursorX >= text.length;
    }
    return all.map((line) => ({ ...line, text: line.text.trimEnd() }));
  }

  function refresh(now) {
    const kind = terminal.buffer.active.type;
    const after = lines().map((line) => ({ ...line, letters: letters(line.text), words: words(line.text), since: now, done: false, changes: 0 }));
    const found = match(known[kind], after);
    const kept = new Set(found);
    const lost = known[kind].filter((line) => line.done && line.letters && !kept.has(line));
    gone = [...gone.filter((line) => now - line.lost < REDRAWN), ...lost.map((line) => ({ ...line, lost: now }))];
    const top = after.findIndex((line, index) => line.letters && found[index]);
    // A line that waits for input is worth reading. What someone types after it is not.
    const byHand = ({ text, typing }) => typing && now - pressedAt < PRESSED
      && [...prompts].some((prompt) => text !== prompt && text.startsWith(prompt));
    after.forEach((line, index) => {
      line.byHand = byHand(line);
      const earlier = found[index] ?? gone.find(({ text }) => text === line.text);
      if (!earlier) {
        // Only text that appears like this can be old text that came back. Anything else is new, even
        // if it says the same as before, such as a question that is asked again.
        line.moved = now - movedAt < MOVED;
        line.above = index < top;
        return;
      }
      Object.assign(line, { since: earlier.since, done: earlier.done, moved: earlier.moved, above: earlier.above, changes: earlier.changes });
      if (line.text === earlier.text) {
        line.byHand = earlier.byHand;
        return;
      }
      // The same words, but another number or symbol. One change is new text. Several quick ones are
      // a clock, a spinner or a progress bar. A line that only got longer is still being written.
      if (!line.text.startsWith(earlier.text)) line.changes = now - earlier.since < ANIMATED ? earlier.changes + 1 : 0;
      line.done &&= line.letters === earlier.letters;
      line.since = now;
    });
    // A program that uses the whole window keeps no older lines, so read the ones that just left it.
    const first = known[kind].findIndex((line) => line.letters && kept.has(line));
    const left = kind === 'alternate' ? known[kind].slice(0, Math.max(first, 0)).filter((line) => !line.done) : [];
    known[kind] = after;
    return { all: after, left };
  }

  // A typed message shows up once, sometimes cut into several lines or after a prompt such as "$ ".
  function wasTyped({ text }) {
    const prompt = [...prompts].find((start) => text.startsWith(start)) ?? '';
    const line = letters(text.slice(prompt.length));
    const index = line ? typed.findIndex((rest) => rest === line || (line.length > 7 && rest.startsWith(line))) : -1;
    if (index < 0) return false;
    typed[index] = typed[index].slice(line.length);
    typed = typed.filter(Boolean);
    return true;
  }

  return {
    terminal,
    write: (data, done) => terminal.write(data, done),
    resize: ({ cols, rows }, now = Date.now()) => { terminal.resize(cols, rows); movedAt = now; },
    // Keys that go to the program. The mouse wheel, Page Up and Page Down move old text into view.
    input: (data, now = Date.now()) => {
      pressedAt = now;
      if (/\x1b\[(<6[45];|[56]~)/.test(data)) movedAt = now;
    },
    get pasteMode() { return terminal.modes.bracketedPasteMode; },
    get cursor() {
      const { cursorX, cursorY, baseY } = terminal.buffer.active;
      return { x: cursorX, y: baseY + cursorY };
    },
    character: ({ x, y }) => terminal.buffer.active.getLine(y)?.getCell(x)?.getChars() ?? '',
    visible: () => {
      const { baseY } = terminal.buffer.active;
      return Array.from({ length: terminal.rows }, (_, y) => terminal.buffer.active.getLine(baseY + y)?.translateToString(true) ?? '').join('\n');
    },
    willType: (text) => { typed = [...typed, letters(text)].slice(-5); },
    // Everything on the screen counts as new again, for a lingo-relay window that has just opened.
    forget: () => { known.normal = []; known.alternate = []; gone = []; shown = ''; },

    // Returns the new text once it is finished, or nothing.
    takeNew(now = Date.now()) {
      const { all, left } = refresh(now);
      const animated = (line) => line.changes > 1;
      // While a spinner runs, or in the middle of a line, the program probably goes on writing.
      const busy = all.some((line) => animated(line) && now - line.since < PAUSE);
      const unfinished = (line) => busy || (line.typing && /[\p{L}\p{N},]$/u.test(line.text));
      const moving = all.findIndex((line) => line.letters && !line.done && !animated(line)
        && now - line.since < (unfinished(line) ? PAUSE : SETTLED));
      // While something is still being written, only whole paragraphs before it are finished. That
      // would take too long if the paragraph is already leaving the window.
      const paragraphs = left.length ? moving : all.slice(0, Math.max(moving, 0)).findLastIndex((line) => !line.letters);
      const end = moving < 0 ? all.length : paragraphs;
      const taken = [...left, ...all.slice(0, Math.max(end, 0)).filter((line) => !line.done)];
      taken.forEach((line) => { line.done = true; });

      // Text above everything else came back if nearly all of it has been there before. If not, it is
      // a long new text that filled the window at once, and may say some things again.
      const wasShown = (line) => shown.includes(line.letters);
      const size = (lines) => lines.reduce((sum, line) => sum + line.letters.length, 0);
      const above = taken.filter((line) => line.above && !animated(line));
      const cameBack = size(above.filter(wasShown)) > 0.8 * size(above);
      const isOld = (line) => (line.moved || (line.above && cameBack)) && wasShown(line);

      const read = taken.filter((line) => line.letters && !animated(line) && !isOld(line));
      const fresh = read.filter((line) => !wasTyped(line) && !line.byHand);
      taken.filter((line) => line.typing && line.text).forEach((line) => prompts.add(line.text));
      shown = (shown + read.map((line) => line.letters).join('')).slice(-50_000);
      if (!fresh.length) return '';
      return taken
        .filter((line) => !line.letters || fresh.includes(line))
        .map((line) => (line.letters ? line.text.replace(/^[\s│┃|]+(?=\S)|[\s│┃|]+$/gu, (edge) => ' '.repeat(edge.length)).trimEnd() : ''))
        .join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
    },
  };
}
