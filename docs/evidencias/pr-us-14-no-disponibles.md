# [US-14] Rechazar vehículos no disponibles

Closes #19

Historia US-14 (issue #19), regla R2 de E2. Change `openspec/changes/us-14-no-disponibles/`. Contrato en `docs/trabajo/contrato-us-14-no-disponibles.md`. Regla de E2 cubierta: R2 (`VEHICULO_NO_DISPONIBLE`), aplicada a reservar y a desbloquear. R1 y R3 a R6 quedan fuera de esta historia; la verificación del orden entre reglas es US-19.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente sin hallazgos altos ni medios.

Commits (en este orden):
- `963ae9e` US-14: spec aprobada en G2 (change de OpenSpec)
- `0e4205d` US-14: tests en rojo (hash de tests de esta PR)
- `1c14eaf` US-14: contrato y tareas de no disponibles (implementación)

## Resumen
- Sin código de producción nuevo. R2 ya existía desde US-11 y US-12: `apps/api/src/domain/reservas.ts:15-18` (`vehiculoDisponible`, solo admite DISPONIBLE) y `apps/api/src/domain/prestamos.ts:18-22` (`vehiculoDesbloqueable`, admite DISPONIBLE o RESERVADO con reserva ACTIVA del mismo usuario).
- Nuevo: 4 tests de integración en `apps/api/src/routes/no-disponible.test.ts`, uno por criterio (CA1 a CA4).
- Contrato: 409 `VEHICULO_NO_DISPONIBLE` sin reserva, préstamo ni cambio de estado en los casos de AVERIADO, EN_USO y RESERVADO (también reservar un RESERVADO por su propio titular). 201 al desbloquear la reserva propia ACTIVA. Sin cambios en entradas ni en el resto de respuestas 2xx.
- Sin dependencias nuevas, sin migraciones, sin endpoints nuevos.

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/no-disponible.test.ts`. Reloj de tests: martes 2026-12-01 09:10 Europe/Madrid, dentro de horario, para que R1 no interfiera.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 vehículo averiado | B-060 AVERIADO, u2 desbloquea: 409 `VEHICULO_NO_DISPONIBLE`, B-060 sigue AVERIADO, no se crea préstamo | `[US-14] CA1 Desbloquear B-060 AVERIADO: 409 VEHICULO_NO_DISPONIBLE` (`routes/no-disponible.test.ts:28-36`) | verde desde `0e4205d` (ver hallazgo 1) |
| CA2 vehículo en uso | B-001 EN_USO por u1, u2 reserva: 409 `VEHICULO_NO_DISPONIBLE`, sigue EN_USO, no se crea reserva | `[US-14] CA2 Reservar B-001 EN_USO por u1: 409 VEHICULO_NO_DISPONIBLE` (`routes/no-disponible.test.ts:38-47`) | verde desde `0e4205d` |
| CA3 desbloquear la reserva propia | P-002 RESERVADO por u1 con reserva ACTIVA, u1 desbloquea: 201, estado EN_USO | `[US-14] CA3 Desbloquear P-002 reservado por u1 con reserva ACTIVA: 201` (`routes/no-disponible.test.ts:49-55`) | verde desde `0e4205d` |
| CA4 reservar lo ya reservado por uno mismo | P-002 RESERVADO por u1, u1 reserva de nuevo: 409 `VEHICULO_NO_DISPONIBLE`, sigue RESERVADO, no se crea reserva | `[US-14] CA4 Reservar P-002 ya reservado por u1: 409 VEHICULO_NO_DISPONIBLE` (`routes/no-disponible.test.ts:57-66`) | verde desde `0e4205d` |

Los 409 comprueban el `code`, que el estado del vehículo no cambia y que no se crea reserva ni préstamo (por recuento de filas antes y después).

## Hallazgos del revisor

Revisión independiente en `docs/trabajo/revision-us-14-no-disponibles.md`: **APROBADO**, sin hallazgos altos ni medios. El informe no declara el modelo del revisor.

1. **(baja) El commit `0e4205d` no estuvo en rojo.** Los 4 tests pasan sin código nuevo, porque R2 ya existía desde US-11 y US-12. El implementador lo declara y es coherente con el contrato. Consecuencia: el nombre "tests en rojo" no refleja una fase roja real. Se deja constancia aquí; no hay corrección de código.
2. **(baja, sin problema) SQL directo en el test.** `no-disponible.test.ts:11-25` inserta datos con SQL directo. Los valores van parametrizados y solo existen en tests.
3. **Código existente conforme.** `vehiculoDisponible` rechaza RESERVADO (incluido el propio titular, CA4), EN_USO y AVERIADO. `vehiculoDesbloqueable` rechaza AVERIADO y EN_USO. No hay divergencia entre spec y código: sin `SPEC-DESVIADA`.
4. **Alcance y seguridad.** El diff contra `main` toca 9 ficheros (+194 líneas): tests, docs de contrato, openspec y el marcador `g2-us-14-no-disponibles.ok`. Sin código de producción, sin cambios en `package.json`, sin secretos ni llamadas a IA. La revisión no auditó la validación de entradas del resto de la API.
5. **Tests inmutables.** `git diff --name-only 0e4205d..HEAD` solo lista `contrato-us-14-no-disponibles.md`, `impl-us-14-no-disponibles.md` y `openspec/changes/us-14-no-disponibles/tasks.md`. Ningún test cambió tras `0e4205d`.
6. **Importes, horas y orden de reglas.** Esta historia no toca importes ni horas Europe/Madrid más allá del reloj de test. No ejercita el orden entre varias reglas (R2 frente a R1, R3, R4, R5 o R6): corresponde a US-19.

## Pruebas
- `npm test` en la raíz, según la revisión y el informe del implementador: API con 19 ficheros y 141 tests en verde, 0 fallos. La web no tiene ficheros de test y sale con código 0 por `--passWithNoTests`.
- `git diff main...HEAD --stat`: 9 ficheros, +194 líneas.
- `npm run build`: OK según el informe del implementador (`docs/trabajo/impl-us-14-no-disponibles.md`). El revisor no lo ejecutó.
- Fallos en `0e4205d`: 0. Los 4 tests ya pasaban en ese commit, así que no hay medición de fallo previo a la implementación.

## Pendientes y datos sin medir
- Orden entre R2 y las reglas R1, R3, R4, R5 y R6 al reservar y desbloquear: US-19 (CA1 y CA2 de US-19 cubren R2 frente a R1 y R4).
- Coste de US-14 por separado: sin medir. El libro de la máquina no separa por historia (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir. Hay una sola revisión registrada y ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5): sin medir.
- Modelo del revisor: no declarado en `docs/trabajo/revision-us-14-no-disponibles.md`.
- No existe `docs/trabajo/tests-us-14-no-disponibles.md`. Los tests se describen a partir de `apps/api/src/routes/no-disponible.test.ts` y de la revisión.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
