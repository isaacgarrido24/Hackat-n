Closes #28

# [US-23] Marcar el exceso de 4 h al devolver

Historia US-23 (issue #28). Change `openspec/changes/us-23-excedido-devolver/`. Contrato en `docs/trabajo/contrato-us-23-excedido-devolver.md`. Implementación en `docs/trabajo/impl-us-23-excedido-devolver.md`. Revisión independiente en `docs/trabajo/revision-us-23-excedido-devolver.md`.

Estado: APROBADO en G3 (aceptado según el encargo). Revisión independiente: APROBADO, sin hallazgos altos ni medios; 2 hallazgos de baja gravedad.

Base: `main`. Sin aviso de orden de fusión: la rama parte de `main` actualizado, que ya incluye US-22 (PR #86, merge `1692c92`).

Commits propios de US-23 (en este orden):
- `a82a8b2` US-23: spec aprobada en G2 (change de OpenSpec)
- `c212e4b` US-23: tests en rojo. 10 fallos según el encargo; ningún fichero registra ese número (no existe `docs/trabajo/tests-us-23-excedido-devolver.md`).
- `c857fd9` US-23: marcar el exceso de 4 h al devolver (implementación y contrato)

## Resumen
- `POST /api/prestamos/:id/devolver` mantiene entrada, orden de validación y errores de US-21 y US-22. En la salida 200, `prestamo.excedido` es el valor real (booleano) en lugar del `false` fijo de US-20.
- Criterio (estricto), en `devolverVehiculo` de `apps/api/src/domain/prestamos.ts`: `excedido = prestamo.excedido == 1 || (now - inicio) > LIMITE_PRESTAMO_MS`, con el límite de 4 h importado de `mantenimiento.ts`. Exactamente 4 h no es exceso; 4 h y 1 s sí. Un préstamo ya marcado por el mantenimiento (US-24) sigue excedido; nunca se desmarca.
- `excedido` se escribe en el mismo UPDATE del préstamo, dentro de la misma `db.transaction` que actualiza el vehículo.
- Campo nuevo `prestamo.excesoDesde`: `inicio + 4 h` en ISO con offset de Europe/Madrid (función `isoMadrid`) si hay exceso; `null` si no. Es la hora en que empezó el exceso, no la hora de devolución.
- Suposición de nombre: `prestamo.excesoDesde` es un nombre de campo supuesto por el equipo, igual que el `excesoDesde` que usa la respuesta de mantenimiento en US-24. No hay confirmación de que el nombre sea el definitivo.
- SQL parametrizado con `?` y `prepare`. Sin dependencias nuevas, sin llamadas a IA ni secretos. Los ficheros tocados son `prestamos.ts`, `tasks.md`, el contrato y los tests; no hay migraciones.
- Fuera de alcance: importe y recargo. El diff no los toca.

## Desviaciones
Ninguna según la implementación y la revisión. No se tocó ningún test después de `c212e4b` (`git diff --name-only c212e4b..HEAD` no lista ningún `*.test.ts`, según la revisión).

## Criterio -> test

Ficheros de tests de aceptación: `devolucion-excedido.test.ts` y `excedido-devolver.test.ts` (la ruta completa de cada uno no consta en el informe de revisión). El script de trazabilidad registra CA1 a CA5 contra ambos ficheros.

| Criterio | Escenario | Test | Resultado |
|---|---|---|---|
| CA1 | 09:10 a 13:30, `excedido=true`, `minutos=260` | `devolucion-excedido.test.ts` CA1 y `excedido-devolver.test.ts` CA1 (respuesta y BD) | ok según la revisión |
| CA2 | 13:10 exacto no es exceso (`excedido=false`, `excesoDesde` null, BD 0) | `devolucion-excedido.test.ts` CA2 y `excedido-devolver.test.ts` CA2 | ok según la revisión |
| CA3 | 13:10:01 sí es exceso | `devolucion-excedido.test.ts` CA3 y `excedido-devolver.test.ts` CA3 | ok según la revisión |
| CA4 | 09:50, no excedido | `devolucion-excedido.test.ts` CA4 y `excedido-devolver.test.ts` CA4 | ok según la revisión |
| CA5 (ancla PA-2) | El exceso cuenta desde inicio + 4 h: `excesoDesde` = `2026-12-01T13:10:00+01:00` y no 13:30 | CA1 y CA3 de ambos ficheros | ok según la revisión |
| Extra de spec | Préstamo ya marcado por mantenimiento sigue excedido (se fuerza `excedido=1`; se comprueba respuesta y BD) | CA5 de ambos ficheros, según la revisión | ok según la revisión |

Nota: la revisión usa la etiqueta «CA5» para dos cosas distintas (el ancla PA-2 y el caso extra de spec). Se conserva tal cual; el script solo cuenta los CA de `historias-E2.md`.

## Revisión independiente (hallazgos)
1. [baja] Ningún test del change cubre `excesoDesde` en horario de verano (+02:00). El revisor lo comprobó a mano con `isoMadrid`, la misma función que usa US-24: `2026-07-01T11:10Z` da `13:10+02:00`, correcto. Usó un test temporal que ya borró. No bloquea. Abierto.
2. [baja] Los tests de dominio castean `prestamo` a `{ excesoDesde?: ... }` en lugar de tiparlo. Es solo estilo.
- Seguridad: SQL parametrizado; sin secretos, sin dependencias nuevas, sin llamadas a IA. La entrada del endpoint no cambia. `Inicio.html` aparece sin seguimiento en el árbol de trabajo, pero no forma parte de este PR.
- Compatibilidad: no cambian los códigos de error ni el orden de validación de US-20 a US-22. `excedido` pasa de `false` fijo a booleano real y se añade `excesoDesde`.
- SPEC-DESVIADA: ninguna.

## Pruebas
- `npm run build`: OK según la revisión (vite, 26 módulos transformados).
- `npm test`: la API pasa 37 ficheros y 310 tests, 0 fallos, según la revisión. El paquete web no tiene tests y sale con código 0 (`--passWithNoTests`).
- En rojo en `c212e4b`: 10 fallos según el encargo (dato no registrado en ficheros).
- Tamaño del diff propio (ficheros, inserciones y borrados): sin medir (no consta en la revisión ni en la implementación).

## Pendientes y datos sin medir
- Persona responsable y número de vueltas: sin medir. Hay una revisión APROBADA y ningún fichero registra correcciones de implementación.
- Modelo del escribano y del revisor: sin medir. El informe de revisión no declara el modelo.
- Coste de US-23 por separado: sin medir (ver `docs/evidencias/coste.md`).
- Hallazgo 1 (horario de verano) y hallazgo 2 (cast en tests): abiertos, baja gravedad.
- Nombre del campo `prestamo.excesoDesde`: suposición, pendiente de confirmar.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
