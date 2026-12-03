VEREDICTO: APROBADO

CRITERIOS:
- CA1 (historia US-17). Desbloquear P-018 al 19 % da 409 `BATERIA_INSUFICIENTE`. Test: apps/api/src/routes/bateria.test.ts:19. Además comprueba que P-018 sigue `DISPONIBLE` y que no hay reservas ni préstamos nuevos. → ok
- CA2. Desbloquear P-017 al 20 % exacto da 201, lo que cubre el límite. Test: apps/api/src/routes/bateria.test.ts:32 (estado `EN_USO` y un préstamo más). En unidad, el 19 y el 20 % se prueban en apps/api/src/domain/bateria.test.ts:19 y :22. → ok
- CA3. Reservar P-018 al 19 % da 409 `BATERIA_INSUFICIENTE` sin cambios. Test: apps/api/src/routes/bateria.test.ts:41. → ok
- CA4. Desbloquear la bici B-003 con batería nula da 201. Test: apps/api/src/routes/bateria.test.ts:54, que además confirma en la base de datos que la batería es null. En unidad: apps/api/src/domain/bateria.test.ts:31. → ok
- Escenario de la spec "R2 antes que R5" al desbloquear: P-018 reservado por u1 con el 19 %; u2 recibe `VEHICULO_NO_DISPONIBLE`. Test: apps/api/src/routes/bateria.test.ts:65. → ok, y la mutación lo detecta.
- R2 antes que R5 al reservar (tarea 2.2). Test: apps/api/src/routes/bateria.test.ts:78. → ok, y la mutación lo detecta.
- Patinete con batería nula tratado como insuficiente (suposición del design). Test: apps/api/src/domain/bateria.test.ts:28. → ok
- Constante 20 y message con el porcentaje actual y el mínimo (tareas 1.1 y 1.2). Tests: apps/api/src/domain/bateria.test.ts:16 y :34. → ok
- Sin regresión en US-11 a US-13: horario.test.ts (9), desbloquear.test.ts (6), prestamos.test.ts (5) y reservas.test.ts (4) en verde. → ok

HALLAZGOS:
1. (baja) Regla del punto 8. `git diff --name-only 2a9a732..HEAD` muestra un fichero de test añadido después del commit en rojo: apps/api/src/domain/bateria.test.ts, del commit 571aeeb. El test en rojo apps/api/src/routes/bateria.test.ts no cambió: `git diff 2a9a732 HEAD` sobre ese fichero sale vacío. Valoro la excepción como aceptable por cuatro motivos:
   - El fichero solo añade tests y no rebaja ninguna aserción existente.
   - Lo escribió el probador, no el implementador (el hook guardia se lo impide al implementador).
   - Cubre exactamente las tareas 1.1 y 1.2 de tasks.md.
   - Los valores esperados (19, 20, 100, null, BICI) salen de la spec y del design, no del código.
   Aun así, no puedo verificar que lo escribiera sin mirar la implementación. Conviene que la puerta G3 deje constancia de esta excepción al proceso.
2. (baja) docs/trabajo/tests-us-17-bateria-minima.md se contradice. La línea 3 dice que el test unitario lo escribe el implementador; la línea 16 dice que lo añadió el probador después. Es una incoherencia documental; el código no se ve afectado.
3. (baja) Ningún test de US-17 cubre la combinación "fuera de horario + batería baja" (R1 antes que R5). El orden se cumple por construcción en apps/api/src/domain/reservas.ts:19 y apps/api/src/domain/prestamos.ts:23, pero no hay test que lo fije. El design difiere la verificación del orden completo a US-19, así que esto queda fuera del alcance de esta historia. Lo dejo anotado.
4. (informativo) El 409 y el patinete nulo de los tests de rutas se comprueban solo en unidad: a nivel HTTP no hay ningún patinete con batería nula en la semilla. Es coherente con la spec, que no pide ese escenario por HTTP.

Revisión del código, la spec y el contrato:
- Código:
  - apps/api/src/domain/bateria.ts:5-13: `BATERIA_MINIMA = 20`. Un patinete pasa solo si `bateria !== null && bateria >= 20`; con null o menos devuelve `DomainError('BATERIA_INSUFICIENTE', ...)`. Cualquier tipo que no sea PATINETE, la bici incluida, devuelve null.
  - El validador está justo después de R2 en las dos listas: apps/api/src/domain/reservas.ts:19 `[dentroDeServicio, vehiculoDisponible, bateriaSuficiente]` y apps/api/src/domain/prestamos.ts:23 `[dentroDeServicio, vehiculoDesbloqueable, bateriaSuficiente]`.
  - Las reglas se evalúan dentro de `db.transaction` antes de cualquier INSERT o UPDATE (reservas.ts:27-28, prestamos.ts:45-46). Por eso un error no deja cambios, y los tests lo comprueban.
- Spec y design: coinciden con el código, sin SPEC-DESVIADA. Desde 359e20c no han cambiado ni la spec ni design.md (`git diff 359e20c HEAD` sobre los dos sale vacío). tasks.md solo cambió en las casillas marcadas.
- Contrato: docs/trabajo/contrato-us-17-bateria-minima.md fija el 409 `BATERIA_INSUFICIENTE`, la posición tras R2 y que no hay cambios en las respuestas 2xx. Coincide con la implementación y con los tests, que comprueban status, `code` y que `message` es un string.
- Alcance: solo se tocan bateria.ts, la línea de la lista en reservas.ts y prestamos.ts, los tests y la documentación del change. No hay cambios ajenos a la historia.
- Seguridad:
  - El diff no toca ningún package.json ni lockfile.
  - No aparece nada parecido a secretos (grep de secret, token, password, api key, openai y anthropic: sin resultados).
  - No hay llamadas a IA.
  - El SQL nuevo del código va parametrizado. La interpolación de `${tabla}` en el helper del test (routes/bateria.test.ts:6-7) está acotada a un tipo literal y solo vive en el test.
  - No hay entradas nuevas que validar.
- Importes, zona horaria y reloj: no les afecta. El validador recibe `now` pero no lo usa, y los tests usan `testClock()` (apps/api/src/test/helpers.ts).

EVIDENCIA:
- `git log --oneline origin/main..HEAD` → 359e20c spec G2, 2a9a732 tests en rojo, d7af500 implementación, 571aeeb test unitario. El orden es el esperado.
- `git diff 2a9a732 HEAD -- apps/api/src/routes/bateria.test.ts` → vacío: el test en rojo no se modificó.
- `git diff 359e20c HEAD -- openspec/changes/us-17-bateria-minima/specs openspec/changes/us-17-bateria-minima/design.md` → vacío: la spec no cambió tras G2.
- `git diff --name-only 2a9a732..HEAD` → domain/bateria.test.ts, domain/bateria.ts, domain/prestamos.ts, domain/reservas.ts, contrato, impl, tests-doc y tasks.md. El único fichero de test es el unitario nuevo (hallazgo 1).
- `npm test` (raíz) → API: Test Files 14 passed (14), Tests 104 passed (104). Web: sin tests, exit 0.
- `npm run build` → `tsc --noEmit && vite build` OK, exit 0.
- Mutación: en reservas.ts:19 y prestamos.ts:23 cambié `vehiculoDisponible`/`vehiculoDesbloqueable` por `bateriaSuficiente` en el orden de la lista y ejecuté `npx vitest run` en apps/api → 2 failed | 102 passed. Fallan exactamente "[US-17] R2 antes que R5 al desbloquear" y "[US-17] R2 antes que R5 al reservar", así que la mutación queda detectada. Después restauré con `git checkout apps/api/src/domain/reservas.ts apps/api/src/domain/prestamos.ts`; `git status --short` solo muestra los ficheros sin seguimiento que ya había (Inicio.html y docs/evidencias/prompts-equipo.md).
