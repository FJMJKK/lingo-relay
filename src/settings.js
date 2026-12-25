import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Settings and conversations live outside the project, so they can't be published by accident.
export const home = process.env.LINGO_RELAY_HOME ?? path.join(os.homedir(), '.lingo-relay');
export const conversations = path.join(home, 'conversations');
export const terminals = path.join(home, 'terminals');
export const file = path.join(home, 'settings.json');

const defaults = {
  me: undefined, // The language you read. Without it, lingo-relay asks.
  terminal: 'en', // The language the terminal gets.
  both: false, // Whether to show the original text above each translation.
  service: 'deepseek',
  services: {
    deepseek: {
      url: 'https://api.deepseek.com',
      model: 'deepseek-v4-pro',
      keyEnv: 'DEEPSEEK_API_KEY',
      // Translating needs no long reasoning, and 1.3 is DeepSeek's own advice for it.
      extra: { thinking: { type: 'disabled' }, temperature: 1.3 },
    },
    local: {
      url: 'http://localhost:11434/v1',
      model: 'translategemma:12b',
      prompt: 'translategemma.md',
      translateOnly: true,
    },
  },
};

// Lets the settings file change part of a built-in entry, or add a new one.
function merge(builtIn, changes = {}) {
  const merged = { ...builtIn };
  for (const [name, entry] of Object.entries(changes)) merged[name] = { ...builtIn[name], ...entry };
  return merged;
}

function readFile() {
  if (!fs.existsSync(file)) return {};
  try {
    // Some Windows editors put an invisible mark at the start of the file.
    return JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
  } catch (error) {
    throw new Error(`Can't read ${file}: ${error.message}`, { cause: error });
  }
}

export function loadSettings(options = {}) {
  const saved = readFile();
  return {
    ...defaults,
    ...saved,
    ...options,
    services: merge(defaults.services, saved.services),
  };
}

// Remembers the chosen languages for the next time.
export function saveLanguages(chosen) {
  if (!Object.keys(chosen).length) return;
  fs.mkdirSync(home, { recursive: true, mode: 0o700 });
  fs.writeFileSync(file, `${JSON.stringify({ ...readFile(), ...chosen }, null, 2)}\n`);
}

export function pick(entries, name, kind) {
  if (!Object.hasOwn(entries, name)) {
    throw new Error(`Unknown ${kind} "${name}". Choose one of these: ${Object.keys(entries).join(', ')}.`);
  }
  return entries[name];
}
