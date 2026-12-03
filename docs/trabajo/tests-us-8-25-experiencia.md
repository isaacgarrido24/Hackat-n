# Tests de la experiencia por pasos (change us-8-25-experiencia)

Fichero nuevo: `apps/web/test/Experiencia.test.tsx` (mismo fetch simulado que `Rediseno.test.tsx`; los existentes no se modifican).

| Escenario de la spec | Test |
|---|---|
| Resumen de la flota | `[US-8] Resumen de la flota` |
| Plegar y desplegar un paso | `[US-8] Plegar y desplegar un paso` |
| Pasos numerados en orden | `[US-8] Pasos numerados en orden` |
| De la estación a sus vehículos | `[US-8] De la estación a sus vehículos` |

## Convenciones (el implementador debe respetarlas)
- Titular: `heading` nivel 2 que case `/tres pasos/i`.
- Resumen: región con nombre accesible «Resumen de la flota» cuyo texto contiene «59 bicis», «20 patinetes», «8 estaciones» (suma de `/api/estaciones` simulado).
- Cada paso: `button` con `aria-expanded` cuyo nombre casa `/elige estación/i`, `/elige vehículo/i`, `/reserva o desbloquea/i`; el texto del botón incluye su número (1, 2, 3); orden en el DOM 1, 2, 3. Pasos 1 y 2 `aria-expanded="true"` al cargar.
- Plegado: el contenido deja de renderizarse (los `heading` de estación desaparecen); el botón sigue accesible.
- «Ver vehículos»: `button` dentro del `listitem` de cada estación; fija el select «Estación» y mantiene el paso 2 expandido; la lista muestra los vehículos devueltos por `estacionId=ST-07`.
- No se prueban CSS ni colores.

## Resultado
Ver salida de `npx vitest run` en el commit.
