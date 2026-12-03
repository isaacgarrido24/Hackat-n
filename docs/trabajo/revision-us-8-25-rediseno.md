VEREDICTO: APROBADO

CRITERIOS:
- Saludo de la sesión («Hola, Laia» fuera del select) → Rediseno.test.tsx `[US-8] Saludo de la sesión` → ok. El saludo sale de `actual.nombre.split(' ')[0]` en App.tsx; la lista de usuarios solo está en el `<select>` «Usuario», con la marca «demo».
- Tarjeta de estación (barra de ocupación 14/16) → `[US-8] Tarjeta de estación` → ok
- Batería baja con barra (`aria-valuenow=19`) → `[US-8] Batería baja con barra` → ok
- Abrir y cerrar la ficha (botón «Cerrar») → `[US-25] Abrir y cerrar la ficha` → ok
- Lista vacía (texto en castellano, sin `<li>`) → `[US-8] Lista vacía` → ok
- Los 9 tests previos de `App.test.tsx` → ok. En `apps/web`, `npx vitest run` da 14/14 en 2 ficheros.

HALLAZGOS:
1. Baja, `apps/web/src/App.tsx` (div `.superposicion`) y `FichaVehiculo.tsx`: la ficha es una superposición sin `role="dialog"`, sin gestión de foco ni cierre con Escape. Mejora de accesibilidad, no incumplimiento de la spec.
2. Baja, `Estaciones.tsx`: el chip muestra el nombre del estado como texto («NORMAL», «LLENA», «VACIA») además del icono.
3. Sin más incidencias: ningún estado solo con color; barras con `role="progressbar"`, `aria-label`, `aria-valuemin/max/now`; «Cerrar» accesible; labels mantenidos; sin `dangerouslySetInnerHTML`; sin dependencias nuevas; sin IA; alcance solo de presentación; el `setTimeout` del resaltado se limpia al desmontar.

EVIDENCIA:
- `git diff --name-only 59ead3e..HEAD | grep -Ei 'test|vite|vitest|config|package'` → vacío.
- `npm test`: 28 ficheros, 253 tests en verde.
- `npm run build`: web (vite, 231 kB JS) y `tsc --noEmit` de la API correctos.
