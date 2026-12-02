VEREDICTO: APROBADO

CRITERIOS (change base-comun; no aplican los puntos 1 y 8 del checklist):
- Instalación y build (npm install, npm run build, código 0) → comprobado por mí → ok.
- Puertos de desarrollo (API 3001, web 5173, proxy /api) → arranqué `npm run dev`. La API en 3001 responde. La web en 5173 reenvía /api/x y devuelve el 404 de la API. → ok.
- Factoría createApp({db, now}) → http.test.ts y helpers.ts → ok.
- Reloj por defecto en tests (2026-12-01 09:10 Europe/Madrid) → DEFAULT_TEST_NOW = 08:10Z (CET); lo ejercita dominio.test.ts → ok.
- Reloj controlable → testClock(iso) con test → ok.
- Usuario válido (u1) → http.test.ts → ok.
- Usuario inexistente (u99) → 422 VALIDACION. Lo confirmé a mano con curl y está en http.test.ts → ok.
- Ruta inexistente → 404 `{code:"NO_ENCONTRADO", message}`. Lo confirmé a mano y está en http.test.ts → ok.
- Error de dominio ROL_NO_AUTORIZADO → 409 → http.test.ts y dominio.test.ts (statusFor) → ok.
- Primer error según el orden (runRules) → dominio.test.ts → ok.
- Tablas de E0 a E4 (7 tablas, FKs, céntimos enteros, `importe_cent`, `recargo_cent`, `bono_aplicado`) → db.test.ts → ok.
- Base en memoria con `:memory:` → db.test.ts y helpers.ts → ok.
- Estados del vehículo en un único módulo (vehiculo-estados.ts) → ok.
- Usuarios y bonos semilla (u1 a u5; BN-001 u2 BONO_PLUS 15-nov a 14-dic; BN-002 u3 BONO_BASICO 1 a 30-nov; u1 sin bono) → db.test.ts; seed.ts coincide con E0 y E3 → ok.
- Estaciones y flota (9 estaciones, ST-09 inactiva de capacidad 8 y sin vehículos, 60 bicis, 20 patinetes, 80 vehículos, 112 docks activos) → db.test.ts. Comparé el reparto de seed.ts con la tabla de E1 y coincide línea a línea → ok.
- B-060 AVERIADO, el resto DISPONIBLE, bicis con batería nula → seed.ts; recuentos en db.test.ts → ok.
- Baterías (P-001=100, P-016=40, P-017=20, P-018=19, P-019=10, P-020=5) → db.test.ts; fórmula `100-4(n-1)` verificada en seed.ts → ok.
- Préstamos excedidos de u3 (exactamente 2, el 2 y el 20 de noviembre, FINALIZADO, excedido=1, 300 min, bonoAplicado BASICO) → db.test.ts → ok.
- Incidencia de B-060 (FRENOS, GRAVE, ABIERTA, u2, 29-nov, "Freno trasero sin respuesta") → db.test.ts → ok.
- Seed repetible (dos ejecuciones con recuentos idénticos) → test de idempotencia, y lo ejecuté dos veces con la misma salida → ok.

HALLAZGOS:
1. Severidad baja, apps/api/src/clock.ts:5 y :8. Aquí está el único `new Date` fuera de server.ts, para el reloj de tests. Es el punto donde se construye el reloj de test y no afecta a producción; el único `new Date()` de producción está en server.ts:11. No hace falta corregir.
2. Severidad baja, .claude/memory/decisiones.md. El diff marca "Base común" como "CONFIRMADA 2026-12-02 por PC1". No es código, pero es un cambio de proceso que no estaba en tasks. Que la puerta humana confirme que esa confirmación es real.
3. Severidad baja, apps/web. `npm test` en la web dice "No test files found" y sale con código 0. Es esperable en un andamiaje.
4. Severidad baja, supuestos de u3 (seed.ts). Horas 09:00 a 14:00 Madrid (08:00Z a 13:00Z), B-001, ST-01, `importe_cent` 600 y `recargo_cent` 500. No los fijan las épicas. Están declarados en design.md y son coherentes con E3: 300 min con bono básico da 800 cent, limitado por el tope de 600, más 500 de recargo. El 20-nov más 7 días da el 27-nov a la misma hora, como pide E3. Que G2/G3 los confirme.

Valoración de las desviaciones declaradas:
- `scripts/dev.mjs` para el script dev de raíz: aceptable. Arranca API y web en paralelo y funcionó al probarlo; `npm run dev --workspaces` los lanzaría en serie. Cumple "npm install && npm run dev" sin servicios externos.
- server.ts ejecuta el seed si la BD está vacía: aceptable. Solo ocurre en producción y con la tabla de usuarios vacía, así que no pisa datos. Facilita el arranque de la demo.
- Sin cabecera X-Usuario-Id la petición pasa sin usuario: aceptable para el andamiaje. La spec solo define comportamiento para u1 y u99. Las rutas de negocio tendrán que exigir usuario cuando haga falta; conviene recordarlo en las épicas siguientes.
- Código NO_ENCONTRADO para 404: aceptable. La spec pide 404 con `{code, message}` sin fijar el código.

Seguridad: todo el SQL usa `prepare` con parámetros. La única interpolación es la de nombres de tabla constantes en seed.ts y run.ts, que no vienen de entradas externas. No hay secretos en el diff; `.env`, `*.db` y `data/` están en `.gitignore`. No hay llamadas a IA. Las dependencias son las esperables: express, zod, better-sqlite3, supertest, vitest, vite, react y tsx. Los errores 500 no filtran la traza al cliente. `npm install` avisa de vulnerabilidades en `npm audit`, algo habitual en dependencias de desarrollo y sin gravedad para el andamiaje. Los importes del esquema son enteros en céntimos.

EVIDENCIA:
- `npm install` terminó sin errores (solo el aviso de `npm audit`).
- `npm run build`: la API pasó `tsc --noEmit` y la web compiló con Vite ("built in 630ms"), con código 0.
- `npm test`: 3 ficheros y 27 tests pasados en la API (dominio.test.ts 14, db.test.ts 7, http.test.ts 6). La web no tiene ficheros de test y sale con 0.
- `npm run seed` ejecutado dos veces, misma salida: `usuarios=5 estaciones=9 vehiculos=80 reservas=0 prestamos=2 bonos=2 incidencias=1`.
- `npm run dev`: curl a la API con `X-Usuario-Id: u99` devolvió 422; con u1 y ruta inexistente devolvió `{"code":"NO_ENCONTRADO",...}` con 404; el proxy de la web en 5173 devolvió 404 de la API.
- `git status` quedó limpio tras ejecutar todo (el fichero de BD está ignorado).
- `grep "new Date|Date.now"` en apps/: solo aparece en clock.ts y server.ts.
