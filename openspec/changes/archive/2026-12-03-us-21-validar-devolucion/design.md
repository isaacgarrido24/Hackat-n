# Design

## Context

`devolverVehiculo` (`apps/api/src/domain/prestamos.ts`) ya valida, en este orden, préstamo inexistente (404), `PRESTAMO_YA_FINALIZADO` y la lista `validadoresDevolver`, hoy vacía, con contexto `{ prestamo, vehiculo, usuarioId, estacionId }`. Las reglas necesitan además la estación y su ocupación. `estaciones` tiene `capacidad` y `activa`; `vehiculos.estacion_id` y `estado` permiten contar los presentes. En la semilla solo ST-09 está inactiva (capacidad 8, sin vehículos) y ST-07 tiene 6 vehículos de 12. Ver proposal.md.

## Goals / Non-Goals

**Goals:**
- Los tres validadores R7, R8 y R9 en orden, reutilizando `runRules`.
- Un cálculo de docks libres reutilizable por E1.

**Non-Goals:**
- Batería, exceso e importe; la pantalla de docks libres de E1.

## Decisions

- Se amplía `CtxDevolver` con `estacion` (fila de `estaciones` o `null` si no existe) y `docksLibres` (número). `devolverVehiculo` los consulta una sola vez antes de `runRules`, dentro de la transacción.
- Módulo propio `docks.ts` con `docksLibres(db, estacionId)`: capacidad menos `COUNT` de vehículos con `estacion_id = ?` y estado `DISPONIBLE`, `RESERVADO` o `AVERIADO` (E1 R2). Consulta parametrizada. El vehículo que se devuelve está `EN_USO`, así que no cuenta aunque conserve `estacion_id` de origen.
- Validadores `soloTitular`, `estacionOperativa` y `estacionConDock` en `validadoresDevolver`, en ese orden. Una estación inexistente da `ESTACION_NO_OPERATIVA` (PA-4).
- Códigos 409 por el mapeo por defecto de `statusFor`; sin cambios en la ruta.
- El orden global queda: 404, `PRESTAMO_YA_FINALIZADO`, R7, R8, R9. Un no titular que devuelve un préstamo ya finalizado recibe `PRESTAMO_YA_FINALIZADO` (suposición: lo fija US-20 y no se cambia aquí).
- Los CA4, CA6 y CA7 necesitan preparar estaciones llenas o inactivas con SQL en el test; no se inventa ninguna estación nueva.

## Risks / Trade-offs

- [Los tests de US-20 podrían usar una estación sin docks] → Se ejecuta la suite completa; si alguno falla, es un dato de test de US-20, no se cambia su intención.
- [`docksLibres` podría duplicarse cuando E1 implemente la disponibilidad] → Queda en un módulo propio y exportado para reutilizarlo.
