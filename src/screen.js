// Works out what is new on a terminal screen. It only looks at the text, never at which program
// wrote it, so it works with anything that runs in a terminal.

import headless from '@xterm/headless';

const SETTLED = 600; // Text that hasn't changed for this many milliseconds is finished.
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

export function createScreen(size) {
  const terminal = new headless.Terminal({ ...size, scrollback: 1000, allowProposedApi: true });
  const known = { normal: [], alternate: [] };
  let typed = []; // The letters lingo-relay typed itself, until they have shown up on the screen.
  const echoes = new Set(); // Lines that showed what it typed. They can come back into view.
  let shown = ''; // The letters of everything reported so far.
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
    return all;
  }

  function refresh(now) {
    const kind = terminal.buffer.active.type;
    const after = lines().map((line) => ({ ...line, letters: letters(line.text), words: words(line.text), since: now, done: false }));
    match(known[kind], after).forEach((earlier, index) => {
      if (!earlier) return;
      const line = after[index];
      // Same words but another number or symbol: a clock, a spinner or a progress bar. A line that
      // only got longer is still being written.
      const animated = earlier.text !== line.text && !line.text.startsWith(earlier.text);
      Object.assign(line, { since: earlier.since, done: earlier.done, animated: earlier.animated || animated });
      if (line.text !== earlier.text && !animated) line.since = now;
    });
    known[kind] = after;
    return after;
  }

  // A typed message shows up once, sometimes cut into several lines or after a prompt such as "$ ".
  function wasTyped({ text }) {
    const prompt = [...prompts].find((start) => text.startsWith(start)) ?? '';
    const line = letters(text.slice(prompt.length));
    const index = line ? typed.findIndex((rest) => rest.startsWith(line)) : -1;
    if (index < 0) return echoes.has(text);
    if (/^[^\p{L}\p{N}]/u.test(text)) echoes.add(text);
    typed[index] = typed[index].slice(line.length);
    typed = typed.filter(Boolean);
    return true;
  }
  const wasShown = (fresh) => {
    const old = fresh.filter((line) => shown.includes(line.letters));
    return fresh.length >= 4 && old.length / fresh.length > 0.8;
  };

  return {
    write: (data, done) => terminal.write(data, done),
    resize: ({ cols, rows }) => terminal.resize(cols, rows),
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
    forget: () => { known.normal = []; known.alternate = []; shown = ''; },

    // Returns the new text once it is finished, or nothing.
    takeNew(now = Date.now()) {
      const all = refresh(now);
      const moving = all.findIndex((line) => line.letters && !line.done && now - line.since < SETTLED);
      // While something is still being written, only whole paragraphs before it are finished.
      const end = moving < 0 ? all.length : all.slice(0, moving).findLastIndex((line) => !line.letters);
      const taken = all.slice(0, Math.max(end, 0)).filter((line) => !line.done);
      taken.forEach((line) => { line.done = true; });

      // A line that waits for input is worth reading. What someone types after it is not.
      const typing = ({ text, typing: atEnd }) => atEnd && [...prompts].some((prompt) => text.trimEnd() !== prompt && text.startsWith(prompt));
      const fresh = taken.filter((line) => line.letters && !line.animated && !wasTyped(line) && !typing(line));
      taken.filter((line) => line.typing).forEach((line) => prompts.add(line.text.trimEnd()));
      if (!fresh.length || wasShown(fresh)) return '';
      shown = (shown + fresh.map((line) => line.letters).join('')).slice(-50_000);
      return taken
        .filter((line) => !line.letters || fresh.includes(line))
        .map((line) => (line.letters ? line.text.replace(/^[\s│┃|]+(?=\S)|[\s│┃|]+$/gu, (edge) => ' '.repeat(edge.length)).trimEnd() : ''))
        .join('\n').replace(/\n{3,}/g, '\n\n').replace(/^\n+|\n+$/g, '');
    },
  };
}
