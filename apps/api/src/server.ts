import { createApp } from './app.js';
import { openDb } from './db/connection.js';
import { DB_PATH } from './db/run-path.js';
import { seedDb } from './db/seed.js';

const db = openDb(DB_PATH);
const hay = (db.prepare('SELECT COUNT(*) AS c FROM usuarios').get() as { c: number }).c;
if (hay === 0) seedDb(db);

const app = createApp({ db, now: () => new Date() });
const PORT = 3001;
app.listen(PORT, () => console.log(`API en http://localhost:${PORT}/api`));
