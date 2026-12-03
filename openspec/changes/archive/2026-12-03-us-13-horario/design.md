# Design

## Context

Existen `validadoresReservar` en `domain/reservas.ts` y `validadoresDesbloquear` en `domain/prestamos.ts`, ambos listas ordenadas ejecutadas con `runRules`, que ya recibe el instante `now` como `Date` del reloj inyectable. Ver proposal.md. Los tests existentes usan el reloj por defecto 09:10 Europe/Madrid.

## Goals / Non-Goals

**Goals:**
- Un único validador R1 reutilizado por reservar y desbloquear, el primero de cada lista.

**Non-Goals:**
- R3 a R6 y cualquier cambio de contrato de respuesta.

## Decisions

- Nuevo módulo `domain/horario.ts` con el validador `dentroDeServicio` y una función que devuelve hora y minuto locales de un `Date`. Es genérico en el contexto (solo necesita `now`), por lo que sirve a las dos listas sin importar el tipo de contexto.
- Hora local con `Intl.DateTimeFormat('es-ES', { timeZone: 'Europe/Madrid', hour: '2-digit', minute: '2-digit', second: '2-digit', hourCycle: 'h23' })` y `formatToParts`. No depende de la zona del servidor y respeta el cambio horario. Alternativa descartada: sumar un desfase fijo de 1 hora, que fallaría en verano.
- Comparación con los segundos totales del día: dentro si `07:00:00 <= hora < 22:00:00`.
- Insertar el validador al principio de las dos listas (R1 antes que R2).
- Suposición: el `message` del error indica el horario de servicio («El servicio funciona de 07:00 a 22:00»); el texto no es contrato.

## Risks / Trade-offs

- [Datos ICU incompletos en la build de Node] → Los tests de invierno y verano lo detectarían.
- [Los tests existentes dependen del reloj por defecto] → 09:10 está dentro del servicio; se comprueba ejecutando la suite completa.
