# Design

## Context

Tras US-11 existen `reservarVehiculo` en `domain/reservas.ts`, la lista ordenada de validadores (`runRules`), `DomainError` con `statusFor` y `routes/prestamos.ts`. Ver proposal.md. Las tablas `reservas` (estado `ACTIVA`) y `prestamos` ya existen. E1 R2 cuenta los vehículos presentes en una estación por estado (los `EN_USO` no cuentan).

## Goals / Non-Goals

**Goals:**
- Desbloqueo atómico que crea el préstamo y actualiza vehículo y reserva en una transacción.
- Validador R2 de desbloqueo ampliable por US-13 a US-18 en el orden de la épica.

**Non-Goals:**
- Horario, usuario bloqueado, préstamo activo, batería mínima y caducidad de la reserva.

## Decisions

- Nueva función de dominio `desbloquearVehiculo` en un módulo propio (`domain/prestamos.ts`), y la ruta se añade al router de `routes/prestamos.ts`.
- Contexto del validador: `{ vehiculo, usuarioId, reservaActiva }`. La reserva activa se busca por `vehiculo_id` y estado `ACTIVA`. R2 deja pasar `DISPONIBLE`, o `RESERVADO` si la reserva activa es del mismo usuario; en cualquier otro caso `VEHICULO_NO_DISPONIBLE`.
- Todo en una transacción de better-sqlite3: leer, validar, insertar préstamo, pasar el vehículo a `EN_USO` y la reserva (si existe) a `CONSUMIDA`.
- Código de préstamo: `BC-` + 4 caracteres de `A-Z0-9` generados con `crypto.randomInt`, con reintento si choca con la restricción `UNIQUE` (máximo unos pocos intentos). Alternativa descartada: un contador, porque el formato exige alfanuméricos aleatorios.
- Fechas en ISO UTC con el reloj inyectable.
- Suposición: el vehículo conserva `estacion_id` al desbloquear, porque E1 R2 ya excluye los `EN_USO` por estado; la devolución lo actualizará. La estación de origen del préstamo se toma de ahí.
- Suposición: el id del préstamo lo genera el servidor y su formato no es contrato.

## Risks / Trade-offs

- [El cuerpo de respuesta `{ vehiculo, prestamo }` sale de PA-8, no literal de la épica] → Se fija en el contrato de la historia y se confirma en G2.
- [Reserva `ACTIVA` ya caducada (R6)] → Fuera de alcance: lo trata US-18; aquí una reserva propia `ACTIVA` se consume sin comprobar la hora.
- [Un vehículo `RESERVADO` sin reserva activa asociada] → Se rechaza con `VEHICULO_NO_DISPONIBLE`.
