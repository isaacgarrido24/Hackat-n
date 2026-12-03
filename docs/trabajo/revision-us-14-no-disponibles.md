VEREDICTO: APROBADO

CRITERIOS:
- CA1 Desbloquear B-060 AVERIADO por u2 → 409 VEHICULO_NO_DISPONIBLE → no-disponible.test.ts:28-36 (comprueba status, code, B-060 sigue AVERIADO y no se crea préstamo) → ok
- CA2 Reservar B-001 EN_USO por u1, siendo u2 quien reserva → 409 VEHICULO_NO_DISPONIBLE → no-disponible.test.ts:38-47 (comprueba status, code, estado EN_USO y que no se crea reserva) → ok
- CA3 Desbloquear P-002 RESERVADO por u1 con reserva ACTIVA → 201 → no-disponible.test.ts:49-55 (comprueba 201 y que el estado pasa a EN_USO) → ok
- CA4 Reservar P-002 ya reservado por u1 → 409 VEHICULO_NO_DISPONIBLE → no-disponible.test.ts:57-66 (comprueba status, code, estado RESERVADO y que no se crea reserva) → ok

HALLAZGOS:
1. Severidad baja. Los 4 tests de 0e4205d ("tests en rojo") ya pasan sin código nuevo, porque R2 existía. Esto no es un fallo, pero el commit no estuvo realmente en rojo. Lo declara el implementador y es coherente con el contrato.
2. Severidad baja. `apps/api/src/routes/no-disponible.test.ts:11-25` inserta datos con SQL directo. Los valores van parametrizados y solo existen en tests. Sin problema.
3. Código existente conforme con la spec y el contrato.
   - `domain/reservas.ts:15-18`: `vehiculoDisponible` solo admite DISPONIBLE. Por eso RESERVADO, incluso del mismo usuario (CA4), EN_USO y AVERIADO devuelven `VEHICULO_NO_DISPONIBLE`.
   - `domain/prestamos.ts:18-22`: `vehiculoDesbloqueable` admite DISPONIBLE, o RESERVADO con reserva activa del mismo usuario. Rechaza AVERIADO y EN_USO.
   - No encontré divergencia entre spec y código, así que no hay `SPEC-DESVIADA`.
4. Alcance y seguridad.
   - El diff contra main solo toca el test nuevo, docs de contrato e implementación, openspec y el marcador `g2-us-14-no-disponibles.ok`. No hay código de producción ni dependencias nuevas, y `package.json` no cambia.
   - No hay secretos ni llamadas a IA.
   - La revisión se limita al código R2 existente y al diff. No audité la validación de entradas del resto de la API.
5. Punto 8 (tests inmutables). `git diff --name-only 0e4205d..HEAD` solo lista `contrato-us-14-no-disponibles.md`, `impl-us-14-no-disponibles.md` y `openspec/.../tasks.md`. Los tests no cambiaron.
6. Importes, horas y orden de errores. Esta historia no toca importes en céntimos ni horas Europe/Madrid. Los tests usan la app de test con reloj inyectable (`makeTestApp`) y CA1 y CA2 pasan, es decir, el rechazo por R2 se alcanza con la regla de horario ya resuelta. No ejercita el orden entre varias reglas, que corresponde a US-19.

EVIDENCIA:
- `npm test` desde la raíz: API con 19 ficheros y 141 tests en verde, 0 fallos. Web sin ficheros de test, sale con código 0 por `--passWithNoTests`.
- `git diff main...HEAD --stat`: 9 ficheros, +194 líneas, todos tests, docs u openspec.
- `git diff --name-only 0e4205d..HEAD`: solo 3 ficheros de docs/openspec, ningún test.
- No ejecuté `npm run build`; me baso en el informe del implementador, que dice que pasa.
