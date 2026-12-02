#!/usr/bin/env node
// Cruza criterios (docs/trabajo/historias-*.md) con tests. Sin IA. Uso: node packages/tools/trazabilidad.mjs [--us 3]
import { readdirSync, readFileSync, writeFileSync, existsSync, mkdirSync } from 'node:fs';
import { join } from 'node:path';

const walk = (d) => !existsSync(d) ? [] : readdirSync(d, { withFileTypes: true }).flatMap((e) =>
  e.name === 'node_modules' || e.name === 'dist' ? [] : e.isDirectory() ? walk(join(d, e.name)) : [join(d, e.name)]);

const criterios = new Map();
for (const f of walk('docs/trabajo').filter((f) => /historias-[\w-]+\.md$/.test(f))) {
  let us = null;
  for (const linea of readFileSync(f, 'utf8').split('\n')) {
    // Solo un encabezado con [US-n] cambia de historia: la plantilla usa subtítulos debajo.
    if (/^#{1,6}\s/.test(linea)) us = linea.match(/\[US-(\d+)\]/)?.[1] ?? us;
    const ca = linea.match(/Escenario:\s*CA(\d+)/);
    if (us && ca) criterios.set(`${us}.${ca[1]}`, { us, ca: ca[1], historia: f, tests: [] });
  }
}
for (const f of [...walk('apps'), ...walk('packages')].filter((f) => /\.test\.tsx?$/.test(f))) {
  let us = null;
  for (const m of readFileSync(f, 'utf8').matchAll(/\[US-(\d+)\](?:\s*CA(\d+)\b)?|\b(?:it|test)\(\s*['"`]CA(\d+)\b/g)) {
    if (m[1]) us = m[1];
    const ca = m[2] ?? m[3];
    if (ca) criterios.get(`${us}.${ca}`)?.tests.push(f);
  }
}
const solo = process.argv.includes('--us') ? process.argv[process.argv.indexOf('--us') + 1] : null;
const filas = [...criterios.values()].filter((c) => !solo || c.us === solo);
const faltan = filas.filter((c) => !c.tests.length);
mkdirSync('docs/evidencias', { recursive: true });
writeFileSync('docs/evidencias/trazabilidad-auto.md', [
  '# Trazabilidad automática (criterio -> test)', '',
  `Criterios: ${criterios.size} · con test: ${[...criterios.values()].filter((c) => c.tests.length).length}`, '',
  '| Historia | Criterio | Fichero | Test |', '|---|---|---|---|',
  ...[...criterios.values()].map((c) => `| US-${c.us} | CA${c.ca} | ${c.historia} | ${[...new Set(c.tests)].join(', ') || 'FALTA'} |`), '',
].join('\n'));
console.log(`${filas.length - faltan.length}/${filas.length} criterios con test`);
if (solo && (!filas.length || faltan.length)) process.exit(1);
