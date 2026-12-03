# Registro de historias

Change `base-comun` (commit 17f9072, rama `base-comun`). Es el andamiaje común: no tiene historia de usuario ni issue, así que ocupa una sola fila.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| base-comun (sin US) | sin medir | sin medir | APROBADO en G3 (`docs/trabajo/revision-base-comun.md`); G2 aprobado el 2026-12-02 (`docs/trabajo/g2-base-comun.ok`) | 27 tests de API pasados según la revisión (dominio 14, db 7, http 6). La web no tiene tests (`No test files found`, código 0). No existe `docs/trabajo/tests-base-comun.md`. | sin medir por change. El libro de la máquina suma 1.14 $ de 50 $ en 2 sesiones (ver `coste.md`); no se puede atribuir a este change. |
| US-1 · Listar estaciones activas ordenadas por nombre (issue #6, rama `us-1-listar-estaciones`) | sin medir | sin medir | APROBADO en G3 (aceptado por una persona); revisión `docs/trabajo/revision-us-1-listar-estaciones.md` (commit `61f2a21`), sin hallazgos altos ni medios; hallazgos bajos 2 pendientes en `.claude/memory/decisiones.md` | 3 tests (CA1, CA2, CA3) en `apps/api/src/routes/estaciones.test.ts`; en rojo en `4d09644` (3 failed, 404) y en verde en `8cdc938` (api 30/30 pasan). Detalle en `docs/trabajo/tests-us-1-listar-estaciones.md` y `docs/evidencias/pr-us-1-listar-estaciones.md`. | sin medir por historia (el libro de la máquina no separa por US; total de la máquina 3.00 $ de 50 $, ver `coste.md`) |

Notas:
- "Persona" y "Vueltas" no están en ningún fichero del change: sin medir.
- Los criterios de `openspec/changes/base-comun/specs/` no llevan identificador `CAn`, así que `trazabilidad-auto.md` no los cuenta (salida del script: `0/0 criterios con test`). La correspondencia criterio -> test está en `docs/evidencias/pr-base-comun.md`.
