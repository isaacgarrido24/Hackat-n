Closes #25

> **NO FUSIONAR** hasta que US-21 (titular, estación activa y dock libre) esté lista. Hasta entonces nada valida titular ni estación: cualquier usuario puede finalizar el préstamo de otro, una estación inexistente da error de clave foránea (500 sin `code`, sin nada escrito) y se puede devolver a una estación inactiva o llena (hallazgo medio 3 del revisor). Mitigación indicada por el revisor: fusionar US-20 y US-21 seguidas y no desplegar US-20 sola.

# [US-20] Devolver un vehículo y finalizar el préstamo

Historia US-20 (issue #25). Change `openspec/changes/us-20-devolver/`. Contrato en `docs/trabajo/contrato-us-20-devolver.md`. Implementación en `docs/trabajo/impl-us-20-devolver.md`.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente en `docs/trabajo/revision-us-20-devolver.md`: APROBADO, sin hallazgos altos; 1 media (hallazgo 3, ver aviso de arriba) y 3 bajas (hallazgos 1, 2 y 4).

Commits (en este orden):
- `dc25087` US-20: spec aprobada en G2 (change de OpenSpec)
- `887db58` US-20: tests en rojo (hash de tests de esta PR). 12 fallos en rojo según el encargo; ningún fichero de `docs/trabajo/` registra ese número.
- `9cedb9e` US-20: devolver un vehículo y finalizar el préstamo (implementación y contrato)

## Resumen
- `POST /api/prestamos/:id/devolver` con cabecera `X-Usuario-Id` y cuerpo `{ "estacionId": string }`.
- Respuesta 200 `{ vehiculo, prestamo }` con la forma del desbloqueo: préstamo FINALIZADO, vehículo DISPONIBLE en `estacionId`. La batería se devuelve tal cual estaba.
- `minutos = ceil((fin - inicio) / 60000)`, con `fin` = hora actual (reloj inyectable `now`). Se puede devolver a cualquier hora.
- Errores, por orden: 422 `VALIDACION` (falta cabecera o `estacionId`), 404 `NO_ENCONTRADO`, 409 `PRESTAMO_YA_FINALIZADO` (código nuevo, pendiente de confirmar en G2; no cambia nada).
- Escritura en `db.transaction`. Solo se modifican `prestamos` y `vehiculos`.
- `validadoresDevolver` exportada y vacía en esta historia (R7 a R9 llegan en US-21).
- SQL parametrizado. Sin dependencias nuevas (package.json y package-lock.json sin cambios), sin migraciones, sin llamadas a IA ni secretos.
- Fuera de alcance: titular, estación existente o con docks, batería (US-22), exceso (US-23) e importe.

## Criterio -> test

Ficheros de tests de aceptación: `apps/api/src/routes/devolver.test.ts` y `apps/api/src/domain/devolucion.test.ts`. Los tests no cambiaron tras `887db58` (`git diff --name-only 887db58..HEAD` no lista ningún fichero de test).

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 devolución correcta | 09:10 a 09:50: 200, B-001 DISPONIBLE en ST-05, BC-xxxx, minutos 40, excedido false, FINALIZADO con destino ST-05 | `routes/devolver.test.ts` CA1 (flujo real de desbloquear y devolver, comprueba respuesta y filas en BD) y `domain/devolucion.test.ts` CA1 (40 min exactos dan 40) | verde en `9cedb9e` |
| CA2 redondeo hacia arriba | 09:50:30 da 41 | `routes/devolver.test.ts` CA2 y `domain/devolucion.test.ts` CA2 | verde en `9cedb9e` |
| CA3 devolver a las 22:30 | Devolución fuera del horario de servicio | `routes/devolver.test.ts` CA3 y `domain/devolucion.test.ts` CA3 | verde en `9cedb9e` |
| CA4 préstamo ya finalizado | 409 `PRESTAMO_YA_FINALIZADO`; vehículo y préstamo no cambian | `routes/devolver.test.ts` CA4 (compara filas antes y después) y `domain/devolucion.test.ts` CA4 | verde en `9cedb9e` |
| CA5 préstamo inexistente | 404 `NO_ENCONTRADO` con `code` y `message` | `routes/devolver.test.ts` CA5 y `domain/devolucion.test.ts` CA5 | verde en `9cedb9e` |
| Extra del contrato | 422 `VALIDACION` sin cabecera y sin `estacionId`; sin cambios en BD | `routes/devolver.test.ts` (2 tests) | verde en `9cedb9e` |
| `validadoresDevolver` | exportada y vacía | `domain/devolucion.test.ts` | verde en `9cedb9e` |

## Hallazgos del revisor
1. [baja] Orden de validaciones y transacción conforme al contrato (422, 404, 409, `runRules`, escritura). Con FK activas, una estación inexistente falla en el primer UPDATE y no deja nada escrito. Sin cambio requerido.
2. [baja] Los tests de orden 404 y 409 se escriben por separado. Ningún test combina varias reglas, y hoy no hay reglas en la lista.
3. [media] Hasta US-21 nada valida titular, existencia de estación, estación activa ni docks libres (riesgo conocido y aceptado en `design.md`):
   a) cualquier usuario, incluso con un `X-Usuario-Id` inexistente, puede finalizar el préstamo de otro (el `usuarioId` de la ruta no se usa);
   b) una estación inexistente da error de FK: 500 sin `code` de dominio, pero atómico;
   c) se puede devolver a una estación inactiva (ST-09) o llena: el vehículo queda DISPONIBLE y la ocupación puede superar la capacidad. Ningún escenario de US-20 la cubre.
   El revisor no encuentra vías más graves: no hay escalada, inyección ni pérdida de datos.
4. [baja] `PRESTAMO_YA_FINALIZADO` es un código nuevo fuera del contrato de la épica. Pendiente de confirmar en G2. Sale 409 por el mapeo por defecto de `statusFor`.
5. Seguridad básica: SQL parametrizado en todas las consultas; `estacionId` validado como string no vacío; sin secretos; reloj inyectable; horas en ISO UTC; sin importes. Sin hallazgos de severidad alta.
6. SPEC-DESVIADA: ninguna.
7. Alcance: correcto. No hay batería, exceso, R7 a R9 ni importe, ni cambios en web.
8. Tests en rojo: ningún fichero de test cambió tras `887db58`.

## Pruebas
- `npm run build`: OK.
- `npm test`: API con 21 ficheros y 154 tests en verde (según la revisión). La web no tiene tests y sale con código 0 (`--passWithNoTests`).
- Diff `origin/main...HEAD`: 12 ficheros, 384 inserciones y 1 borrado. Los ficheros sin seguimiento (`Inicio.html` y `docs/evidencias/prompts-equipo.md`) no forman parte del diff.
- En rojo en `887db58`: 12 fallos (dato del encargo; ningún fichero lo registra).
- Coste de US-20 por separado: sin medir (ver `docs/evidencias/coste.md`).

## Pendientes y datos sin medir
- Persona responsable y número de vueltas: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5) y del revisor: sin medir. El informe de revisión no declara el modelo.
- Los tests se describen a partir de la revisión; no se ha leído ningún fichero de test para esta PR.
- Código `PRESTAMO_YA_FINALIZADO`: pendiente de confirmar en G2.
- US-21 (titular, estación activa y dock libre): pendiente. Es condición para fusionar (ver aviso de arriba).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
