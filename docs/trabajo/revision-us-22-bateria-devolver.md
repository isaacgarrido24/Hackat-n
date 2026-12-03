VEREDICTO: APROBADO

CRITERIOS:
- CA1 (P-017 20 %, 10 min → 17 %) → bateria-devolver.test.ts "CA1" (API, respuesta y BD) y bateria-viaje.test.ts "CA1" (unitario) → ok
- CA2 (60 min → 0 %) → bateria-devolver.test.ts "CA2" y bateria-viaje.test.ts "CA2" → ok
- CA3 (120 min → 0 %, no negativa) → bateria-devolver.test.ts "CA3" y bateria-viaje.test.ts "CA3" → ok
- CA4 (P-002 96 %, 2 min → 96 %) → bateria-devolver.test.ts "CA4" y bateria-viaje.test.ts "CA4" → ok. Hay además un test de 09:10:00 a 09:12:30, que da minutos=3 y batería 95, y confirma que se usan los minutos ya redondeados.
- CA5 (B-001, batería nula sin cambios) → bateria-devolver.test.ts "CA5" (respuesta y BD nulas) y bateria-viaje.test.ts "CA5" → ok

HALLAZGOS:
1. Severidad baja, apps/api/src/routes/bateria-devolver.test.ts. Ningún test comprueba de forma explícita que un rechazo por R7, R8 o R9 deje la batería intacta. Por el código es correcto: `runRules` lanza antes de cualquier escritura y todo va dentro de `db.transaction`. Tampoco es un criterio de US-22. Es solo una cobertura que no está.
2. Severidad baja. Los tests no cambiaron tras c6794d0. `git diff --name-only c6794d0..HEAD` solo lista bateria.ts, prestamos.ts, el contrato, impl y tasks.md. Ningún `*.test.ts` aparece, y tasks.md solo cambia las casillas.
3. Sin hallazgos de severidad alta ni media. No hay SPEC-DESVIADA.

Comprobaciones pedidas:
- Fórmula: `bateriaTrasViaje` en apps/api/src/domain/bateria.ts:15-19 es `max(0, bateria - floor(minutos/3))`. Solo aplica si el tipo es PATINETE y la batería no es null. Recibe `minutos`, que es el `Math.ceil` ya calculado en prestamos.ts, así que 09:10:00 a 09:12:30 son 3 min y gastan 1 punto.
- Bici y batería nula: se devuelve el valor sin cambios.
- Escritura: prestamos.ts:108-109. Está en la misma transacción que el UPDATE de prestamos y en el mismo UPDATE de vehiculos (`estado, estacion_id, bateria`).
- La respuesta devuelve la variable `bateria` que se escribió en la BD. Los tests comparan respuesta y BD.
- SQL: parametrizado con `?`, sin concatenación.
- Seguridad: sin secretos en el diff, sin dependencias nuevas y sin llamadas a IA. La batería es un entero derivado de datos del servidor, no de la entrada del usuario.
- Alcance: el diff de código son 2 ficheros de dominio. No se tocó nada de US-23 (`excedido` sigue en false) ni importes. Las menciones a US-23 y al importe en los docs son solo "fuera de alcance".
- Reloj inyectado: los tests usan `makeTestApp({now})`, sin esperas reales.

EVIDENCIA:
- `git diff us-21-validar-devolucion...HEAD --stat`: 12 ficheros, 241 inserciones y 3 borrados. Solo cambian bateria.ts y prestamos.ts en código de producción.
- `git diff --name-only c6794d0..HEAD`: bateria.ts, prestamos.ts, contrato, impl y tasks.md. No hay tests.
- `npm run build`: termina bien (vite, 26 módulos).
- `npm test`: la API pasa 33 ficheros y 265 tests. El paquete web no tiene tests y sale con código 0 por `--passWithNoTests`.
