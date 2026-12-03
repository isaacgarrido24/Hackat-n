# [US-13] Restringir reserva y desbloqueo al horario de servicio

Closes #18

Historia de la épica E2 (`docs/trabajo/historias-E2.md`, sección US-13). Change `openspec/changes/us-13-horario/`. Contrato en `docs/trabajo/contrato-us-13-horario.md`. Regla de E2 cubierta: R1 (horario 07:00-22:00 en Europe/Madrid), aplicada a reservar y a desbloquear. R3, R4, R5 y R6 quedan fuera (US-15 a US-18). La regla de orden de validación completa es US-19.

Estado: APROBADO en G3 (aceptado por una persona, según el encargo). **Hallazgo 1 (media) PENDIENTE** y **hallazgo 2 (baja) abierto**; ver sección de hallazgos.

Commits: tests en rojo `cdb45cf` ("US-13: tests en rojo"); implementación `765a8af` (spec, implementación y contrato).

## Resumen
- Nuevo validador R1 `dentroDeServicio` en `apps/api/src/domain/horario.ts`. Hora local con `Intl.DateTimeFormat` (zona `Europe/Madrid`, `hourCycle` h23) a partir del reloj inyectado. Intervalo semiabierto [07:00:00, 22:00:00): fuera de él responde 409 `FUERA_DE_SERVICIO`.
- Es el primer validador de `validadoresReservar` (`apps/api/src/domain/reservas.ts:18`) y de `validadoresDesbloquear` (`apps/api/src/domain/prestamos.ts:22`). R1 va antes que R2 (`VEHICULO_NO_DISPONIBLE`).
- Sin cambios en entradas ni en respuestas 2xx. Sin migraciones, sin endpoints nuevos y sin dependencias nuevas. La devolución no cambia (E2: «se puede devolver después de las 22:00»).
- Respuesta de error: `{ code: "FUERA_DE_SERVICIO", message }`, 409 por `statusFor` (`apps/api/src/domain/errors.ts:15`), sin mapeo nuevo. No se cambia estado ni se crean filas.

## Criterio -> test

Fichero de tests de aceptación: `apps/api/src/routes/horario.test.ts`. Tests unitarios de límites y zonas horarias: `apps/api/src/domain/horario.test.ts`.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| US-13 CA1 Desbloqueo de noche | 22:05, B-003 DISPONIBLE, desbloquear | `[US-13] CA1` (`routes/horario.test.ts:36`) | pasa: 409 `FUERA_DE_SERVICIO`, estado sin cambios, sin reservas ni préstamos |
| US-13 CA2 Reserva de madrugada | 06:59, B-003 DISPONIBLE, reservar | `[US-13] CA2` (`:40`) | pasa: 409 `FUERA_DE_SERVICIO`, B-003 sigue DISPONIBLE, sin reserva nueva |
| US-13 CA3 Límite de apertura | 07:00, B-003 DISPONIBLE, reservar | `[US-13] CA3` (`:44`) | pasa: 201, RESERVADO, una fila más |
| US-13 CA4 Último minuto de servicio | 21:59, B-003 DISPONIBLE, desbloquear | `[US-13] CA4` (`:53`) | pasa: 201, EN_USO, un préstamo más |
| US-13 CA5 Zona horaria Europe/Madrid | 21:30 Madrid de invierno (20:30Z), desbloquear | `[US-13] CA5` (`:62`) | pasa: 201 |
| US-13 CA6 22:00:00 exactas (PA-3) | 22:00:00, B-003 DISPONIBLE, desbloquear | `[US-13] CA6` (`:68`) | pasa: 409 `FUERA_DE_SERVICIO` |
| Spec «Hora local en verano» (21:30) | 21:30 CEST (19:30Z), desbloquear | `[US-13] Verano ... 201` (`:72`) | pasa: 201 |
| Spec «Hora local en verano» (22:30) | 22:30 CEST (20:30Z), desbloquear | `[US-13] Verano ... 409` (`:78`) | pasa: 409 `FUERA_DE_SERVICIO` |
| Spec «R1 antes que R2» (tarea 2.2) | 22:05, P-003 RESERVADO por u1, u2 desbloquea | `[US-13] R1 antes que R2` (`:82`) | pasa: 409 `FUERA_DE_SERVICIO` y no `VEHICULO_NO_DISPONIBLE`. **Solo cubre desbloquear; reservar no tiene test (hallazgo 1, PENDIENTE).** |
| Tarea 1.1 y 1.2 (límites, verano, invierno, medianoche) | 06:59, 07:00, 21:59, 22:00:00, 22:05, verano, invierno | `apps/api/src/domain/horario.test.ts:7, :14, :17, :22, :25` | pasa (según la revisión; número de tests sin medir) |

Los 409 comprueban el `code`, que el estado del vehículo no cambia y que no se crea reserva ni préstamo.

## Hallazgos del revisor

Revisión independiente en `docs/trabajo/revision-us-13-horario.md`: **APROBADO**, sin hallazgos altos. Revisión realizada con Opus según el encargo; el informe no declara el modelo.

1. **(media) PENDIENTE.** No hay test del orden R1 antes que R2 en `validadoresReservar` (`apps/api/src/domain/reservas.ts:18`). El único test de precedencia (`routes/horario.test.ts:82`) usa desbloquear. El revisor invirtió el orden de la lista con una mutación temporal, deshecha con `git checkout`, y los 91 tests de la API siguieron en verde. El código es correcto; falta cobertura. Se aceptó en G3 sin corregir. **Propuesta: cubrirlo en US-19 (orden de validación).**
2. **(baja) abierto.** No hay test de regresión para los cambios de hora (último domingo de marzo y de octubre). El revisor los comprobó con un script externo (`/tmp/rev13/dst.ts`, no está en el repositorio) que llama a `dentroDeServicio` y `horaLocalMadrid` reales con TZ=UTC, America/New_York y Europe/Madrid: 21 casos de límites y de días de cambio, todos correctos e idénticos en las tres zonas. El comportamiento es correcto, pero no queda protegido por ningún test del repositorio.
3. **(baja) proceso.** La spec, el design y las tasks de `openspec/changes/us-13-horario/` se commitearon en `765a8af` junto con la implementación, no antes de `cdb45cf` (tests en rojo). Existe `docs/trabajo/g2-us-13-horario.ok` y el revisor no encontró divergencia entre spec e historia. Con el historial de git no se puede comprobar que la spec no cambiara después de G2.
4. **(baja) proceso.** `apps/api/src/domain/horario.test.ts` se añadió después de `cdb45cf`, en `765a8af`, como prevén las tasks 1.1 y 1.2. `git diff cdb45cf HEAD -- apps/api/src/routes/horario.test.ts` sale vacío: los tests en rojo de rutas no se modificaron. Es el mismo caso de fichero de test nuevo tras el rojo que se declaró en US-12 (hallazgo 1 de US-12).
5. **(informativo)** El 404 `NO_ENCONTRADO` se evalúa antes que R1 (`apps/api/src/domain/reservas.ts:24-26` y `apps/api/src/domain/prestamos.ts:41-44`). Es coherente con PA-5 y con el comportamiento existente. Las reglas se ejecutan dentro de `db.transaction` antes de cualquier INSERT o UPDATE, así que un 409 no deja cambios.

Sin SPEC-DESVIADA: el revisor no encontró desviaciones entre spec, contrato y código. Seguridad: sin entradas nuevas, sin dependencias nuevas, sin secretos ni llamadas a IA en el diff. Alcance correcto: solo horario, las dos listas, tests y documentación. `Inicio.html` y `docs/evidencias/prompts-equipo.md` no forman parte del diff.

## Pruebas
- Tests en rojo en `cdb45cf`: 9 tests de `routes/horario.test.ts`; 5 fallan por aserción (CA1, CA2, CA6, verano 22:30 y «R1 antes que R2») y 4 pasan (CA3, CA4, CA5 y verano 21:30, regresión de los límites dentro de servicio).
- Implementación en `765a8af`: `npm test` (raíz) con api 12 ficheros y 91 tests en verde. Incluye `routes/horario.test.ts` 9/9, `routes/desbloquear.test.ts` 6/6 (US-12), `domain/reservas.test.ts` 4/4 y `routes/prestamos.test.ts` 5/5 (US-11 y US-12 sin regresión). La web no tiene tests y sale con código 0.
- Zonas horarias: `TZ=UTC`, `TZ=America/New_York` y `TZ=Asia/Tokyo` con `npm test -w apps/api`, 91/91 en cada una.
- `npm run build` (raíz): api con `tsc` y salida 0; web con `tsc --noEmit` y `vite build`.
- Mutación temporal del revisor (orden invertido en `reservas.ts:18`): 91/91 siguen en verde. Confirma el hallazgo 1.
- Ni `package.json`, `apps/api/package.json` ni `package-lock.json` cambian.

## Pendientes y datos sin medir
- Hallazgo 1 (media): PENDIENTE. Test de R1 antes que R2 en reservar, propuesto en US-19.
- Hallazgo 2 (baja): abierto. Sin test de regresión de cambio horario.
- Coste de US-13 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Número de vueltas de US-13 y persona responsable: sin medir. Hay una sola revisión registrada; ningún fichero registra correcciones de implementación.
- Modelo del escribano (Haiku 5.5): sin medir.
- Modelo del revisor: Opus según el encargo; el informe `docs/trabajo/revision-us-13-horario.md` no lo declara.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
