import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';

test('server.mjs boots cleanly without SSO env vars and fails closed on /api/sso/*', async () => {
  const port = 43123;
  const child = spawn(process.execPath, ['server.mjs'], {
    env: {
      PATH: process.env.PATH,
      PORT: String(port),
    },
    stdio: ['ignore', 'pipe', 'pipe'],
  });

  try {
    // Poll until server accepts connections
    let ready = false;
    for (let i = 0; i < 30; i += 1) {
      try {
        const res = await fetch(`http://127.0.0.1:${port}/api/tools`);
        if (res.ok) {
          ready = true;
          const tools = await res.json();
          assert.equal(Array.isArray(tools), true);
          assert.equal(tools.length, 2);
          break;
        }
      } catch {
        await new Promise((r) => setTimeout(r, 100));
      }
    }
    assert.equal(ready, true, 'Expected server.mjs to boot without PORTAL_ORIGIN/SSO_DATABASE_ID');

    const authRes = await fetch(`http://127.0.0.1:${port}/api/sso/authorize`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool: 'duke' }),
    });
    assert.equal(authRes.status, 503);

    const exchRes = await fetch(`http://127.0.0.1:${port}/api/sso/exchange`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ tool: 'duke' }),
    });
    assert.equal(exchRes.status, 403);
  } finally {
    child.kill('SIGTERM');
    await new Promise((resolve) => child.once('exit', resolve));
  }
});
