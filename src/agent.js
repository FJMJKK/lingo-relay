// Runs a terminal agent as the other side of the conversation. Any command that reads a message
// from stdin and prints its answer will do, so Codex, Claude Code and others need no code of
// their own, only an entry in the settings.

import { spawn, spawnSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { stripVTControlCharacters } from 'node:util';

const WINDOWS = process.platform === 'win32';

// Stops the agent together with everything it started.
function stop({ pid }) {
  try {
    if (WINDOWS) spawnSync('taskkill', ['/pid', String(pid), '/t', '/f']);
    else process.kill(-pid);
  } catch {
    // It had already ended.
  }
}

function run(command, message) {
  return new Promise((resolve, reject) => {
    // Only a shell can start .cmd files on Windows. The message goes in through stdin, so
    // nothing in it can run as a command.
    const agent = spawn(command, { shell: true, detached: !WINDOWS, windowsHide: true });
    const stopAgent = () => stop(agent);
    process.on('exit', stopAgent);

    let answer = '';
    let errors = '';
    agent.stdout.setEncoding('utf8').on('data', (text) => { answer += text; });
    agent.stderr.setEncoding('utf8').on('data', (text) => { errors += text; });
    agent.stdin.on('error', () => {}); // The agent may end before it has read everything.
    agent.on('error', reject);
    agent.on('close', (code) => {
      process.off('exit', stopAgent);
      answer = stripVTControlCharacters(answer).trim();
      if (code === 0 && answer) {
        resolve(answer);
      } else {
        const details = (errors.trim() || answer).slice(-500);
        reject(new Error(`The agent gave no answer (exit code ${code}). ${details}`.trim()));
      }
    });
    agent.stdin.end(message);
  });
}

// Returns a function that sends the agent one message and gives back its answer.
// session is only given when an earlier conversation with the same agent continues.
export function startAgent(name, { first, next }, session) {
  return async (message) => {
    const id = session ?? randomUUID();
    const text = await run((session ? next : first).replaceAll('{session}', id), message);
    session = id; // Only now is there a conversation to continue.
    return { text, agent: name, session };
  };
}
