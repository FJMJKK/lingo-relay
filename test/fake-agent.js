// Stands in for Codex, Claude Code or any other agent: reads a message from stdin, notes how it
// was called, and prints an answer.

import fs from 'node:fs';

const ANSWERS = { first: 'I am ready', next: 'Still here', unknown: 'Something new' };

const [log, turn, session] = process.argv.slice(2);
let message = '';
for await (const chunk of process.stdin.setEncoding('utf8')) message += chunk;

fs.appendFileSync(log, `${JSON.stringify({ turn, session, message })}\n`);
console.log(ANSWERS[turn]);
