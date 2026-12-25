// A conversation is a text file with one JSON record per line, so it can always be read again.

import fs from 'node:fs';
import path from 'node:path';

// A line that was cut off, for example by a crash, is left out.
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
