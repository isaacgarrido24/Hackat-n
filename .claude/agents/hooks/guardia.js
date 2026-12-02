#!/usr/bin/env node
// Guardia de escritura por agente (PreToolUse en Edit|Write). Salida 2 = bloqueado.
// Uso: node guardia.js <analista|publicador|probador|implementador|escribano>
// No intercepta escrituras hechas con Bash.
const fs = require('node:fs');
const path = require('node:path');

let raw = '';
process.stdin.on('data', (d) => (raw += d));
process.stdin.on('end', () => {
  const rol = process.argv[2];
  const deny = (motivo) => {
    console.error(`GUARDIA (${rol}): ${motivo}`);
    process.exit(2);
  };
  let ev;
  try { ev = JSON.parse(raw); } catch { deny('entrada del hook ilegible'); }
  const input = ev.tool_input || {};
  if (!input.file_path) deny('falta file_path');
  const root = process.env.CLAUDE_PROJECT_DIR || ev.cwd || process.cwd();
  const abs = path.resolve(root, input.file_path);
  const real = path.relative(root, abs).split(path.sep).join('/');
  if (real === '..' || real.startsWith('../') || path.isAbsolute(real)) deny('fuera del repo');
  // macOS y Windows no distinguen mayúsculas: se compara siempre en minúsculas.
  const f = real.toLowerCase();
  const esTest = /^(apps|packages)\/(.*\/)?((test|tests|__tests__)\/.+|[^/]+\.(test|spec)\.[cm]?[jt]sx?)$/.test(f);
  const texto = String(input.content ?? input.new_string ?? '');
  const solo = (re, que) => { if (!re.test(f)) deny(`solo puedes escribir ${que}, no ${real}`); };

  if (rol === 'analista') {
    solo(/^docs\/trabajo\/historias-[\w-]+\.md$/, 'docs/trabajo/historias-<id>.md');
    if (/^\s*ESTADO:\s*APROBADO/im.test(texto)) deny('G1: solo una persona aprueba las historias');
  } else if (rol === 'publicador') {
    solo(/^docs\/trabajo\/publicadas-[\w-]+\.md$/, 'docs/trabajo/publicadas-<id>.md');
  } else if (rol === 'probador') {
    if (!esTest) solo(/^docs\/trabajo\/tests-[\w-]+\.md$/, 'tests y docs/trabajo/tests-<id>.md');
  } else if (rol === 'escribano') {
    solo(/^docs\/evidencias\//, 'en docs/evidencias/');
  } else if (rol === 'implementador') {
    if (esTest) deny(`${real} es un test del probador; si está mal devuelve BLOQUEADO: test`);
    if (/(^|\/)vitest\.(config|workspace)\./.test(f) && fs.existsSync(abs)) deny(`${real} ya existe y decide qué tests se ejecutan`);
    if (f.startsWith('packages/tools/')) deny(`${real} es una herramienta de verificación`);
    solo(
      /^(apps\/|packages\/|docs\/trabajo\/(impl|contrato)-[\w-]+\.md$|openspec\/changes\/(?!archive\/)[^/]+\/tasks\.md$|(package(-lock)?\.json|tsconfig[\w.-]*\.json|\.gitignore|readme\.md)$)/,
      'código en apps/ y packages/, tus informes y tasks.md; si la spec está mal devuelve SPEC-DESVIADA',
    );
  } else {
    deny('rol desconocido');
  }
  process.exit(0);
});
