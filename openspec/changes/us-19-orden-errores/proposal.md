# Proposal

## Why

Si varias reglas se incumplen a la vez, el usuario debe recibir un único error claro, el de la primera regla de la tabla, para saber qué corregir primero (historia US-19, issue #24, orden R1 a R6 de E2). Las listas de validadores ya están ordenadas desde US-13 a US-18; falta fijar el orden con tests de combinación.

## What Changes

- Se fija como requisito verificable el orden de las validaciones al reservar y desbloquear: R1 horario, R2 disponibilidad, R3 usuario bloqueado, R4 un solo préstamo o reserva, R5 batería, R6 reserva caducada (solo al desbloquear).
- Se añaden tests de combinación: R1 antes que R2, R2 antes que R4, R4 antes que R5, R3 antes que R5, R4 antes que R6 y R1 antes que R6.
- No se espera cambio de código de producción: los tests deben pasar con las listas actuales. Si alguno falla, se corrige el orden con el cambio mínimo.

Fuera de alcance: cambiar o añadir reglas, y el orden de la devolución (R7 a R9, ya fijado en US-21).

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el requisito de orden de las validaciones de reservar y desbloquear.

## Impact

- Código: ninguno previsto; solo tests en `apps/api/src/routes/`.
- API: sin endpoints ni códigos nuevos.
- Datos: los casos se preparan con la semilla y SQL parametrizado en el test; el bloqueo se declara con el puerto de usuario bloqueado de US-15.
- Dependencia: parte de la rama de US-18 (PR #93).
