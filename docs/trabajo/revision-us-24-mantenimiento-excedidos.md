VEREDICTO: APROBADO

CRITERIOS:
- CA1 (13:30 marca, sigue EN_CURSO, sin fin ni minutos) → routes/mantenimiento.test.ts CA1 y domain/mantenimiento.test.ts CA1 → ok
- CA2 (13:00 no marca) → routes CA2 y domain CA2 → ok
- CA3 (13:10 exacto no marca, comparación estricta `now > inicio+4h`) → routes CA3 y domain CA3 → ok
- CA4 (segunda ejecución idempotente, marcados vacío, fila idéntica, sin duplicados) → routes CA4 y domain CA4 → ok
- CA5 (u1 USUARIO obtiene 200 y no ROL_NO_AUTORIZADO, resultado depende solo del reloj inyectado: 13:00 no marca y 13:30 sí) → routes CA5 → ok
- CA6 (excesoDesde = inicio+4h = 13:10+01:00, no 13:30) → routes CA6 y domain CA1 → ok

HALLAZGOS:
1. Baja. apps/api/src/domain/mantenimiento.test.ts y routes/mantenimiento.test.ts: todos los tests usan fechas de invierno (+01:00). No hay test de excesoDesde en horario de verano (+02:00) ni en el cambio de hora. He verificado a mano con un test temporal, ya borrado, que `isoMadrid` es correcta en estos casos:
   - 2026-07-01T11:10Z → 13:10+02:00
   - 2026-12-01T12:10Z → 13:10+01:00
   - Cambio de hora de marzo: 00:30Z → 01:30+01:00 y 01:30Z → 03:30+02:00
   - Cambio de hora de octubre: 00:30Z → 02:30+02:00 y 01:30Z → 02:30+01:00
   - Fracciones de segundo: 11:10:00.750Z → 13:10:00+02:00
   El código es correcto. Solo falta cobertura de verano, que no exige ningún criterio de la historia.
2. Baja. `git diff main...HEAD` incluye cambios de US-14 (no-disponible.test.ts, contrato y change de US-14, etc.). Los hashes 8719cd1 y anteriores están en la rama, pero la rama `main` local va por detrás del merge de US-14. No es alcance de US-24; el orquestador debería actualizar `main` o usar el diff `2249718^..HEAD` al evaluar el alcance. El código propio de US-24 se limita a mantenimiento.ts (dominio y ruta), el registro en routes/index.ts, los tests, el contrato, el resumen, tasks.md y la línea en decisiones.md.
3. Baja. `marcarExcedidos` interpreta `inicio` con `new Date(f.inicio)`. Es correcto mientras `inicio` se guarde en ISO UTC con Z, como hace el resto del código. No es un fallo, solo un supuesto implícito.

Comprobaciones pedidas, todas conformes:
- Los tests no cambiaron tras 2249718: `git diff --name-only 2249718..HEAD` lista solo mantenimiento.ts, routes/index.ts, routes/mantenimiento.ts, contrato, impl y tasks.md. Ninguno de los dos ficheros .test.ts figura.
- Comparación estricta: `now.getTime() > exceso.getTime()`. Con 13:10 exacto no marca, y el test CA3 lo ejercita.
- `excesoDesde` se calcula como inicio+4h (no el momento de detección), con Intl en `Europe/Madrid`, y no se persiste.
- Idempotencia: la consulta filtra `excedido = 0`, así que una segunda ejecución devuelve `[]` y no modifica nada.
- Reloj inyectable: la ruta usa `now()` de Deps, sin `Date.now()` ni cron.
- Seguridad: SQL parametrizado (`UPDATE ... WHERE id = ?`; el SELECT es constante, sin entrada de usuario). Sin comprobación de rol, conforme a PA-9. Sin cuerpo que validar. Sin dependencias nuevas ni llamadas a IA ni secretos.
- Contrato: respuesta 200 `{marcados:[{codigo,excesoDesde}]}`, sin errores específicos. La spec y el código coinciden, así que no hay SPEC-DESVIADA.

EVIDENCIA:
- `npm run build` → vite build correcto (26 módulos).
- `npm test` → api: 21 ficheros, 152 tests pasados, 0 fallos (mantenimiento.test.ts de rutas: 6 tests). web: sin tests, sale con código 0.
- `git diff --name-only 2249718..HEAD` → sin ficheros de test modificados.
- Test temporal de `isoMadrid` en verano, invierno y cambios de hora: salidas correctas, listadas en el hallazgo 1. Fichero eliminado; `git status` solo muestra los ficheros no versionados previos (Inicio.html y prompts-equipo.md).
