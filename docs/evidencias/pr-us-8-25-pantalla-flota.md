# [US-8] [US-25] Pantalla de flota y ficha del vehículo (change `us-8-25-pantalla-flota`)

Closes #13
Closes #30

Historias: US-8 (issue #13), listado de flota con filtros, y US-25 (issue #30), ficha del vehículo con reservar y desbloquear. Change `openspec/changes/us-8-25-pantalla-flota/`. Cambios solo en la capa web (`apps/web/src`); tests en `apps/web/test/App.test.tsx`.

Estado: APROBADO en revisión 2 (`docs/trabajo/revision-us-8-25-pantalla-flota.md`, 42f5619) tras 1 vuelta. G2 aprobado (`docs/trabajo/g2-us-8-25-pantalla-flota.ok`); G3 aceptado por una persona.

Commits (en este orden):
- `23c35ac` US-8 y US-25: tests en rojo
- `691c332` US-8 y US-25: pantalla de flota (implementación) y vitest ^5.1.2 en la web
- `a56e691` US-8 y US-25: revisión 1 (hallazgo medio: mensaje de éxito)
- `a4682cd` US-8 y US-25: vuelta 1, mensaje de éxito con hora de la reserva y código del préstamo
- `42f5619` US-8 y US-25: revisión 2 (APROBADO)
- `42e4d45` US-8 y US-25: change archivado

## Cambios
- Estaciones: cifras (bicis, patinetes, docks libres) y semáforo NORMAL, LLENA o VACIA.
- Vehículos: filtros Tipo, Estación, Batería ≥ y Solo disponibles. La lista no tiene botones de reservar; cada vehículo abre su ficha. Batería baja visible y no reservable.
- Ficha: botones «Reservar 10 min» y «Desbloquear». Errores en `role="alert"` en castellano. Éxito en `role="status"`: hora de la reserva o código `BC-XXXX` del préstamo.
- Selector de usuario de demo (u1 a u5) que envía `X-Usuario-Id` en todas las peticiones.
- Dependencias de desarrollo de test en `apps/web` (Testing Library, user-event, jest-dom, jsdom).
- `apps/web/package.json`: `vitest` a `^5.1.2`, aprobado por una persona. El diff de `package-lock.json` (−100 líneas) es compatible con una deduplicación; no se ha auditado línea a línea.

## Criterio -> test

| Criterio | Test |
|---|---|
| US-8 CA1 Listado con cifras y semáforo | `[US-8] CA1 Listado con cifras y semáforo` |
| US-8 CA2 Filtros Tipo y Batería ≥ | `[US-8] CA2 Filtros Tipo y Batería ≥` |
| US-8 CA3 Batería baja visible y no reservable | `[US-8] CA3 Batería baja visible y no reservable` |
| US-8 CA4 Selector de usuario de demo (X-Usuario-Id = u2) | `[US-8] CA4 Selector de usuario de demo` |
| US-8 CA5 Accesibilidad mínima de los filtros | `[US-8] CA5 Accesibilidad mínima de los filtros` |
| US-25 CA1 Botones sobre vehículo disponible | `[US-25] CA1 Botones sobre vehículo disponible` |
| US-25 CA2 Mensaje BATERIA_INSUFICIENTE | `[US-25] CA2 Mensaje de error de batería` |
| US-25 CA3 Mensaje FUERA_DE_SERVICIO | `[US-25] CA3 Mensaje de error de horario` |
| US-25 CA4 Mensaje RESERVA_CADUCADA | `[US-25] CA4 Mensaje de reserva caducada` |

Todos en `apps/web/test/App.test.tsx`. El mensaje de éxito de la ficha no tiene test: la spec no tiene escenario de éxito.

## Verificación
- `cd apps/web && npx vitest run` (vitest 5.1.2): 9 de 9 en verde. En `23c35ac` fallan por importación de `src/App`, que no existe.
- `npm test` en la raíz (revisión 1 sobre 691c332): 28 ficheros y 253 tests en verde.
- `npm run build`: `tsc --noEmit` y `vite build` correctos (34 módulos). Revisión 2 repite el build de la web.
- `apps/web/src` sin `dangerouslySetInnerHTML`, `innerHTML` ni `eval`.

## Hallazgos abiertos (bajos)
- Revisión 2, hallazgo 2: ningún test ejercita el mensaje de éxito. Verificado por lectura y tsc. No bloquea.
- Revisión 1, hallazgo 3: el diff de `package-lock.json` no está auditado línea a línea. Informativo.
- `docs/trabajo/revision-us-8-25-pantalla-flota.md` cita `e635521` como vuelta 1. En la línea de entrega la vuelta 1 es `a4682cd`, que es el hash usado aquí.

Sin commit ni push en esta fase.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
