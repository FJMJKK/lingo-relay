// Remembers the translation of each part the program has shown, and finds the parts that still need
// one. A part is recognized by its letters, so it may move, or be cut into lines in another way.

const SETTLED = 600; // A part that hasn't changed for this many milliseconds is finished.
const PAUSE = 1500; // The same while a clock or a spinner shows that the program is still busy.
const CLOCK = 3000; // The same words with another number, within this time, are a clock.
const PIECE = 20; // This many letters are enough to recognize a piece of a longer part.
const MOST = 5000;

const words = (key) => key.replace(/\p{N}/gu, '');

export function createMemory() {
  const known = new Map();
  const leftOut = new Set(['']); // The words of parts that need no translation, whatever their numbers.
  const leftOnce = new Set();
  const gone = new Map(); // The words of parts that have just disappeared, and when.
  let seen = new Map(); // The parts on the screen, and since when.

  function find(key) {
    if (known.has(key)) return known.get(key);
    if (leftOut.has(words(key))) return null;
    if (key.length < PIECE) return undefined;
    // While you scroll, a program may show only a piece of a part. This is no use for what you typed,
    // because a program may repeat a piece of that for other reasons.
    for (const [whole, found] of known) if (found && !found.typed && whole.includes(key)) return found;
    return undefined;
  }

  return {
    // Returns undefined for a part that isn't known, and null for one that needs no translation.
    find,
    set(key, found) {
      known.set(key, found);
      if (known.size > MOST) known.delete(known.keys().next().value);
    },
    // The translator sometimes leaves out a part by mistake, so it gets every part twice.
    leaveOut(key) {
      if (leftOnce.has(words(key))) leftOut.add(words(key));
      leftOnce.add(words(key));
    },

    // Returns the parts that are finished and not known yet.
    waiting(parts, now = Date.now()) {
      const keys = new Set(parts.map(({ key }) => key));
      for (const key of seen.keys()) if (!keys.has(key)) gone.set(words(key), now);
      for (const [text, time] of gone) if (now - time > CLOCK) gone.delete(text);
      seen = new Map([...keys].map((key) => [key, seen.get(key) ?? { since: now, clock: gone.has(words(key)) }]));
      const busy = [...seen.values()].some(({ since, clock }) => clock && now - since < PAUSE);
      return parts.filter(({ key }) => now - seen.get(key).since >= (busy ? PAUSE : SETTLED) && find(key) === undefined);
    },
  };
}
