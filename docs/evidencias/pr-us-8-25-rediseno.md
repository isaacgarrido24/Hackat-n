# Rediseño Gestalt de la pantalla de flota (change `us-8-25-rediseno`)

Referencia: #13 (US-8) y #30 (US-25). Ambas issues ya están cerradas: este PR no lleva `Closes`.

## Resumen

- Rediseño visual de la pantalla de flota de `apps/web`, justificado con las leyes de la Gestalt (tabla en `openspec/changes/archive/2026-12-03-us-8-25-rediseno/design.md`).
- Motivo: en G3 de la versión funcional una persona no aceptó la interfaz y se volvió a la spec. En esta versión, una persona la aceptó («ha mejorado bastante»).
- Solo presentación: `apps/web/src/{App,Estaciones,Vehiculos,FichaVehiculo}.tsx` y `styles.css`. `api.ts` y `mensajes.ts` sin cambios. Sin dependencias nuevas.
- Los 9 tests previos de `apps/web/test/App.test.tsx` no se editan y siguen en verde.

## Criterios -> tests

Fichero de tests: `apps/web/test/Rediseno.test.tsx`.

| Criterio (escenario de la spec) | Test | Fase roja (`59ead3e`) |
|---|---|---|
| Saludo de la sesión («Hola, Laia» fuera del select) | `[US-8] Saludo de la sesión` | falla por aserción |
| Tarjeta de estación (barra de ocupación 14/16) | `[US-8] Tarjeta de estación` | falla por aserción |
| Batería baja con barra (`aria-valuenow=19`) | `[US-8] Batería baja con barra` | falla por aserción |
| Abrir y cerrar la ficha (botón «Cerrar») | `[US-25] Abrir y cerrar la ficha` | falla por aserción |
| Lista vacía (texto en castellano, sin `<li>`) | `[US-8] Lista vacía` | ya pasaba (el mensaje existía); sin fase roja |

## Verificación

- `npx vitest run` en `apps/web`: 14/14 en 2 ficheros (9 previos + 5 nuevos).
- `npm test` (raíz): 28 ficheros y 253 tests en verde.
- `npm run build`: web (tsc + vite) y API correctos.
- `git diff --name-only 59ead3e..HEAD` filtrado por test, vite, config o package: vacío (los tests no se tocaron tras el commit en rojo).
- Commits: tests en rojo `59ead3e`, implementación `659c985`, archivo del change `1375398`.

## Revisión independiente

APROBADO, sin hallazgos altos ni medios (`docs/trabajo/revision-us-8-25-rediseno.md`). Dos hallazgos bajos, no bloqueantes:

1. La ficha es una superposición sin `role="dialog"`, sin gestión de foco y sin cierre con Escape (mejora de accesibilidad; no incumple la spec).
2. El chip de estación muestra el nombre del estado («NORMAL», «LLENA», «VACIA») además del icono.

## Pendiente y sin medir

- Comprobación visual manual en `npm run dev`: no realizada por el implementador (`docs/trabajo/impl-us-8-25-rediseno.md`).
- Contraste AA: elegido por diseño, no medido con herramienta.
- Coste y número de vueltas por historia: sin medir (ver `docs/evidencias/coste.md` y `docs/evidencias/registro.md`).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
