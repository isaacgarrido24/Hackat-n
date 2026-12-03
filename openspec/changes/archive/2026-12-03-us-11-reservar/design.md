# Design

## Context

Existe la base común: `createApp({ db, now })`, las tablas `vehiculos` y `reservas`, el reloj inyectable, `DomainError` con `statusFor` (409 por defecto, 404 para `NO_ENCONTRADO`), `runRules` (lista ordenada de validadores) y `routes/index.ts` como punto de montaje. Ver proposal.md. Los estados del vehículo están en `domain/vehiculo-estados.ts`.

## Goals / Non-Goals

**Goals:**
- Endpoint de reserva atómico y con la validación como lista ordenada de validadores ampliable.

**Non-Goals:**
- Desbloqueo, caducidad por mantenimiento y las reglas R1, R3, R4, R5 (US-12 a US-18).

## Decisions

- Router propio `routes/prestamos.ts` montado con una línea en `routes/index.ts`; US-12 y US-20 añadirán sus rutas al mismo router.
- Un módulo de dominio con la lista de validadores de reservar: por ahora solo R2 (vehículo `DISPONIBLE`). Las historias siguientes insertan sus validadores en el orden de la épica (R1, R2, R3, R4, R5, R6).
- Comprobar el estado y escribir (insertar reserva + pasar el vehículo a `RESERVADO`) dentro de una transacción de better-sqlite3, para que dos reservas simultáneas no se pisen. Alternativa descartada: comprobar y escribir por separado, porque deja una ventana de carrera.
- Reloj: `creadaEn` = `now()` y `expiraEn` = `creadaEn` + 10 min; fechas guardadas en ISO UTC, como la semilla.
- Vehículo inexistente: `DomainError('NO_ENCONTRADO')`, ya mapeado a 404.

## Risks / Trade-offs

- [El cuerpo de respuesta no está fijado de forma literal en la épica] → Se devuelve `{ vehiculo, reserva }`; la PA-8 solo dice «el vehículo con su nuevo estado», y esto es una suposición a confirmar en G2.
- [Sin cabecera `X-Usuario-Id` el middleware no fija usuario] → Se responde 422 `VALIDACION`; suposición que no está en la épica, a confirmar en G2.
- [Id de reserva] → Se genera en el servidor (`R-` + contador); el formato no es contrato.
