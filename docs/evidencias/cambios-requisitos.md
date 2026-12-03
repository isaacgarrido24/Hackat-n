# Cambios de requisitos (CR1 y CR2)

Fecha: 2026-12-03, 16:40. Estado a la hora del corte: **CR1 analizado, no implementado. CR2 no está en el repo.**

## Resumen honesto

| CR | Entró en el repo | Change de OpenSpec | Tests | Código | Estado |
|---|---|---|---|---|---|
| CR1 · Zonas y devolución libre | `docs/epicas/CR1.md`, commit `9dced97` (día 2, 17:08, junto con E0–E5) | No creado | Sin cambios | Sin cambios | Análisis de impacto (abajo) |
| CR2 | No descargado | — | — | — | Sin empezar |

No llegamos a ejecutar `/cambio CR1`. Decidimos cerrar antes las historias de E1–E3 que el CR modifica (estados del vehículo, disponibilidad, devolución, tarifas), porque CR1 cambia reglas que todavía no estaban en `main`. En concreto, la devolución (E2 R7–R12, US-20 y US-21) sigue en los PR #79 y #83, y CR1 extiende justo ese endpoint.

## Cómo entra un CR en el sistema (diseñado y en el repo)

El comando `.claude/commands/cambio.md` reutiliza `/ciclo` sin rediseñar agentes:

1. Descarga el CR íntegro a `docs/epicas/<CR>.md`.
2. Lista las épicas, historias y specs afectadas.
3. `analista-requisitos` en modo CR: historias **nuevas / modificadas / sin cambios** en una sección `## Cambios`. Puerta G1.
4. Un change nuevo de OpenSpec (`openspec-propose`) que modifica las specs existentes: **primero la spec, después el código**. Puerta G2.
5. `probador` actualiza los tests que dejan de ser válidos y añade los nuevos antes de que el `implementador` toque código.
6. `revisor-independiente` (Opus) y puertas G3 y G4, como en cualquier historia.

La arquitectura ya contaba con CR1: `.claude/memory/decisiones.md` dice «estados del vehículo en un único módulo (lo amplía CR1)», y las reglas son una lista ordenada de validadores (`apps/api/src/domain/rules.ts`). Así, el nuevo orden de validación de CR1 se añade como validadores, sin tocar las rutas.

## Análisis de impacto de CR1 (paso 2 de `/cambio`)

### Specs de OpenSpec afectadas (`openspec/specs/`)

| Spec | Regla CR1 | Qué cambia |
|---|---|---|
| `esquema-datos`, `datos-semilla` | C1, C4 | Entidad `Zona`, estado `FUERA_DE_ESTACION`, `zonaId` en vehículo; semilla Z-01, Z-02, Z-03 |
| `catalogo-estaciones` | C4 | `FUERA_DE_ESTACION` no ocupa dock ni cuenta como disponible |
| `busqueda-vehiculos` | C8 | El catálogo muestra los vehículos fuera de estación con su zona y añade el filtro `estado` |
| `prestamos-reservas` | C2, C3, C4, C6, C7 | Devolución libre, `ZONA_PROHIBIDA`, límite de 3 en 7 días, `POST /vehiculos/:id/recoger`, nuevo orden de validación |
| `calculo-tarifas` | C5 | +100 céntimos de recargo que no descuenta el bono ni cuenta para el tope diario |

### Código afectado (`apps/api/src`)

- `domain/vehiculo-estados.ts`: añadir `FUERA_DE_ESTACION` a `ESTADOS_VEHICULO`, **no** a `ESTADOS_PRESENTES`. Con eso, `disponibilidad.ts`, `routes/estaciones.ts` y `routes/vehiculos.ts` heredan C4 sin más cambios.
- `domain/tarifas.ts`: recargo de devolución libre fuera de la base a la que se aplican el bono y el tope.
- `domain/prestamos.ts` y `domain/rules.ts`: validadores `DEVOLUCION_LIBRE_NO_PERMITIDA`, `ZONA_PROHIBIDA` y `DEVOLUCION_LIBRE_BLOQUEADA`, en el orden que fija CR1.
- `routes/`: `POST /zonas` (GESTOR) y `POST /vehiculos/:id/recoger` (OPERARIO).

### Tests que habría que revisar (los actualiza el `probador`, nunca el `implementador`)

- `routes/estaciones-disponibilidad.test.ts` y `routes/vehiculos.test.ts`: los recuentos de disponibles y de docks con un vehículo `FUERA_DE_ESTACION`, y el filtro `estado`.
- `domain/tarifas-tope.test.ts`: el recargo de 1,00 € queda fuera del tope diario.
- Los tests de devolución de US-20 y US-21 (PR #79 y #83): el nuevo orden de errores.

### Historias

- **Modificadas:** US-2, US-3 y US-5 (disponibilidad y filtros), US-20 y US-21 (devolución), US-34 y US-35 (tope y recargo).
- **Nuevas:** crear zona (C1), devolución libre en zona (C2, C3, C5), límite semanal (C6), recogida por operario (C7), catálogo con zona (C8).
- **Sin cambios:** US-1, US-11 a US-17, US-24, US-31 a US-33, US-37 y E4 (incidencias).

## Coste

Este análisis se hizo en una sola sesión de Claude Code (Opus) en la máquina de PC3, sin subagentes. El libro de `node .claude/hooks/budget.js report` no separa el coste por change, así que el de CR1 no tiene cifra propia (ver `coste.md`).

## Lección

Un CR que llega a mitad del hackathon modifica historias que aún no están en `main`. Habría que haber fusionado antes la devolución de E2 (US-20 y US-21) o lanzado `/cambio CR1` sobre esas ramas. El sistema estaba preparado (comando, modo CR del analista, estados en un único módulo), pero el cuello de botella fueron las puertas humanas del equipo, no los agentes.
