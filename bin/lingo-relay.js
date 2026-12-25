#!/usr/bin/env node
import { parseArgs } from 'node:util';
import { startAgent } from '../src/agent.js';
import { create, latest, read } from '../src/conversation.js';
import { languageName } from '../src/languages.js';
import { review } from '../src/review.js';
import { keyFor } from '../src/service.js';
import { conversations, home, loadSettings, pick } from '../src/settings.js';
import { openWindow } from '../src/window.js';

const HELP = `Write and read in your own language, whatever language the other side uses.

  lingo-relay <agent>         Talk to a terminal agent, such as codex or claude
  lingo-relay                 Talk to a person, who uses the second window
  lingo-relay other           Open the second window, in the other side's language
  lingo-relay review [file]   Look for mistakes in a saved conversation (default: the latest)

Options
  --continue         Go on with the latest conversation
  --me <code>        Your language, such as zh-Hans
  --other <code>     The other side's language, such as en
  --service <name>   What translates: deepseek, local, or one from your settings
  --help             Show this text

Settings and conversations are in ${home}`;

function latestConversation() {
  const file = latest(conversations);
  if (!file) throw new Error('There is no conversation yet. Start one with: lingo-relay');
  return file;
}

async function main() {
  const { values, positionals: [command, target] } = parseArgs({
    allowPositionals: true,
    options: {
      continue: { type: 'boolean' },
      me: { type: 'string' },
      other: { type: 'string' },
      service: { type: 'string' },
      help: { type: 'boolean', short: 'h' },
    },
  });
  if (values.help) return console.log(HELP);

  const settings = loadSettings(values);
  const service = pick(settings.services, settings.service, 'service');
  keyFor(service); // Report a missing key now, not after the first message.

  if (command === 'review') return review(target ?? latestConversation(), service);
  if (command === 'other') return openWindow({ file: latestConversation(), side: 'other', service });

  const agent = command && pick(settings.agents, command, 'agent');
  const start = { me: settings.me, other: settings.other };
  Object.values(start).forEach(languageName); // Stops here if a language code is wrong.
  const file = values.continue ? latestConversation() : create(conversations, start);
  const [{ me, other }, ...messages] = read(file);
  const session = messages.findLast((message) => message.agent === command)?.session;

  console.log(`You: ${languageName(me)}. ${command ?? 'Other side'}: ${languageName(other)}.
To see the other side, open a second window and run: lingo-relay other
Saved in ${file}
`);
  openWindow({ file, side: 'me', service, answer: agent && startAgent(command, agent, session) });
}

main().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
