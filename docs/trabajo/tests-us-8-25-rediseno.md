# Tests del rediseño (change us-8-25-rediseno)

Fichero nuevo: `apps/web/test/Rediseno.test.tsx` (mismo patrón de fetch simulado que `App.test.tsx`, que no se modifica).

| Escenario de la spec | Test |
|---|---|
| Saludo de la sesión | `[US-8] Saludo de la sesión` |
| Tarjeta de estación | `[US-8] Tarjeta de estación` |
| Batería baja | `[US-8] Batería baja con barra` |
| Abrir y cerrar la ficha | `[US-25] Abrir y cerrar la ficha` |
| Lista vacía | `[US-8] Lista vacía` |

## Convenciones nuevas (el implementador debe respetarlas)
- Saludo: texto «Hola, Laia» (el nombre de pila basta) fuera del `<select>` «Usuario»; «Marc Soler» solo aparece dentro del select (como `option`).
- Barras: elemento con `role="progressbar"` con `aria-valuenow` (y opcionalmente `aria-valuemin`/`aria-valuemax`, por defecto 0 y 100).
  - Tarjeta de estación: una sola barra de ocupación; proporción (now-min)/(max-min) = (capacidad - docksLibres)/capacidad (Ágora: 14/16). Vale now=14,max=16 o now=87.5,max=100.
  - Tarjeta de vehículo con batería (P-018): una barra con `aria-valuenow="19"` (porcentaje de batería).
- Ficha: botón con nombre «Cerrar» (`/cerrar/i`) dentro de la región «Ficha del vehículo»; al pulsarlo la región desaparece.
- Lista vacía: la región «Vehículos» sin `<li>` y con texto en castellano que case `/no hay|ningún|sin veh/i`.
- No se prueban clases CSS ni colores.

## Resultado
`npx vitest run` en apps/web: 4 en rojo por aserción (saludo, barra de estación, barra de batería, botón Cerrar); «Lista vacía» ya pasa con la implementación actual (el mensaje de vacío ya existe); los 9 previos en verde.
