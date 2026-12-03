# US-8 y US-25: experiencia por pasos (change `us-8-25-experiencia`)

Referencias: issue #13 (US-8) y issue #30 (US-25), ambas ya cerradas. Este PR no lleva palabra de cierre automático; las issues se cierran a mano.

## Qué cambia

- **Portada de propósito**: titular «Coge una bici o un patinete del campus en tres pasos» y resumen de la flota (bicis, patinetes y estaciones).
- **Flujo en tres pasos plegables** (`apps/web/src/Paso.tsx`, nuevo): «1 · Elige estación», «2 · Elige vehículo» y «3 · Reserva o desbloquea» (la ficha). Cada paso tiene botón con `aria-expanded` y `aria-controls`. Los pasos 1 y 2 van abiertos al cargar; el 3 va plegado.
- **«Ver vehículos»** en cada tarjeta de estación: fija el filtro Estación y abre el paso 2.
- Solo capa web (`apps/web/src/`, `styles.css`). Sin cambios de API y sin dependencias nuevas.

## Verificación

- `npm test`: 35 ficheros y 300 tests en verde (según la revisión).
- `npm run build`: correcto (vite build y `tsc --noEmit` de la API).
- Los tests existentes de `App.test.tsx` y `Rediseno.test.tsx` no se modifican y siguen en verde.
- Historial del test: en rojo en `c414135`; implementación en `a3fe4b8`. El test falló porque el fixture sumaba 43 bicis y 16 patinetes, no 59 y 20. La corrección `49a3eb3` cambia solo el fixture; las aserciones no cambian. Una persona confirmó la corrección.

## Criterio -> test

Fichero de tests: `apps/web/test/Experiencia.test.tsx` (nuevo).

| Criterio | Test |
|---|---|
| Portada con titular y resumen de la flota (59 bicis, 20 patinetes, 8 estaciones) | `[US-8] Resumen de la flota` |
| Pasos plegables con `aria-expanded` (1 y 2 abiertos, 3 plegado) | `[US-8] Plegar y desplegar un paso` |
| Pasos numerados en orden: Elige estación, Elige vehículo, Reserva o desbloquea | `[US-8] Pasos numerados en orden` |
| «Ver vehículos» desde una estación fija el filtro y muestra sus vehículos (B-051 a B-055 y P-018) | `[US-8] De la estación a sus vehículos` |
| Regiones y contenidos anteriores sin cambios | `apps/web/test/App.test.tsx` y `apps/web/test/Rediseno.test.tsx` (sin cambios, en verde) |

## Hallazgos bajos (no bloquean)

1. `App.tsx` llama a `scrollIntoView?.()` dentro de un `setTimeout`. Es seguro en jsdom, pero no tiene test.
2. El paso 3 se pliega al cerrar la ficha. La spec no lo dice ni lo contradice.

## Referencias

- Revisión: `docs/trabajo/revision-us-8-25-experiencia.md` (APROBADO).
- Mapa de tests: `docs/trabajo/tests-us-8-25-experiencia.md`.
- Resumen de implementación: `docs/trabajo/impl-us-8-25-experiencia.md`.
- Change: `openspec/changes/us-8-25-experiencia/`.
- Registro y coste: `docs/evidencias/registro.md`, `docs/evidencias/coste.md`.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
