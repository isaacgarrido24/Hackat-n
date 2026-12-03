VEREDICTO: APROBADO

CRITERIOS:
- CA1 (09:10 → 13:30, excedido=true, minutos=260) → devolucion-excedido.test.ts CA1 y excedido-devolver.test.ts CA1 (respuesta y BD) → ok
- CA2 (13:10 exacto no es exceso) → ambos ficheros, CA2 (excedido=false, excesoDesde null, BD 0) → ok
- CA3 (13:10:01 sí es exceso) → ambos ficheros, CA3 → ok
- CA4 (09:50, no excedido) → ambos ficheros, CA4 → ok
- CA5 (el exceso cuenta desde inicio+4h, 13:10 Madrid y no 13:30) → CA1/CA3 comprueban excesoDesde '2026-12-01T13:10:00+01:00'. Es el criterio PA-2 y está cubierto en ambos ficheros → ok
- Spec extra, "ya marcado por mantenimiento sigue excedido" → CA5 de ambos ficheros (se fuerza excedido=1 y se comprueba respuesta y BD) → ok

HALLAZGOS:
1. Baja, apps/api/src/domain/prestamos.ts:119. Ningún test del change cubre `excesoDesde` en horario de verano (+02:00). Lo comprobé a mano con `isoMadrid` (la misma función que usa US-24): 2026-07-01T11:10Z da 13:10+02:00, correcto. No bloquea.
2. Baja. Los tests de dominio castean `prestamo` a `{ excesoDesde?: ... }` en lugar de tiparlo. Es solo estilo.
3. Sin hallazgos de severidad media o alta.

Verificaciones solicitadas:
- Tests no cambiados tras c212e4b: `git diff --name-only c212e4b..HEAD` lista prestamos.ts, el contrato, impl y tasks.md. No aparece ningún `*.test.ts`. tasks.md solo cambia casillas a [x]. → ok
- Comparación estricta: prestamos.ts:109 usa `now - inicioMs > LIMITE_PRESTAMO_MS` (importado de mantenimiento.ts, 4*3600*1000). 13:10:00 da false y 13:10:01 da true, y ambos casos están en los tests. → ok
- Nunca se desmarca: `prestamo.excedido === 1 || ...`. → ok
- `excesoDesde` = `isoMadrid(new Date(inicioMs + LIMITE_PRESTAMO_MS))`, no la hora de devolución. Da null si no hay exceso. → ok
- `excedido` va en el mismo UPDATE (línea 110) dentro de la misma `db.transaction` que actualiza el vehículo. → ok
- Compatibilidad con US-20 a US-22: `excedido` pasa de `false` fijo a booleano real y se añade `excesoDesde`. Es solo un campo nuevo. No cambian los códigos de error ni el orden de validación, y toda la suite anterior sigue en verde. → ok
- SQL: todo con `prepare` y `?`, sin concatenación. → ok
- Importe y recargo: el diff no toca ninguno. El alcance se limita a prestamos.ts, tests, contrato, impl y la spec de OpenSpec. → ok
- Seguridad básica: sin secretos en el diff, sin dependencias nuevas, sin llamadas a IA. La entrada del endpoint no cambia. `Inicio.html` aparece sin seguimiento (untracked), pero no forma parte del diff. → ok
- Spec, contrato y código coinciden. No hay SPEC-DESVIADA.

EVIDENCIA:
- `npm run build` → vite build correcto (26 módulos transformados).
- `npm test` → api: 37 ficheros y 310 tests pasados, 0 fallos. web: sin tests (--passWithNoTests, sale con 0).
- Comprobación manual de `isoMadrid` en verano → 2026-07-01T13:10:00+02:00. Usé un test temporal que ya borré. El árbol de trabajo está limpio salvo `Inicio.html`.
