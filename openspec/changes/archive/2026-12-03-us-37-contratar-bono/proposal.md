# Proposal

## Why

La épica E3 (R6–R8) permite a un usuario contratar un bono de 30 días con ventajas de tarifa. Hoy la API no
tiene ningún endpoint de negocio para bonos; sin él, las historias de tarifas y "Mi cuenta" (E3) no pueden
partir de bonos creados por los usuarios. Issue #39 (US-37).

## What Changes

- Nuevo endpoint `POST /api/usuarios/:id/bonos` con cuerpo `{ tipo, desde }` que crea un bono.
- `hasta` = `desde` + 29 días (30 días en total, ambos incluidos).
- Reglas: solo el titular (R8), `desde` no anterior a hoy (R6), sin solapamiento con otro bono (R7).
- Orden de validación fijado (decisión P5, confirmada por una persona): forma → titular → fecha → solapamiento.
- Sin cálculo de tarifas, sin "Mi cuenta", sin web (otras historias de E3).

## Capabilities

### New Capabilities
- `contratacion-bonos`: contratación de un bono por su titular, vigencia de 30 días y rechazo por fecha pasada, solapamiento o titular distinto.

### Modified Capabilities

## Impact

- `apps/api`: nueva ruta y módulo de dominio de bonos; se monta con una línea en `routes/index.ts`.
- Tabla `bonos` existente (sin cambios de esquema). Códigos `FECHA_NO_PERMITIDA` (422), `BONO_YA_ACTIVO` y `NO_ES_TITULAR` (409) ya encajan en `statusFor`.
