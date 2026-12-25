import { createServer } from 'node:http';
import { setTimeout as wait } from 'node:timers/promises';

// Starts a stand-in translation service. answer(prompt, count) returns the translation,
// { status, error } to imitate a failure, or null to drop the connection.
export async function startFakeService(t, answer) {
  const requests = [];
  const server = createServer(async (request, response) => {
    request.setEncoding('utf8');
    let body = '';
    for await (const chunk of request) body += chunk;
    requests.push({ path: request.url, authorization: request.headers.authorization, ...JSON.parse(body) });

    const result = answer(requests.at(-1).messages[0].content, requests.length);
    if (!result) return request.socket.destroy();
    const worked = typeof result === 'string';
    response.writeHead(worked ? 200 : result.status, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify(worked
      ? { choices: [{ message: { content: result }, finish_reason: 'stop' }] }
      : { error: { message: result.error } }));
  });
  await new Promise((ready) => server.listen(0, '127.0.0.1', ready));
  t.after(() => {
    server.closeAllConnections();
    server.close();
  });
  return { requests, service: { url: `http://127.0.0.1:${server.address().port}`, model: 'stand-in' } };
}

export async function waitFor(condition, seconds = 15) {
  const end = Date.now() + seconds * 1000;
  while (!condition()) {
    if (Date.now() > end) throw new Error(`Still not true after ${seconds} seconds: ${condition}`);
    await wait(20);
  }
}
