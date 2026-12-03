# Design

## Context

Base común en `main`: `createApp({ db, now })`, `X-Usuario-Id` → `req.usuario`, `DomainError` + `statusFor`
(422 para `FECHA_NO_PERMITIDA`/`VALIDACION`, 409 para el resto), `runRules` y tabla `bonos`
(`id, usuario_id, tipo, desde, hasta`). El seed guarda `tipo` como `BONO_PLUS`/`BONO_BASICO`. Ver proposal.md.

## Goals / Non-Goals

**Goals:** endpoint de contratación según la spec; reutilizar `runRules` y los errores existentes.

**Non-Goals:** tarifas, bonos aplicados a préstamos, "Mi cuenta", web, listar bonos.

## Decisions

- **Montaje:** un router `routes/bonos.ts` montado con una línea en `routes/index.ts`; dominio puro en `domain/bonos.ts` (fechas y solapamiento), sin tocar `errors.ts`.
- **Tipo API vs. almacenado:** la API usa `BASICO`/`PLUS` (diccionario de E3); se guarda `BONO_<tipo>` para ser coherente con el seed y se devuelve sin prefijo.
- **Validación:** zod solo para la forma (`tipo` enum, `desde` regex `YYYY-MM-DD` y fecha real); el resto, como validadores ordenados con `runRules`: titular → fecha → solapamiento (decisión P5 confirmada por una persona).
- **Fechas:** cadenas `YYYY-MM-DD` operadas en UTC (suma de 29 días sin husos). "Hoy" = fecha del reloj `now()` en Europe/Madrid (`Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid' })`).
- **Solapamiento:** existe otro bono del usuario con `desde_existente <= hasta_nuevo` y `hasta_existente >= desde_nuevo` (comparación de cadenas ISO).
- **Id:** `BN-<n>` siguiente al máximo existente (como `BN-001`), dentro de una transacción con la comprobación de solapamiento.
- **Sin cabecera:** `req.usuario` indefinido → `NO_ES_TITULAR`.
- **Forma de respuesta:** `{ id, usuarioId, tipo, desde, hasta }`.

## Risks / Trade-offs

- Peticiones concurrentes del mismo usuario → transacción síncrona de `better-sqlite3`/SQLite evita la carrera.
- `:id` inexistente distinto del titular → `NO_ES_TITULAR` (409) por la regla R8, no 404.
