import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

// Settings and conversations live outside the project, so they can't be published by accident.
export const home = process.env.LINGO_RELAY_HOME ?? path.join(os.homedir(), '.lingo-relay');
export const conversations = path.join(home, 'conversations');

const defaults = {
  me: 'zh-Hans',
  other: 'en',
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
  // Commands for the first message and for later ones. The message goes in through stdin and
  // the answer comes out through stdout. {session} is a new ID for every conversation.
  agents: {
    claude: {
      first: 'claude -p --session-id {session}',
      next: 'claude -p --resume {session}',
    },
    // Codex picks its own session IDs, so it continues the latest session in the folder.
    codex: {
      first: 'codex exec -',
      next: 'codex exec resume --last -',
    },
  },
};

// Lets the settings file change part of a built-in entry, or add a new one.
function merge(builtIn, changes = {}) {
  const merged = { ...builtIn };
  for (const [name, entry] of Object.entries(changes)) merged[name] = { ...builtIn[name], ...entry };
  return merged;
}

export function loadSettings({ me, other, service }) {
  const file = path.join(home, 'settings.json');
  let saved = {};
  if (fs.existsSync(file)) {
    try {
      // Some Windows editors put an invisible mark at the start of the file.
      saved = JSON.parse(fs.readFileSync(file, 'utf8').replace(/^\uFEFF/, ''));
    } catch (error) {
      throw new Error(`Can't read ${file}: ${error.message}`, { cause: error });
    }
  }
  return {
    me: me ?? saved.me ?? defaults.me,
    other: other ?? saved.other ?? defaults.other,
    service: service ?? saved.service ?? defaults.service,
    services: merge(defaults.services, saved.services),
    agents: merge(defaults.agents, saved.agents),
  };
}

export function pick(entries, name, kind) {
  if (!Object.hasOwn(entries, name)) {
    throw new Error(`Unknown ${kind} "${name}". Choose one of these: ${Object.keys(entries).join(', ')}.`);
  }
  return entries[name];
}
