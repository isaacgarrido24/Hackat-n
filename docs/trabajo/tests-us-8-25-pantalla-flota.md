# Tests US-8 y US-25 (pantalla de flota)

Fichero: `apps/web/test/App.test.tsx` (Vitest + Testing Library, jsdom, `fetch` simulado con datos de los contratos). Config: `apps/web/vite.config.ts` (bloque `test`) y `apps/web/test/setup.ts`.
Dependencias de desarrollo añadidas en apps/web: @testing-library/react, user-event, jest-dom, jsdom y @testing-library/dom (peer de react).

| Criterio | Test |
|---|---|
| US-8 CA1 | `[US-8] CA1 Listado con cifras y semáforo` |
| US-8 CA2 | `[US-8] CA2 Filtros Tipo y Batería ≥` |
| US-8 CA3 | `[US-8] CA3 Batería baja visible y no reservable` |
| US-8 CA4 | `[US-8] CA4 Selector de usuario de demo` |
| US-8 CA5 | `[US-8] CA5 Accesibilidad mínima de los filtros` |
| US-25 CA1 | `[US-25] CA1 Botones sobre vehículo disponible` |
| US-25 CA2 | `[US-25] CA2 Mensaje de error de batería` |
| US-25 CA3 | `[US-25] CA3 Mensaje de error de horario` |
| US-25 CA4 | `[US-25] CA4 Mensaje de reserva caducada` |

## Convenciones de interfaz que fijan los tests (el implementador debe respetarlas)
- `export default App` en `src/App.tsx`.
- Secciones `<section aria-label>`/región con nombre: «Estaciones», «Vehículos» y «Ficha del vehículo» (`getByRole('region', {name})`).
- Estaciones: un `<li>` por estación con un heading (`h3`) con el nombre, texto «N bicis», «N patinetes», «Docks libres N» y el semáforo (NORMAL/LLENA/VACIA).
- Labels exactos: «Usuario» (select, values u1–u5, opción «Marc Soler» = u2), «Tipo» (values BICI/PATINETE), «Estación» (value = id de estación), «Batería ≥» (input), «Solo disponibles».
- Query: `tipo`, `estacionId`, `bateriaMin`, `soloDisponibles`; `X-Usuario-Id` en todas las peticiones.
- Vehículos: un `<li>` por vehículo con un `<button>` cuyo nombre contiene el id (abre la ficha); la lista no tiene botones «reservar».
- Ficha: botones «Reservar 10 min» y «Desbloquear»; errores en `role="alert"` en castellano (sin el code crudo): BATERIA_INSUFICIENTE menciona «batería», FUERA_DE_SERVICIO «servicio» u «horario», RESERVA_CADUCADA «caduc…».

## Resultado
`npx vitest run` en apps/web: en rojo, falla la importación porque `src/App` no existe. `npm test` de la api: en verde.
