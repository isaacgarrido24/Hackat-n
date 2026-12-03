# [US-24] Marcar préstamos excedidos desde el mantenimiento

Closes #29

Historia US-24 (issue #29). Change `openspec/changes/us-24-mantenimiento-excedidos/`. Contrato en `docs/trabajo/contrato-us-24-mantenimiento-excedidos.md`. Implementación en `docs/trabajo/impl-us-24-mantenimiento-excedidos.md`.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente en `docs/trabajo/revision-us-24-mantenimiento-excedidos.md`: APROBADO, sin hallazgos altos ni medios; 3 hallazgos bajos (ver abajo).

Commits (en este orden):
- `1bb487d` US-24: spec aprobada en G2 (change de OpenSpec)
- `2249718` US-24: tests en rojo (hash de tests de esta PR). 11 fallos en rojo según el encargo; ningún fichero de `docs/trabajo/` registra ese número.
- `10744a3` US-24: marcar préstamos excedidos desde el mantenimiento (implementación y contrato)

## Resumen
- Nuevo `POST /api/mantenimiento/ejecutar` (sin cuerpo). Requiere cabecera `X-Usuario-Id` válida; sin comprobación de rol, conforme a PA-9 (cualquier usuario, incluido USUARIO).
- `marcarExcedidos(db, now)` en `apps/api/src/domain/mantenimiento.ts`: marca `excedido = 1` en cada préstamo `EN_CURSO` con `now > inicio + 4 h` (comparación estricta: a las 4 h exactas no marca). El préstamo sigue `EN_CURSO`, sin `fin` ni `minutos`.
- `excesoDesde` = `inicio + 4 h` en ISO con offset de Madrid (ej. `2026-12-01T13:10:00+01:00`), no el momento de detección. No se persiste; E3 debe usar el mismo criterio.
- Idempotente: una segunda ejecución devuelve `marcados: []` y no cambia nada. `marcados` solo lista los recién marcados.
- Reloj inyectado (`now()` de Deps). Sin `Date.now()` ni cron.
- Nuevo helper `isoMadrid` (no existía un helper de offset; solo `horaLocalMadrid`).
- Registro de la ruta en `apps/api/src/routes/index.ts`.
- Respuesta 200: `{ marcados: [{ codigo, excesoDesde }] }`. Sin errores específicos.
- Sin dependencias nuevas, sin migraciones, sin llamadas a IA ni secretos. SQL parametrizado (`UPDATE ... WHERE id = ?`; el SELECT es constante).

## Criterio -> test

Ficheros de tests de aceptación: `apps/api/src/domain/mantenimiento.test.ts` (5 tests) y `apps/api/src/routes/mantenimiento.test.ts` (6 tests). Los tests no cambiaron tras `2249718` (`git diff --name-only 2249718..HEAD` no lista ningún `.test.ts`).

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 marcar en EN_CURSO | 13:30 marca el préstamo, sigue EN_CURSO, sin fin ni minutos | `routes/mantenimiento.test.ts` CA1 y `domain/mantenimiento.test.ts` CA1 | verde en `10744a3` |
| CA2 no marcar antes de tiempo | 13:00 no marca | `routes/mantenimiento.test.ts` CA2 y `domain/mantenimiento.test.ts` CA2 | verde en `10744a3` |
| CA3 límite estricto | 13:10 exacto no marca (`now > inicio + 4 h`) | `routes/mantenimiento.test.ts` CA3 y `domain/mantenimiento.test.ts` CA3 | verde en `10744a3` |
| CA4 idempotencia | segunda ejecución: `marcados` vacío, fila idéntica, sin duplicados | `routes/mantenimiento.test.ts` CA4 y `domain/mantenimiento.test.ts` CA4 | verde en `10744a3` |
| CA5 acceso sin rol | u1 (USUARIO) obtiene 200 y no `ROL_NO_AUTORIZADO`; el resultado depende solo del reloj inyectado (13:00 no marca, 13:30 sí) | `routes/mantenimiento.test.ts` CA5 | verde en `10744a3` |
| CA6 excesoDesde | `excesoDesde` = inicio + 4 h = `13:10+01:00`, no 13:30 | `routes/mantenimiento.test.ts` CA6 y `domain/mantenimiento.test.ts` CA1 | verde en `10744a3` |

## Hallazgos del revisor (todos bajos)
1. **Cobertura de horario de verano.** Todos los tests usan fechas de invierno (+01:00). No hay test de `excesoDesde` en verano (+02:00) ni en el cambio de hora. El revisor verificó `isoMadrid` a mano con un test temporal, ya borrado, en verano, invierno, cambios de hora de marzo y octubre y fracciones de segundo; salidas correctas. No exige ningún criterio de la historia.
2. **Alcance del diff.** `git diff main...HEAD` incluye cambios de US-14 porque la rama `main` local va por detrás del merge de US-14 (#71). Para evaluar el alcance de US-24 usar `2249718^..HEAD`. El código propio de US-24 se limita a `mantenimiento.ts` (dominio y ruta), el registro en `routes/index.ts`, los tests, el contrato, la implementación, `tasks.md` y una línea en decisiones.
3. **Supuesto implícito.** `marcarExcedidos` interpreta `inicio` con `new Date(f.inicio)`. Es correcto mientras `inicio` se guarde en ISO UTC con `Z`, como hace el resto del código. No es un fallo.

## Pruebas
- `npm run build`: OK (vite, 26 módulos).
- `npm test` en la raíz: API con 21 ficheros y 152 tests en verde, 0 fallos (según la revisión y el informe del implementador; de ellos 6 en `routes/mantenimiento.test.ts` y 5 en `domain/mantenimiento.test.ts`). La web no tiene tests y sale con código 0.
- En rojo en `2249718`: 11 fallos (dato del encargo; no hay fichero de tests de US-24 que lo registre).
- Coste de US-24 por separado: sin medir (ver `docs/evidencias/coste.md`).

## Pendientes y datos sin medir
- Persona responsable y número de vueltas: sin medir. Hay una revisión APROBADA registrada y ningún fichero registra correcciones.
- Modelo del escribano (Haiku 5.5) y del revisor: sin medir.
- No existe `docs/trabajo/tests-us-24-mantenimiento-excedidos.md`. Los tests se describen a partir de los ficheros de test y de la revisión.
- Cobertura de horario de verano y de cambio de hora: pendiente (hallazgo 1).

🤖 Generated with [Claude Code](https://claude.com/claude-code)
