import { createApp } from '../app.js';
import { testClock, type Clock } from '../clock.js';
import { openDb } from '../db/connection.js';
import { seedDb } from '../db/seed.js';

export function makeTestApp(opts: { now?: Clock } = {}) {
  const db = openDb(':memory:');
  seedDb(db);
  const app = createApp({ db, now: opts.now ?? testClock() });
  return { app, db };
}
