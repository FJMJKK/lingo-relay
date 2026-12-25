// Connects a lingo-relay window to a terminal window on the same computer, with one JSON message
// per line. Nothing goes over the network.

import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';

// macOS allows only 104 characters here, so a socket can't be in a folder with a long name.
const newAddress = (id) => (process.platform === 'win32'
  ? `\\\\.\\pipe\\lingo-relay-${id}`
  : path.join(os.tmpdir(), `lingo-relay-${id}.sock`));

function onLines(socket, onMessage) {
  let unread = '';
  socket.setEncoding('utf8').on('data', (text) => {
    const lines = (unread + text).split('\n');
    unread = lines.pop();
    lines.forEach((line) => onMessage(JSON.parse(line)));
  });
  socket.on('error', () => {}); // The other window was closed.
  return (message) => { if (!socket.destroyed) socket.write(`${JSON.stringify(message)}\n`); };
}

// For the terminal window. onJoin gets a function that sends messages to the lingo-relay window.
export function offer(folder, hello, { onJoin, onMessage, onLeave }) {
  fs.mkdirSync(folder, { recursive: true, mode: 0o700 });
  const id = String(process.pid);
  const address = newAddress(id);
  let joined;
  const server = net.createServer((socket) => {
    if (joined) return socket.destroy(); // One lingo-relay window for each terminal.
    joined = socket;
    const send = onLines(socket, onMessage);
    socket.on('close', () => { joined = undefined; onLeave(); });
    send(hello);
    onJoin(send);
  });
  if (process.platform !== 'win32') fs.rmSync(address, { force: true }); // Left over from a crash.
  server.listen(address, () => fs.writeFileSync(path.join(folder, id), address));
  return () => {
    joined?.destroy();
    server.close();
    fs.rmSync(path.join(folder, id), { force: true });
  };
}

function tryJoin(folder, id, onMessage, onClose) {
  return new Promise((resolve) => {
    const socket = net.connect(fs.readFileSync(path.join(folder, id), 'utf8'));
    let hello;
    const send = onLines(socket, (message) => {
      if (hello) return onMessage(message);
      hello = message;
      resolve({ hello, send, leave: () => socket.destroy() });
    });
    socket.on('error', () => fs.rmSync(path.join(folder, id), { force: true })); // It no longer runs.
    socket.on('close', () => (hello ? onClose() : resolve()));
  });
}

// For the lingo-relay window. Joins the newest terminal that isn't taken yet, if there is one.
export async function join(folder, onMessage, onClose) {
  const ids = fs.existsSync(folder) ? fs.readdirSync(folder).filter((name) => /^\d+$/.test(name)) : [];
  const age = (id) => fs.statSync(path.join(folder, id), { throwIfNoEntry: false })?.mtimeMs ?? 0;
  for (const id of ids.sort((a, b) => age(b) - age(a))) {
    const link = await tryJoin(folder, id, onMessage, onClose);
    if (link) return link;
  }
  return undefined;
}
