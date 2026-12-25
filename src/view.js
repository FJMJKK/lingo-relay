// What the one window shows: the program's own screen, with each translation right under the text it
// belongs to. It only reads that screen, so the program notices nothing and works as usual.

import { letters } from './screen.js';

// A part is a paragraph. An option, an item of a list or a message after a sign such as ⏺ starts a
// new part, so a translation is never far from its original.
const SIGN = '[-–•●○◦▪*✓✔✗✘☐☒⏺⎿✦❯›>]';
const STARTS = new RegExp(`^[\\s│┃|]*(?:${SIGN}\\s+)?(?:${SIGN}|(?:\\d{1,3}|[a-zA-Z])[.)])\\s+\\S`, 'u');
const BORDERS = /^[\s│┃|]+|[\s│┃|]+$/gu;
const BORDERS_RIGHT = /[\s│┃|]+$/u;
const SHORT = 30; // A line that ends before this column was not cut to fit the window.
const ROOM = 8; // Some programs cut a line this many columns earlier than they could.
const ABOVE_CURSOR = 2; // How many lines stay visible above the cursor.

const WIDE = '[\\u1100-\\u115f\\u2e80-\\u303e\\u3041-\\u4dbf\\u4e00-\\ua4cf\\ua960-\\ua97f\\uac00-\\ud7a3\\uf900-\\ufaff\\ufe10-\\ufe19\\ufe30-\\ufe6f\\uff00-\\uff60\\uffe0-\\uffe6\\u{1f200}-\\u{1f2ff}\\u{20000}-\\u{3fffd}]|(?!\\p{Regional_Indicator})\\p{Emoji_Presentation}';
const isWide = new RegExp(WIDE, 'u');
const NO_WIDTH = /[\p{Mn}\p{Me}\p{Cf}\u1160-\u11ff]/u;
const EMOJI_STYLE = 0xfe0f; // Turns the sign before it into a wide, colored one.

function charWidth(code) {
  if (code < 0x300) return 1;
  const char = String.fromCodePoint(code);
  if (NO_WIDTH.test(char)) return 0;
  return isWide.test(char) ? 2 : 1;
}
const widthOf = (text) => [...text].reduce((sum, char) => sum + charWidth(char.codePointAt(0)), 0);

// Tells the terminal library how wide each character is. Its own table is older than most emoji.
export const widths = {
  version: 'lingo-relay',
  wcwidth: charWidth,
  // Packs two answers into one number: the width, and whether this joins the character before it.
  charProperties(code, before) {
    const width = charWidth(code);
    const widthBefore = (before >> 1) & 3;
    if (width || !widthBefore) return width << 1;
    return ((code === EMOJI_STYLE ? 2 : widthBefore) << 1) | 1;
  },
};

// Chinese and Japanese can be cut after any character, but not right before a mark such as 。
const PIECES = new RegExp(`(?:(?:${WIDE})[，。、；：？！）」』】》〉…]*|(?:(?!${WIDE})\\S)+)\\s*|\\s+`, 'gu');

export function wrap(text, width) {
  const rows = [''];
  let used = 0;
  const next = () => { rows.push(''); used = 0; };
  for (const piece of text.match(PIECES) ?? []) {
    if (used && used + widthOf(piece.trimEnd()) > width) next();
    for (const char of piece) { // One by one, because a link can be longer than a row.
      const size = charWidth(char.codePointAt(0));
      if (used + size > width) {
        if (char === ' ') continue;
        next();
      }
      rows[rows.length - 1] += char;
      used += size;
    }
  }
  return rows.map((row) => row.trimEnd());
}

// The column where a line begins, after any borders and signs.
const BEFORE = new RegExp(`^[\\s│┃|]*(?:${SIGN}\\s+)*`, 'u');
const indentOf = (line) => widthOf(line.match(BEFORE)[0]);
export const withoutSign = (text) => text.replace(BEFORE, '');

const STYLES = { isBold: 1, isDim: 2, isItalic: 3, isUnderline: 4, isBlink: 5, isInverse: 7, isInvisible: 8, isStrikethrough: 9, isOverline: 53 };
// Terminals disagree about the width of these, so the next character gets an exact position.
const UNSURE = /\p{Extended_Pictographic}|\p{Regional_Indicator}|\ufe0f/u;

// The kinds of color, as the terminal library counts them. Many terminals make bold text brighter,
// but only in one of the sixteen basic colors, so those have to stay basic.
const [BASIC, PALETTE, RGB] = [1 << 24, 2 << 24, 3 << 24];

function color(first, value, kind) {
  if (kind === BASIC) return `;${first + value + (value < 8 ? 0 : 52)}`; // Such as 31 and 91.
  if (kind === PALETTE) return `;${first + 8};5;${value}`;
  return kind === RGB ? `;${first + 8};2;${value >> 16};${(value >> 8) & 255};${value & 255}` : '';
}

function styleOf(cell) {
  if (cell.isAttributeDefault()) return '';
  return Object.keys(STYLES).filter((name) => cell[name]()).map((name) => `;${STYLES[name]}`).join('')
    + color(30, cell.getFgColor(), cell.getFgColorMode())
    + color(40, cell.getBgColor(), cell.getBgColorMode());
}

// Writes one line of the program's screen again, just as the program drew it.
export function draw(line, cols) {
  let text = '';
  let style = '';
  let done = 0; // Everything after this is empty.
  let kept = '';
  for (let x = 0; x < cols; x += 1) {
    const cell = line.getCell(x);
    if (!cell || !cell.getWidth()) continue; // The second half of a wide character.
    const next = styleOf(cell);
    if (next !== style) text += `\x1b[0${next}m`;
    style = next;
    const chars = cell.getChars() || ' ';
    text += chars;
    if (UNSURE.test(chars)) text += `\x1b[${x + cell.getWidth() + 1}G`;
    if (next || chars !== ' ') {
      done = x + cell.getWidth();
      kept = text;
    }
  }
  return `${kept}\x1b[0m${done < cols ? '\x1b[K' : ''}`;
}

// Works out the lines for a window with this height. up is how many lines it is scrolled back.
// Without it, the window shows the end, or the line with the cursor if that is further up.
// under(part) returns the lines that belong under a part, and isTyped(key) tells whether the person
// typed it. A line of the result is either one of the program's, { y }, or an added one, { text, y }.
export function compose(terminal, { height, up, under, isTyped = () => false }) {
  const buffer = terminal.buffer.active;
  const wholeWindow = buffer.type === 'alternate';
  const cursor = buffer.baseY + buffer.cursorY;
  const textOf = (y) => buffer.getLine(y)?.translateToString(true) ?? '';
  const isEmpty = (y) => !textOf(y).trim();
  const starts = (y) => !buffer.getLine(y).isWrapped && STARTS.test(textOf(y));

  let end = buffer.baseY + terminal.rows;
  if (!wholeWindow) while (end > cursor + 1 && isEmpty(end - 1)) end -= 1;
  // Go back far enough to fill the window, and then to where that part starts.
  let first = Math.max(0, end - height - (up ?? 0));
  while (first > 0 && letters(textOf(first)) && letters(textOf(first - 1)) && !starts(first)) first -= 1;

  const lines = [];
  const parts = [];
  let part;
  let longest; // The longest line of this paragraph, which shows how wide the program writes.
  const withoutBorder = (y) => textOf(y).replace(BORDERS_RIGHT, '');
  // A line that still had room for the next word ended there on purpose. One with … was cut off.
  function endedBefore(y, words) {
    const before = withoutBorder(y - 1);
    const edge = widthOf(before);
    return before.endsWith('…') || edge < SHORT || edge + 1 + widthOf(words.match(PIECES)[0].trimEnd()) + ROOM <= longest;
  }
  const close = () => {
    if (!part) return;
    part.key = letters(part.text);
    parts.push(part);
    for (const text of under(part)) lines.push({ text, y: part.last });
    part = undefined;
  };
  for (let y = first; y < end; y += 1) {
    const text = textOf(y);
    if (!letters(text)) {
      close();
      longest = undefined;
    } else {
      const words = text.replace(BORDERS, '');
      if (longest === undefined) {
        longest = 0;
        for (let next = y; next < end && letters(textOf(next)); next += 1) longest = Math.max(longest, widthOf(withoutBorder(next)));
      }
      const { isWrapped } = buffer.getLine(y);
      if (part && !isWrapped && (starts(y) || endedBefore(y, words) || isTyped(letters(part.text)))) close();
      if (!part) part = { text: words, first: y, indent: indentOf(text) };
      else part.text += `${isWrapped ? '' : '\n'}${words}`;
      part.last = y;
    }
    lines.push({ y });
  }
  close();

  // A program that uses the whole window often leaves lines empty. Use those before anything has to
  // leave the window.
  if (wholeWindow) {
    const spare = (line) => line && !line.text && line.y !== cursor && isEmpty(line.y);
    for (let index = lines.length - 1; index > 0 && lines.length > height; index -= 1) {
      if (spare(lines[index]) && spare(lines[index - 1])) lines.splice(index, 1);
    }
  }

  const most = Math.max(0, lines.length - height);
  const cursorLine = lines.findIndex((line) => !line.text && line.y === cursor);
  let top = most;
  if (up !== undefined) top = Math.max(0, most - up);
  else if (cursorLine >= 0) top = Math.min(most, Math.max(0, cursorLine - ABOVE_CURSOR));
  const shown = lines.slice(top, top + height);
  return {
    lines: shown,
    parts: parts.filter((each) => shown.length && each.last >= shown[0].y && each.first <= shown.at(-1).y),
    up: most - top,
    more: first > 0 || top > 0, // Whether there is something above.
  };
}
