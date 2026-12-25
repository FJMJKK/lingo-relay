import fs from 'node:fs';
import path from 'node:path';

const FOLDER = path.join(import.meta.dirname, '..', 'prompts');

// Reads a prompt file and fills in its {placeholders}. It does this in one pass, so anything
// that looks like a placeholder inside a message stays as it is.
export function fillPrompt(file, values) {
  const template = fs.readFileSync(path.resolve(FOLDER, file), 'utf8').trim();
  return template.replace(/\{(\w+)\}/g, (placeholder, name) => values[name] ?? placeholder);
}
