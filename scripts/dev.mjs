// Arranca API (3001) y web (5173) en paralelo; `npm run dev --workspaces` los lanzaría en serie.
import { spawn } from 'node:child_process';

const procs = ['apps/api', 'apps/web'].map((w) =>
  spawn('npm', ['run', 'dev', '-w', w], { stdio: 'inherit', shell: process.platform === 'win32' }),
);
const stop = () => procs.forEach((p) => p.kill());
process.on('SIGINT', stop);
process.on('SIGTERM', stop);
procs.forEach((p) => p.on('exit', (code) => { stop(); process.exit(code ?? 0); }));
