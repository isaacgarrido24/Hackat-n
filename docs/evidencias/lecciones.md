# Lecciones

Qué falló, qué hicimos y qué cambiaríamos. Cada lección cita dónde está la evidencia en el repo.

## 1. Una puerta marcada como aprobada sin aplicar los cambios llegó a GitHub

**Qué pasó:** el 2-dic, en la G1 de E3, se pidieron 7 cambios al borrador. La sesión se cerró, el fichero quedó con `ESTADO: APROBADO` sin los cambios y el publicador sacó esa versión a GitHub como issues #33 a #39.

**Cómo lo detectamos:** al retomar el 3-dic, comparando el fichero con la lista de cambios pedidos.

**Qué hicimos:** volver a `BORRADOR`, aplicar los cambios con el analista (vuelta 1 de 2), revisar el fichero (no el resumen) y aprobar. Como el publicador tiene prohibido editar issues, la sesión principal actualizó #35 a #38 con `gh issue edit`, enseñando antes el diff y dejando el comentario «Actualizado tras G1 vuelta 1 · commit b324143».

**Qué cambiaríamos:** que la marca `APROBADO` la escriba solo la sesión, inmediatamente después del «aprobado» de una persona en el chat, y que el publicador compruebe que el commit del borrador aprobado existe antes de publicar.

**Lo que funcionó:** el publicador no duplicó issues y no publicó las historias marcadas `BLOQUEADA` (US-38 y US-39), tal como dicen sus reglas.

## 2. El revisor independiente encontró un error que los tests no cubrían

**Qué pasó:** en US-37, la revisión 1 dio RECHAZADO: un `desde` como `2026-13-01` devolvía 500 en lugar de 422 `VALIDACION`.

**Qué hicimos:** el probador añadió 3 tests en rojo (`f8d7072`) y el implementador cambió una sola línea (`a0cb3b5`). El revisor demostró que los 3 tests fallaban con el código anterior y pasaban con el nuevo. Revisión 2: APROBADO.

**Por qué importa:** separar quien prueba, quien programa y quien revisa hizo que el error saliera antes del merge. Una vuelta de corrección, dentro del tope de 2.

## 3. En G2 se aprobó una spec con un requisito sin escenario

**Qué pasó:** el requisito de US-37 decía que sin cabecera `X-Usuario-Id` se responde 409 `NO_ES_TITULAR`, pero no tenía escenario. Se aprobó así.

**Qué salvó la situación:** el probador escribió igualmente el test `CA5 sin cabecera X-Usuario-Id`.

**Qué cambiaríamos:** en G2, comprobar con una lista que cada frase con SHALL tiene al menos un escenario antes de escribir «aprobado».

## 4. Una rama aprobada que nunca se subió

**Qué pasó:** `historias-E3` tenía el commit de G1 (`b324143`), pero no se había hecho push. `historias-E3.md` no estaba en `main` y `trazabilidad-auto.md` no contaba los criterios de E3.

**Qué hicimos:** push y PR #42, que se fusiona antes que el PR #41 de US-37.

**Qué cambiaríamos:** al cerrar cada prompt, comprobar con `gh pr list` que el PR existe.

## 5. Una sola fuente para el modelo de cada agente

**Qué pasó:** la guía de prompts del equipo decía que el `revisor-independiente` iba en Opus, pero su frontmatter en `main` dice `model: sonnet`, y `decisiones.md` dice «opus solo puntual». El registro de coste muestra todas las sesiones en Sonnet.

**Criterio:** las evidencias describen lo que se ejecutó de verdad, es decir, el frontmatter. Si el equipo decide usar Opus, se cambia en un único commit el frontmatter, `decisiones.md` y `sistema-agentes.md`, con la justificación.

## 6. El coste no se puede atribuir a una historia

**Qué pasó:** `budget.js report` suma por máquina y por sesión, no por historia. En `registro.md` el coste de US-37 queda como «sin medir».

**Qué cambiaríamos:** exportar el informe al final de cada prompt de historia (el prompt 3 ya lo pide) y anotar en `registro.md` la diferencia con el informe anterior.
