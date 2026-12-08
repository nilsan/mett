/* This Source Code Form is subject to the terms of the Mozilla Public
 * License, v. 2.0. If a copy of the MPL was not distributed with this
 * file, You can obtain one at https://mozilla.org/MPL/2.0/. */

// The server must stop promptly on SIGTERM. In the container bun is PID 1,
// which ignores SIGTERM unless the app handles it, and Docker then SIGKILLs it
// after 10 s (slow redeploys and reboots, database not closed).
import { describe, expect, test } from 'bun:test';
import { existsSync, mkdtempSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

const ROOT = join(import.meta.dir, '..');

describe('shutdown', () => {
  test('SIGTERM closes the server and database and exits 0 within 2 s', async () => {
    const dir = mkdtempSync(join(tmpdir(), 'mett-shutdown-'));
    const dbPath = join(dir, 'mett.db');
    const port = 3900 + Math.floor(Math.random() * 90);
    try {
      const proc = Bun.spawn(['bun', 'run', 'src/index.ts'], {
        cwd: ROOT,
        // production: skip the dev .pid file, which belongs to the dev server.
        env: { ...process.env, NODE_ENV: 'production', DATABASE_PATH: dbPath, PORT: String(port) },
        stdout: 'pipe',
        stderr: 'inherit',
      });
      const reader = proc.stdout.getReader();
      const decoder = new TextDecoder();
      let out = '';
      while (!out.includes('running on')) {
        const { value, done } = await reader.read();
        if (done) throw new Error(`server exited before starting:\n${out}`);
        out += decoder.decode(value);
      }
      // An open WebSocket must not hold the shutdown up.
      const ws = new WebSocket(`ws://127.0.0.1:${port}/`);
      await new Promise((resolve, reject) => { ws.onopen = resolve; ws.onerror = reject; });

      const start = performance.now();
      proc.kill('SIGTERM');
      const code = await proc.exited;
      expect(performance.now() - start).toBeLessThan(2000);
      expect(code).toBe(0);
      while (true) {
        const { value, done } = await reader.read();
        if (done) break;
        out += decoder.decode(value);
      }
      expect(out).toContain('received SIGTERM');
      // Closing the last connection checkpoints the WAL and removes it.
      expect(existsSync(`${dbPath}-wal`)).toBe(false);
    } finally {
      rmSync(dir, { recursive: true, force: true });
    }
  }, 15000);
});
