VEREDICTO: APROBADO

CRITERIOS:
- Portada: titular y resumen 59 bicis / 20 patinetes / 8 estaciones → Experiencia.test.tsx (fixture corregido con la semilla) → ok. El resumen se calcula de `GET /api/estaciones` en App.tsx.
- Pasos plegables con aria-expanded → Experiencia.test.tsx → ok. Paso.tsx pone `aria-expanded` y `aria-controls` (useId) en un botón dentro de un h2; pasos 1 y 2 desplegados al cargar, el 3 plegado.
- Pasos numerados en orden (Elige estación, Elige vehículo, Reserva o desbloquea) → Experiencia.test.tsx → ok.
- «Ver vehículos» desde CPI fija el filtro y muestra B-051 a B-055 y P-018 → Experiencia.test.tsx → ok.
- Regiones y contenidos anteriores → App.test.tsx y Rediseno.test.tsx, sin cambios y en verde → ok.

HALLAZGOS:
1. Baja: App.tsx:57 llama a `scrollIntoView?.()` dentro de un `setTimeout`; seguro en jsdom, sin test.
2. Baja: el paso 3 se pliega al cerrar la ficha; la spec no lo dice ni lo contradice.
3. Seguridad: sin dependencias nuevas, secretos, SQL ni IA; todo como texto de React. Sin SPEC-DESVIADA.
4. Accesibilidad ok: región «Resumen de la flota», h2 de portada con `aria-labelledby`, h2 por paso con botón dentro, número visual `aria-hidden` con texto `sr-only`, flecha de «Ver vehículos» `aria-hidden`.
5. Alcance revisado con `112288c..HEAD`: App.tsx, Estaciones.tsx, Paso.tsx, Vehiculos.tsx, styles.css, el test (fixture), impl, tests y tasks.

EVIDENCIA:
- `git diff a3fe4b8..49a3eb3`: solo el fixture de Experiencia.test.tsx (7+/7-), sin cambiar aserciones; suma 59/20/8.
- `git diff c414135..a3fe4b8 -- apps/web/test`: vacío. App.test.tsx y Rediseno.test.tsx sin cambios desde c414135.
- `npm test`: 35 ficheros, 300 tests en verde.
- `npm run build`: vite build y `tsc --noEmit` de la API correctos.
