import { openDb } from './connection.js';
import { DB_PATH } from './run-path.js';
import { seedDb } from './seed.js';

const db = openDb(DB_PATH);
seedDb(db);
const n = (t: string) => (db.prepare(`SELECT COUNT(*) AS c FROM ${t}`).get() as { c: number }).c;
console.log(
  ['usuarios', 'estaciones', 'vehiculos', 'reservas', 'prestamos', 'bonos', 'incidencias']
    .map((t) => `${t}=${n(t)}`)
    .join(' '),
);
db.close();
