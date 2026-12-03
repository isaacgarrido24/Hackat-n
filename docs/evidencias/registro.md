# Registro de historias

Change `base-comun` (commit 17f9072, rama `base-comun`). Es el andamiaje común: no tiene historia de usuario ni issue, así que ocupa una sola fila.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| base-comun (sin US) | sin medir | sin medir | APROBADO en G3 (`docs/trabajo/revision-base-comun.md`); G2 aprobado el 2026-12-02 (`docs/trabajo/g2-base-comun.ok`) | 27 tests de API pasados según la revisión (dominio 14, db 7, http 6). La web no tiene tests (`No test files found`, código 0). No existe `docs/trabajo/tests-base-comun.md`. | sin medir por change. El libro de la máquina suma 1.14 $ de 50 $ en 2 sesiones (ver `coste.md`); no se puede atribuir a este change. |
| US-37 (issue #39, rama `us-37-contratar-bono`) | sin medir | 1 corrección: revisión 1 RECHAZADO (en a0cb3b5), corrección en a0cb3b5, revisión 2 APROBADO | APROBADO en revisión 2 (`docs/trabajo/revision-us-37-contratar-bono.md`); G3 aceptado por una persona | `apps/api/src/routes/bonos.test.ts`: 15 tests pasados (12 de ac1b193 y 3 del `it.each` de f8d7072). API 42/42, build OK. La web no tiene tests. | sin medir por change. El libro de la máquina suma 2.87 $ de 50 $ a 2026-12-03 en 10 sesiones, sin separar por change (ver `coste.md`). |
| US-1 · Listar estaciones activas ordenadas por nombre (issue #6, rama `us-1-listar-estaciones`) | sin medir | sin medir | APROBADO en G3 (aceptado por una persona); revisión `docs/trabajo/revision-us-1-listar-estaciones.md` (commit `61f2a21`), sin hallazgos altos ni medios; hallazgos bajos 2 pendientes en `.claude/memory/decisiones.md` | 3 tests (CA1, CA2, CA3) en `apps/api/src/routes/estaciones.test.ts`; en rojo en `4d09644` (3 failed, 404) y en verde en `8cdc938` (api 30/30 pasan). Detalle en `docs/trabajo/tests-us-1-listar-estaciones.md` y `docs/evidencias/pr-us-1-listar-estaciones.md`. | sin medir por historia (el libro de la máquina no separa por US; total de la máquina 3.00 $ de 50 $, ver `coste.md`) |

Notas:
- "Persona" y "Vueltas" no están en ningún fichero del change: sin medir.
- Los criterios de `openspec/changes/base-comun/specs/` no llevan identificador `CAn`, así que `trazabilidad-auto.md` no los cuenta (salida del script: `0/0 criterios con test`). La correspondencia criterio -> test está en `docs/evidencias/pr-base-comun.md`.
- US-37: "Persona" sin medir (ningún fichero registra quién ejecutó cada rol). `docs/trabajo/tests-us-37-contratar-bono.md` está desactualizado: describe 12 tests en rojo (404) del commit ac1b193 y no recoge los 3 casos añadidos en f8d7072.
- US-37 en `trazabilidad-auto.md`: el script cuenta 121 criterios (de `historias-E1.md` y `historias-E2.md`) y 0 con test. Los criterios de US-37 no aparecen porque `docs/trabajo/historias-E3.md` no existe. La correspondencia criterio -> test está en `docs/evidencias/pr-us-37-contratar-bono.md`.
