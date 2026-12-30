import test from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import net from 'node:net';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const rootDir = path.resolve(__dirname, '..');

function getFreePort() {
  return new Promise((resolve, reject) => {
    const probe = net.createServer();
    probe.unref();
    probe.on('error', reject);
    probe.listen(0, '127.0.0.1', () => {
      const address = probe.address();
      const port = typeof address === 'object' && address ? address.port : 0;
      probe.close((err) => {
        if (err) reject(err);
        else resolve(port);
      });
    });
  });
}

async function startServer(port) {
  const child = spawn(process.execPath, ['server.js'], {
    cwd: rootDir,
    env: { ...process.env, PORT: String(port) },
    stdio: ['ignore', 'pipe', 'pipe']
  });

  await new Promise((resolve, reject) => {
    let stdout = '';
    let stderr = '';
    const timer = setTimeout(() => {
      reject(new Error(`Server failed to start within 5s.\nstdout: ${stdout}\nstderr: ${stderr}`));
    }, 5000);

    child.stdout.on('data', (chunk) => {
      stdout += chunk.toString();
      if (stdout.includes('Server running')) {
        clearTimeout(timer);
        resolve();
      }
    });

    child.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
    });

    child.once('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Server exited early with code ${code}.\nstdout: ${stdout}\nstderr: ${stderr}`));
    });
  });

  return child;
}

test('server serves landing, both game editions, and 404 page on unknown routes', async (t) => {
  const port = await getFreePort();
  const child = await startServer(port);

  t.after(() => {
    if (!child.killed) {
      child.kill('SIGTERM');
    }
  });

  const baseUrl = `http://127.0.0.1:${port}`;

  const homeRes = await fetch(`${baseUrl}/`);
  assert.equal(homeRes.status, 200);
  const homeHtml = await homeRes.text();
  assert.match(homeHtml, /<title>Ash's Adventure: The Road to Kong \| 2D Action Platformer<\/title>/);

  for (const route of ['/standard', '/standard/', '/se-edition', '/se-edition/']) {
    const res = await fetch(`${baseUrl}${route}`);
    assert.equal(res.status, 200, `${route} should return 200`);
    const html = await res.text();
    assert.match(html, /<canvas/i, `${route} should serve game HTML`);
  }

  for (const unknownPath of ['/does-not-exist', '/standard/missing']) {
    const res = await fetch(`${baseUrl}${unknownPath}`);
    assert.equal(res.status, 404, `${unknownPath} should return 404`);
    const html = await res.text();
    assert.match(html, /Ash took a wrong turn/);
    assert.match(html, /href="\/"/);
    assert.doesNotMatch(html, /<script\b/i);
  }
});
