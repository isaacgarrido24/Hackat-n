# Proposal

## Why

Un usuario bloqueado por excesos de uso no puede coger vehículos (historia US-15, issue #20, regla R3 de E2). La regla real de bloqueo (2 préstamos excedidos en 30 días bloquean 7 días) pertenece a E3 R5; E2 solo debe aportar el punto de enganche para que E3 lo rellene sin tocar el motor de reglas.

## What Changes

- Nuevo puerto `BloqueoUsuarios` con `estaBloqueado(usuarioId, ahora)`, con una implementación por defecto que no bloquea a nadie.
- El puerto se inyecta de forma opcional y retrocompatible en `createApp` y en las dependencias de las rutas.
- Nuevo validador R3 compartido: reservar y desbloquear responden 409 con code `USUARIO_BLOQUEADO` si el puerto declara bloqueado al usuario.
- Orden final de validación: R1, R2, R3, R4, R5. R3 va después de R2 y antes de R4.

Fuera de alcance: la regla real de bloqueo de E3 R5, la fecha de fin del bloqueo en el mensaje y R6.

## Capabilities

### New Capabilities

### Modified Capabilities
- `prestamos-reservas`: se añade el requisito de usuario bloqueado; los requisitos existentes no cambian.

## Impact

- Código: un módulo de dominio nuevo con el puerto, el validador `usuarioNoBloqueado`, su inserción en las dos listas y un parámetro opcional en `reservarVehiculo` y `desbloquearVehiculo`.
- API: sin endpoints nuevos; reservar y desbloquear pueden responder el nuevo 409.
- Interfaz común: `createApp` y `Deps` ganan una dependencia opcional `bloqueos`. Es retrocompatible, pero toca la base común (PC1) y E3 (PC3) debe conectar su implementación.
