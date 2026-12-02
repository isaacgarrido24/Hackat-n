import { fileURLToPath } from 'node:url';

export const DB_PATH = fileURLToPath(new URL('../../data/bicicampus.db', import.meta.url));
