// A conversation is a text file with one JSON record per line. Both windows only ever add
// lines to it and read from it, so they always show the same conversation.

import fs from 'node:fs';
import path from 'node:path';

// The other window may still be writing the last line, so only complete lines count.
const parse = (text) =>
  text.slice(0, text.lastIndexOf('\n') + 1).split('\n').filter(Boolean).map((line) => JSON.parse(line));

export function create(folder, start) {
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
  const now = new Date().toISOString();
  // Windows doesn't allow colons in file names.
  const file = path.join(folder, `${now.replace(/[:.]/g, '-')}.jsonl`);
  fs.writeFileSync(file, `${JSON.stringify({ time: now, ...start })}\n`, { flag: 'wx' });
  return file;
}

export function latest(folder) {
  if (!fs.existsSync(folder)) return undefined;
  const newest = fs.readdirSync(folder).filter((name) => name.endsWith('.jsonl')).sort().at(-1);
  return newest && path.join(folder, newest);
}

export function add(file, message) {
  fs.appendFileSync(file, `${JSON.stringify({ time: new Date().toISOString(), ...message })}\n`);
}

export function read(file) {
  return parse(fs.readFileSync(file, 'utf8'));
}

// Calls onRecord for every record in the file, then for each new one as it arrives.
// Checking the size works the same on macOS and Windows, which fs.watch doesn't.
export function follow(file, onRecord, interval = 300) {
  let position = 0;
  let unread = Buffer.alloc(0);

  function update() {
    const { size } = fs.statSync(file);
    if (size <= position) return;
    const added = Buffer.alloc(size - position);
    const handle = fs.openSync(file, 'r');
    try {
      const count = fs.readSync(handle, added, 0, added.length, position);
      position += count;
      unread = Buffer.concat([unread, added.subarray(0, count)]);
    } finally {
      fs.closeSync(handle);
    }
    const end = unread.lastIndexOf('\n') + 1;
    const complete = unread.toString('utf8', 0, end);
    unread = unread.subarray(end);
    parse(complete).forEach(onRecord);
  }

  update();
  const timer = setInterval(update, interval);
  return { update, stop: () => clearInterval(timer) };
}
