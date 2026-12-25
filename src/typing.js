// Follows what is typed into the program, so it can be translated when Enter is pressed. The program
// gets every key as usual.

// Answers from the terminal, special keys, and then single characters.
const KEYS = /\x1b\][^\x07\x1b]*(?:\x07|\x1b\\)|\x1bP[^\x1b]*\x1b\\|\x1b\[[0-?]*[ -/]*[@-~]|\x1bO.|\x1b[^]|[^]/gu;
const LEFT = ['\x1b[D', '\x1bOD', '\x02'];
const RIGHT = ['\x1b[C', '\x1bOC', '\x06'];
const START = ['\x1b[H', '\x1bOH', '\x1b[1~', '\x01'];
const END = ['\x1b[F', '\x1bOF', '\x1b[4~', '\x05'];
const NEW_LINE = ['\n', '\x1b\r', '\x1b\n', '\x1b[13;2u']; // Such as Option+Enter or Shift+Enter.

export function createTyping() {
  let text = []; // One item for each character.
  let at = 0;
  let pasting = false;

  function insert(char) {
    if (at && /^[\p{M}\u200d]/u.test(char)) text[at - 1] += char; // Belongs to the one before it.
    else text.splice(at++, 0, char);
  }

  function press(key) {
    if (key === '\x1b[200~') pasting = true;
    else if (key === '\x1b[201~') pasting = false;
    else if (pasting) insert(key === '\r' ? '\n' : key);
    else if (key === '\x7f' || key === '\b') { if (at) text.splice(--at, 1); }
    else if (key === '\x1b[3~') text.splice(at, 1);
    else if (LEFT.includes(key)) at = Math.max(0, at - 1);
    else if (RIGHT.includes(key)) at = Math.min(text.length, at + 1);
    else if (START.includes(key)) at = 0;
    else if (END.includes(key)) at = text.length;
    else if (NEW_LINE.includes(key)) insert('\n');
    else if (key === '\x15') { text.splice(0, at); at = 0; } // Ctrl+U
    else if (key === '\x0b') text.length = at; // Ctrl+K
    else if (key === '\x03') { text = []; at = 0; } // Ctrl+C
    else if (!/^[\x00-\x1f]/.test(key)) insert(key);
  }

  return {
    get text() { return text.join(''); },
    get beforeCursor() { return text.slice(0, at).join(''); },
    get length() { return text.length; },
    get toEnd() { return text.length - at; },
    get pasting() { return pasting; },
    press: (data) => data.match(KEYS)?.forEach(press),
    dropFirst() { text.shift(); at = Math.max(0, at - 1); },
    clear() { text = []; at = 0; },
  };
}
