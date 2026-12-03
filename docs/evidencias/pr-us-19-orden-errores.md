Closes #24

# [US-19] Orden de las validaciones de reservar y desbloquear

Historia US-19 (issue #24), regla de orden de E2. Change `openspec/changes/us-19-orden-errores/`. Contrato en `docs/trabajo/contrato-us-19-orden-errores.md`. Implementación en `docs/trabajo/impl-us-19-orden-errores.md`. Revisión independiente en `docs/trabajo/revision-us-19-orden-errores.md`.

Historia de solo verificación: no añade código de producción ni endpoints. El orden R1 a R6 ya existía en `validadoresReservar` (`apps/api/src/domain/reservas.ts`) y en `validadoresDesbloquear` (`apps/api/src/domain/prestamos.ts`). Los tests nacen en verde: no hay fase roja previa, y así lo declara el implementador.

Dependencia: esta PR depende del PR #93 (US-18, rama `us-18-caducar-reservas`). R6 (`RESERVA_CADUCADA`) llega con US-18; hay que fusionar #93 antes que esta PR.

Orden fijado por el contrato (gana el primer error):

1. R1 `FUERA_DE_SERVICIO` (horario)
2. R2 `VEHICULO_NO_DISPONIBLE`
3. R3 `USUARIO_BLOQUEADO`
4. R4 `PRESTAMO_ACTIVO`
5. R5 `BATERIA_INSUFICIENTE`
6. R6 `RESERVA_CADUCADA` (solo desbloquear)

La revisión comprueba que el orden de `validadoresReservar` es R1, R2, R3, R4, R5 y el de `validadoresDesbloquear` es R1 a R6, en coincidencia con la spec y el contrato. Cada test además comprueba que no hay efectos laterales. El reloj de test es inyectado y las horas de Europe/Madrid están verificadas (22:05 = 21:05Z).

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/orden-errores.test.ts`.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 | FUERA_DE_SERVICIO sobre VEHICULO_NO_DISPONIBLE (22:05, B-060 averiado) | `apps/api/src/routes/orden-errores.test.ts` (CA1) | ok |
| CA2 | VEHICULO_NO_DISPONIBLE sobre PRESTAMO_ACTIVO (reservar) | `apps/api/src/routes/orden-errores.test.ts` (CA2) | ok |
| CA3 | PRESTAMO_ACTIVO sobre BATERIA_INSUFICIENTE (P-018 al 19 %) | `apps/api/src/routes/orden-errores.test.ts` (CA3) | ok |
| CA4 | USUARIO_BLOQUEADO sobre BATERIA_INSUFICIENTE | `apps/api/src/routes/orden-errores.test.ts` (CA4) | ok |
| CA5 | PRESTAMO_ACTIVO sobre RESERVA_CADUCADA | `apps/api/src/routes/orden-errores.test.ts` (CA5) | ok |
| CA6 | FUERA_DE_SERVICIO sobre RESERVA_CADUCADA (22:05) | `apps/api/src/routes/orden-errores.test.ts` (CA6) | ok |

Los nombres de test exactos de cada CA no constan en la revisión; la columna Test indica el fichero y el número de criterio.

## Verificación

- `npm run build` en la raíz: EXIT=0 (tsc de api y web y vite build sin errores, según el log de la revisión).
- `npm test` en `apps/api`: 40 ficheros, 338 tests en verde, con los 6 de `orden-errores.test.ts` incluidos.
- La web no se probó: el equipo no tiene jsdom instalado, así que no hay ejecución de tests de web para esta PR.
- Diff `7ef3f05^..HEAD`: solo tests, documentación y openspec. Sin código de producción, sin dependencias nuevas, sin secretos.
- El test no cambió entre `c1dbf25` y `73e6746` (según la revisión).

## Hallazgos de la revisión

- (baja) Los tests nacen en verde, así que no hay ciclo rojo. Es coherente con la naturaleza de la historia. Sin acción.
- (baja) `Inicio.html` no está en seguimiento y no pertenece al diff de US-19. No forma parte de esta PR.

Sin hallazgos altos ni medios.

## Pendientes y datos sin medir

- Coste de US-19 por separado: sin medir. El libro suma las sesiones de la máquina y no separa por historia (ver `docs/evidencias/coste.md`).
- Número de vueltas y persona responsable: sin medir. Hay una revisión registrada y ninguna corrección en ficheros.
- Modelo del escribano (Haiku 5.5) y del revisor: sin medir.
- Los hallazgos pendientes que filas anteriores de `registro.md` asignaban a US-19 (R1 frente a R2 y R5 al reservar, R4 frente a R5, R3 frente a R4 al desbloquear) no se mencionan por nombre en la revisión de esta historia. Esta PR no los da por cerrados; la revisión comprueba el orden completo de cada lista.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
