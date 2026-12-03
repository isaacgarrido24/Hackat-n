# US-37 contratar bono

Change `openspec/changes/us-37-contratar-bono`, rama `us-37-contratar-bono`. Commits: ac1b193 (tests en rojo), 7eef775 (spec G2 e implementación), f8d7072 (test en rojo de fecha fuera de rango), a0cb3b5 (corrección tras la revisión 1; 1 vuelta de corrección). Veredicto de la revisión 2: APROBADO (`docs/trabajo/revision-us-37-contratar-bono.md`). G3 aceptado por una persona.

## Qué incluye
- `POST /api/usuarios/:id/bonos` con cuerpo `{ tipo, desde }` (`tipo` = `BASICO` | `PLUS`, `desde` = `YYYY-MM-DD`). Responde 201 con `{ id, usuarioId, tipo, desde, hasta }`, donde `hasta` = `desde` + 29 días (30 días, ambos incluidos).
- `apps/api/src/domain/bonos.ts`: cálculo de `hasta`, "hoy" en Europe/Madrid según el reloj inyectable y detección de solapamiento.
- `apps/api/src/routes/bonos.ts`, montado en `routes/index.ts`. Guarda en la tabla `bonos` con `tipo` = `BONO_<tipo>` e id `BN-<n>`. Sin cambios de esquema.
- Orden de validación fijado: forma -> titular -> fecha -> solapamiento (decisión P5, confirmada por una persona).
- Corrección de la vuelta 1: un `desde` con fecha inexistente o mes/día fuera de rango (2026-02-30, 2026-13-01, 2026-12-32, 2026-00-10) da 422 `VALIDACION` y no 500. El `refine` de `routes/bonos.ts` comprueba la fecha antes de llamar a `toISOString()`.

## Criterio -> test

Fichero de test: `apps/api/src/routes/bonos.test.ts`.

| Requisito | Escenario | Test | Resultado |
|---|---|---|---|
| Contratar un bono | CA1 Contratar un bono empezando hoy | `[US-37] CA1 contratar un bono empezando hoy` | pasa |
| Contratar un bono | El bono contratado queda guardado | `[US-37] CA1 el bono contratado queda guardado en la tabla bonos` | pasa |
| La fecha de inicio no puede ser pasada | CA2 `desde` anterior a hoy | `[US-37] CA2 desde anterior a hoy -> 422 FECHA_NO_PERMITIDA` | pasa |
| No se solapan bonos | CA3 Bono solapado con uno vigente | `[US-37] CA3 bono solapado con uno vigente -> 409 BONO_YA_ACTIVO` | pasa |
| No se solapan bonos | CA4 Bono que empieza justo después de acabar el anterior | `[US-37] CA4 bono que empieza justo después de acabar el anterior` | pasa |
| Solo el titular contrata su bono | CA5 Solo el titular contrata su bono | `[US-37] CA5 solo el titular contrata su bono -> 409 NO_ES_TITULAR` | pasa |
| Orden de validación y cuerpo inválido | Cuerpo con forma inválida | `[US-37] CA1 cuerpo con forma inválida -> 422 VALIDACION` | pasa |
| Orden de validación y cuerpo inválido | Fecha inexistente (2026-02-30) | `[US-37] CA1 desde con fecha inexistente -> 422 VALIDACION` | pasa |
| Orden de validación y cuerpo inválido | Mes/día fuera de rango (2026-13-01, 2026-12-32, 2026-00-10) | `[US-37] CA1 desde con mes/día fuera de rango %s -> 422 VALIDACION` (`it.each`, 3 casos) | pasan (en rojo con el código de f8d7072) |
| Orden de validación y cuerpo inválido | Forma inválida antes que titular | `[US-37] CA5 forma inválida antes que titular` | pasa |
| Orden de validación y cuerpo inválido | Titular antes que fecha | `[US-37] CA5 titular antes que fecha` | pasa |
| Orden de validación y cuerpo inválido | Fecha antes que solapamiento | `[US-37] CA2 fecha antes que solapamiento` | pasa |
| Orden de validación y cuerpo inválido | Sin cabecera `X-Usuario-Id` | `[US-37] CA5 sin cabecera X-Usuario-Id -> 409 NO_ES_TITULAR y no crea bono` | pasa |

## Verificación
- `npm test` en API: 42 tests pasados en 4 ficheros. `bonos.test.ts`: 15/15.
- Prueba de rojo: con `routes/bonos.ts` de f8d7072, fallan los 3 casos fuera de rango y pasan 12. Después se restauró el fichero.
- `npm run build`: código de salida 0 (`tsc` y `vite build`).
- La revisión 2 no encuentra regresiones ni problemas de seguridad nuevos. El cambio de a0cb3b5 no toca SQL, dependencias ni secretos, no añade llamadas a IA y no amplía el alcance.

## Limitación conocida
Con `desde` = 9999-12-31 la petición supera la validación y `hasta` sale malformado (`+010000-01`, por el formato de año extendido de `toISOString`). El valor se guarda y se devuelve así. Es una decisión de la persona: este PR no acota el año. La spec no fija límite de año.

## Puntos abiertos
- Las tareas 1.1 y 1.2 de `openspec/changes/us-37-contratar-bono/tasks.md` se verifican con los tests HTTP de `bonos.test.ts`, no con tests unitarios de `domain/bonos.ts` (decisión de la persona).
- La spec, el design y el marcador G2 entraron en el mismo commit que la implementación (7eef775). Desde git no se puede comprobar que G2 fuera anterior.
- `docs/trabajo/historias-E3.md` no existe en la rama ni en main. Los criterios se toman del issue #39.

Closes #39
