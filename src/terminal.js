// The terminal window. It runs your normal shell and changes nothing about it. It only tells the
// lingo-relay window what is new on the screen, and types what that window sends.

import { spawn as start } from 'node:child_process';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { setTimeout as wait } from 'node:timers/promises';
import pty from 'node-pty';
import { offer } from './link.js';
import { createScreen, letters } from './screen.js';
import { home, terminals } from './settings.js';

const WINDOWS = process.platform === 'win32';
const SELECTED = /^\s*[❯›>▶→●*]/u; // How menus mark the selected option.

export function startInTerminal(command, args, options) {
  if (process.platform === 'darwin') {
    // node-pty 1.1.0 is published without the permission to run its own helper.
    const folder = path.dirname(createRequire(import.meta.url).resolve('node-pty/package.json'));
    const helper = path.join(folder, 'prebuilds', `darwin-${process.arch}`, 'spawn-helper');
    if (fs.existsSync(helper) && !(fs.statSync(helper).mode & 0o100)) fs.chmodSync(helper, 0o755);
  }
  return pty.spawn(command, args, { name: process.env.TERM || 'xterm-256color', cwd: process.cwd(), env: process.env, ...options });
}

export function startShell(size) {
  const [shell, args] = WINDOWS ? ['powershell.exe', ['-NoLogo']] : [process.env.SHELL || '/bin/sh', ['-l']];
  return startInTerminal(shell, args, size);
}

const count = (text, part) => (part ? text.split(part).length - 1 : 0);

// Types a message the way a person would: look whether it appears, then press Enter. If a menu is
// open, the text doesn't appear, and pressing Enter would choose something by accident.
export async function typeMessage(text, { write, screen }) {
  if (/^[!-~]$/.test(text)) {
    // A single key. In most menus it already is the answer. It still needs Enter in a line of text,
    // and in a menu that only selected that option. If anything else changed, there may be a new
    // question on the screen that nobody has read yet.
    const { cursor } = screen;
    const before = letters(screen.visible());
    write(text);
    await wait(300);
    const inLine = screen.character(cursor) === text && screen.cursor.x > cursor.x;
    const selected = letters(screen.visible()) === before
      && screen.visible().split('\n').some((line) => SELECTED.test(line) && letters(line).startsWith(text));
    if (inLine || (/\d/.test(text) && selected)) write('\r');
    return true;
  }
  const end = letters(text).slice(-30);
  const appearances = () => count(letters(screen.visible()), end);
  const before = appearances();
  screen.willType(text);
  const command = text.startsWith('/');
  write(screen.pasteMode && !command ? `\x1b[200~${text}\x1b[201~` : text.replace(/\s*\n\s*/g, ' '));
  for (let tries = 0; tries < 80; tries += 1) {
    await wait(50);
    if (appearances() > before || /\[Pasted/i.test(screen.visible())) {
      await wait(150); // Some programs still treat an Enter that comes too soon as pasted text.
      write('\r');
      return true;
    }
  }
  return false;
}

export function runTerminal(conversation) {
  const { stdin, stdout } = process;
  if (!stdin.isTTY || !stdout.isTTY) throw new Error('Run this in a terminal window.');
  const size = () => ({ cols: stdout.columns, rows: stdout.rows });
  const screen = createScreen(size());
  const program = startShell(size());
  let send;
  let queue = Promise.resolve();
  const type = (data) => { screen.input(data); program.write(data); };

  // Moving through a menu changes no words, so tell the other window which option is selected now.
  async function pressKey(key) {
    const before = screen.visible().split('\n');
    type(key);
    await wait(250);
    const chosen = screen.visible().split('\n').filter((line) => !before.includes(line) && SELECTED.test(line));
    if (key.startsWith('\x1b[') && chosen.length === 1) send?.({ text: chosen[0] });
  }

  // Connects once the shell shows something. What is typed while it still starts can get lost.
  let close;
  const connect = () => offer(terminals, { conversation }, {
    onJoin: (reply) => { screen.forget(); send = reply; },
    onLeave: () => { send = undefined; },
    onMessage: ({ key, text }) => {
      if (key) return pressKey(key);
      queue = queue.then(() => typeMessage(text, { write: type, screen }))
        .then((typed) => send?.({ typed }));
    },
  });

  program.onData((data) => {
    stdout.write(data);
    screen.write(data, () => { if (!close && screen.visible().trim()) close = connect(); });
  });
  stdin.setRawMode(true).setEncoding('utf8').on('data', type);
  stdout.on('resize', () => { program.resize(stdout.columns, stdout.rows); screen.resize(size()); });
  setInterval(() => {
    if (!send) return;
    const text = screen.takeNew();
    if (text) send({ text });
  }, 150);

  const leave = (code) => { close?.(); process.exit(code); };
  program.onExit(({ exitCode }) => leave(exitCode));
  for (const signal of ['SIGHUP', 'SIGTERM']) process.on(signal, () => leave(0));
}

// Opens a new window that runs runTerminal. It uses your default terminal app.
export function openTerminalWindow(conversation) {
  const command = [process.execPath, process.argv[1], 'here', conversation];
  if (WINDOWS) {
    const line = `start "lingo-relay" ${command.map((part) => `"${part}"`).join(' ')}`;
    start('cmd.exe', ['/d', '/c', line], { windowsVerbatimArguments: true, stdio: 'ignore' }).on('error', () => {});
  } else if (process.platform === 'darwin') {
    const quote = (part) => `'${part.replaceAll("'", "'\\''")}'`;
    const file = path.join(home, 'open-terminal.command');
    fs.writeFileSync(file, `#!/bin/sh
cd ${quote(process.cwd())}
export LINGO_RELAY_HOME=${quote(home)}
exec ${command.map(quote).join(' ')}
`);
    fs.chmodSync(file, 0o700);
    start('open', [file], { stdio: 'ignore' }).on('error', () => {});
  }
}
