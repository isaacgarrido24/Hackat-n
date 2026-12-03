Closes #23

# [US-18] Caducar reservas y rechazar su desbloqueo

Historia US-18 (issue #23). Change `openspec/changes/us-18-caducar-reservas/`. Contrato en `docs/trabajo/contrato-us-18-caducar-reservas.md`. Implementación en `docs/trabajo/impl-us-18-caducar-reservas.md`. Revisión independiente en `docs/trabajo/revision-us-18-caducar-reservas.md`.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente: APROBADO, sin hallazgos altos ni medios; 1 hallazgo de baja gravedad y 1 informativo.

Base: `main`. Sin aviso de orden de fusión. La rama tiene `origin/main` integrado (merge `09a85f2`) sin conflictos.

Dependencia: US-19 (issue #24, Isaac) depende de esta historia.

Commits propios de US-18 (en este orden):
- `4f6343b` US-18: spec aprobada en G2 (change de OpenSpec)
- `6d83a96` US-18: tests en rojo. 19 fallos según el encargo; ningún fichero registra ese número (no existe `docs/trabajo/tests-us-18-caducar-reservas.md`).
- `6c60f4a` US-18: caducar reservas y rechazar su desbloqueo (implementación y contrato)

## Resumen
- `POST /api/mantenimiento/ejecutar` pasa a `CADUCADA` las reservas `ACTIVA` con `expira_en <= now`, comparando en milisegundos, y deja `DISPONIBLE` su vehículo solo si seguía `RESERVADO`. Va dentro de `db.transaction`. Una segunda ejecución devuelve `[]`.
- La respuesta del mantenimiento pasa a `{ marcados, caducadas }`. `marcados` no cambia respecto a US-24.
- Suposición de nombre: el campo `caducadas` es el nombre que ha supuesto el equipo y que recoge la spec. No hay confirmación de que sea el definitivo.
- `POST /api/vehiculos/:id/desbloquear`: nuevo error `RESERVA_CADUCADA` (409) con el validador R6 `reservaNoCaducada`, último de `validadoresDesbloquear` (tras la batería). Rechaza si la reserva más reciente del usuario sobre ese vehículo, por `creada_en`, está `CADUCADA` o es `ACTIVA` con `now >= expira_en`. Una `CONSUMIDA` o la ausencia de reserva no bloquean. Sin efectos secundarios al rechazar.
- Vigencia exacta: a las 09:19:59 la reserva sigue vigente (201); a las 09:20:00 exactas caduca (409).
- Límite conocido: R4 (US-16) sigue contando como activa una reserva vencida hasta que se ejecute el mantenimiento. Mientras tanto el vehículo sigue `RESERVADO` y `reservar` sobre él falla con `VEHICULO_NO_DISPONIBLE`, como antes de esta historia (revisión, hallazgo 2).
- Sin migraciones, sin dependencias nuevas, sin llamadas a IA. SQL parametrizado con `?`. `reservar` no se ha tocado.

## Hallazgos de la revisión
1. [baja, abierto] `apps/api/src/domain/prestamos.ts:57`: la «última reserva» se ordena por `creada_en DESC` sin desempate. Dos reservas del mismo usuario y vehículo con el mismo `creada_en` (mismo milisegundo, por ejemplo con reloj fijo en tests) darían un resultado indeterminado. Con reloj real no ocurre. No bloquea.
2. [informativo] El usuario no queda bloqueado de forma permanente. Una reserva caducada solo afecta al desbloqueo directo sobre ese vehículo. Una nueva reserva crea una fila `ACTIVA` con `creada_en` posterior, que pasa a ser la última. `reservar` no consulta la reserva caducada. Es el comportamiento previo, no una regresión.

## Criterio -> test

Los tests de aceptación son `apps/api/src/domain/caducar-reservas.test.ts` (dominio) y `apps/api/src/routes/caducar-reservas.test.ts` (rutas). El script de trazabilidad registra CA1 a CA6 contra ambos ficheros.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 | 09:21 caduca la reserva de P-002 y P-002 vuelve a `DISPONIBLE`; devuelve `{id, vehiculoId, expiraEn}` | `domain/caducar-reservas.test.ts` CA1 y `routes/caducar-reservas.test.ts` CA1 | ok según la revisión |
| CA2 | 09:15 la reserva sigue `ACTIVA` y P-002 sigue `RESERVADO` | `domain/caducar-reservas.test.ts` CA2 y `routes/caducar-reservas.test.ts` CA2 | ok según la revisión |
| CA3 | Reserva `CADUCADA` con vehículo `DISPONIBLE`: 409 `RESERVA_CADUCADA`, sin cambios | `domain/caducar-reservas.test.ts` CA3 y `routes/caducar-reservas.test.ts` CA3 | ok según la revisión |
| CA4 | 09:21 sin mantenimiento previo: 409 `RESERVA_CADUCADA` | `domain/caducar-reservas.test.ts` CA4 y `routes/caducar-reservas.test.ts` CA4 | ok según la revisión |
| CA5 | 09:19:59 vigente: 201 y reserva `CONSUMIDA` | `domain/caducar-reservas.test.ts` CA5 («09:19:59 no caduca») y `routes/caducar-reservas.test.ts` CA5 | ok según la revisión |
| CA6 | 09:20:00 exactas: caducada, 409 | `domain/caducar-reservas.test.ts` CA6 («09:20:00 sí caduca») y `routes/caducar-reservas.test.ts` CA6 | ok según la revisión |
| Extra | Sin reserva previa no bloquea; `CONSUMIDA` no bloquea; R6 es el último validador; segunda ejecución devuelve `[]`; vehículo que ya no está `RESERVADO` no vuelve a `DISPONIBLE`; `CONSUMIDA` no se toca | Tests de dominio y de rutas | ok según la revisión |

## Pruebas
- `npm run build`: OK según la revisión.
- `npm test`: API con 37 ficheros y 322 tests en verde según la revisión; 13 de ellos son de dominio en `caducar-reservas.test.ts`. El paquete web no tiene tests y sale con código 0 (`--passWithNoTests`).
- En rojo en `6d83a96`: 19 fallos según el encargo (dato no registrado en ficheros).
- Tests intactos desde `6d83a96`: según la revisión, `git diff --name-only 6d83a96..HEAD` no lista ningún `*.test.ts`.
- Trazabilidad: `docs/evidencias/trazabilidad-auto.md` regenerado con `node packages/tools/trazabilidad.mjs` (143/256 criterios con test; US-18 CA1 a CA6 con test).
- `Inicio.html` aparece sin seguimiento en el árbol de trabajo. No forma parte de este PR.

## Pendientes y datos sin medir
- Persona responsable y número de vueltas: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación.
- Modelo del escribano y del revisor: sin medir. El informe de revisión no declara el modelo.
- Coste de US-18 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Hallazgo 1 (desempate de `creada_en`): abierto, baja gravedad.
- Nombre del campo `caducadas`: suposición pendiente de confirmar.
- Límite de R4 con reservas vencidas sin mantenimiento: conocido, no se corrige en esta historia.
- Orden completo R1..R6: fuera de alcance, lo cubre US-19 (issue #24).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
