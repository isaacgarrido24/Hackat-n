Closes #27

> **AVISO: ESTA RAMA PARTE DE US-21 (PR #83, BORRADOR), QUE A SU VEZ PARTE DE US-20 (PR #79, BORRADOR).** Orden de fusión obligatorio: **#79 primero, después #83 y por último este PR.** La rama `us-22-bateria-devolver` contiene los commits de US-20 y de US-21. El diff propio de US-22 es `git diff us-21-validar-devolucion...HEAD`.

# [US-22] Descontar la batería del patinete al devolver

Historia US-22 (issue #27). Change `openspec/changes/us-22-bateria-devolver/`. Contrato en `docs/trabajo/contrato-us-22-bateria-devolver.md`. Implementación en `docs/trabajo/impl-us-22-bateria-devolver.md`. Revisión independiente en `docs/trabajo/revision-us-22-bateria-devolver.md`.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente: APROBADO, sin hallazgos altos ni medios; 2 hallazgos de baja gravedad.

Commits propios de US-22 (en este orden):
- `f57be69` US-22: spec aprobada en G2 (change de OpenSpec)
- `c6794d0` US-22: tests en rojo. 12 fallos según el encargo; ningún fichero registra ese número (no existe `docs/trabajo/tests-us-22-bateria-devolver.md`).
- `d9ac5f1` US-22: descontar batería del patinete al devolver (implementación y contrato)
- `62263d6` Merge origin/main en us-22-bateria-devolver (conflictos de evidencias)

## Resumen
- `POST /api/prestamos/:id/devolver` mantiene entrada, orden de validación y errores de US-21. En la salida 200, `vehiculo.bateria` es la batería tras el viaje y queda persistida en el mismo UPDATE del vehículo (`estado, estacion_id, bateria`), dentro de la misma transacción.
- Fórmula (R11), con `minutos` ya redondeados hacia arriba (los mismos que se guardan en el préstamo):
  - PATINETE con batería no nula: `max(0, bateria - floor(minutos / 3))`.
  - BICI o batería nula: sin cambios.
- Supuesto de R11: se usan los minutos ya redondeados hacia arriba. Con ese supuesto, 09:10:00 a 09:12:30 son 3 minutos y gastan 1 punto. El test de CA4 lo confirma (batería 95 %).
- Código: `bateriaTrasViaje(tipo, bateria, minutos)` en `apps/api/src/domain/bateria.ts`; uso en `devolverVehiculo` (`apps/api/src/domain/prestamos.ts`).
- SQL parametrizado con `?`. Sin dependencias nuevas, sin migraciones, sin llamadas a IA ni secretos.
- Fuera de alcance: exceso (US-23) e importe. `excedido` sigue en `false`.

## Desviaciones
Ninguna según la implementación y la revisión. No se tocó ningún test después de `c6794d0`.

## Criterio -> test

Ficheros de tests de aceptación: `apps/api/src/routes/bateria-devolver.test.ts` y `apps/api/src/domain/bateria-viaje.test.ts`.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 | P-017 con 20 %, 10 min → 17 % | `routes/bateria-devolver.test.ts` CA1 (respuesta y BD) y `domain/bateria-viaje.test.ts` CA1 | ok según la revisión |
| CA2 | 60 min → 0 % | `routes/bateria-devolver.test.ts` CA2 y `domain/bateria-viaje.test.ts` CA2 | ok según la revisión |
| CA3 | 120 min → 0 %, no negativa | `routes/bateria-devolver.test.ts` CA3 y `domain/bateria-viaje.test.ts` CA3 | ok según la revisión |
| CA4 | P-002 con 96 %, 2 min → 96 %. Además 09:10:00 a 09:12:30 (3 min) → 95 % | `routes/bateria-devolver.test.ts` CA4 y `domain/bateria-viaje.test.ts` CA4 | ok según la revisión |
| CA5 | B-001, batería nula, sin cambios (respuesta y BD nulas) | `routes/bateria-devolver.test.ts` CA5 y `domain/bateria-viaje.test.ts` CA5 | ok según la revisión |

## Revisión independiente (hallazgos)
1. [baja] Ningún test comprueba de forma explícita que un rechazo por R7, R8 o R9 deje la batería intacta. Por código es correcto: `runRules` lanza antes de cualquier escritura y todo va dentro de `db.transaction`. No es criterio de US-22; es una laguna de cobertura.
2. [baja] Los tests no cambiaron tras `c6794d0`. `git diff --name-only c6794d0..HEAD` solo lista `bateria.ts`, `prestamos.ts`, el contrato, la implementación y `tasks.md`; `tasks.md` solo cambia las casillas.
- Seguridad: SQL parametrizado; la batería es un entero derivado de datos del servidor; sin secretos, sin dependencias nuevas y sin llamadas a IA.
- SPEC-DESVIADA: ninguna.

## Pruebas
- `npm run build`: OK según la revisión (vite, 26 módulos).
- `npm test`: la API pasa 33 ficheros y 265 tests según la revisión. El paquete web no tiene tests y sale con código 0 (`--passWithNoTests`).
- En rojo en `c6794d0`: 12 fallos según el encargo (dato no registrado en ficheros).
- Tamaño del diff propio: 12 ficheros, 241 inserciones y 3 borrados según la revisión (`git diff us-21-validar-devolucion...HEAD --stat`, no ejecutado al redactar este cuerpo).

## Pendientes y datos sin medir
- Persona responsable y número de vueltas: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación.
- Modelo del escribano y del revisor: sin medir. El informe de revisión no declara el modelo.
- Coste de US-22 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Hallazgos 1 y 2 de la revisión: abiertos, baja gravedad.
- Fusión: #79 (US-20), después #83 (US-21), después este PR.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
