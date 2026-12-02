# Registro de historias

Change `base-comun` (commit 17f9072, rama `base-comun`). Es el andamiaje común: no tiene historia de usuario ni issue, así que ocupa una sola fila.

| US | Persona | Vueltas | Veredicto | Tests | Coste |
|---|---|---|---|---|---|
| base-comun (sin US) | sin medir | sin medir | APROBADO en G3 (`docs/trabajo/revision-base-comun.md`); G2 aprobado el 2026-12-02 (`docs/trabajo/g2-base-comun.ok`) | 27 tests de API pasados según la revisión (dominio 14, db 7, http 6). La web no tiene tests (`No test files found`, código 0). No existe `docs/trabajo/tests-base-comun.md`. | sin medir por change. El libro de la máquina suma 1.14 $ de 50 $ en 2 sesiones (ver `coste.md`); no se puede atribuir a este change. |

Notas:
- "Persona" y "Vueltas" no están en ningún fichero del change: sin medir.
- Los criterios de `openspec/changes/base-comun/specs/` no llevan identificador `CAn`, así que `trazabilidad-auto.md` no los cuenta (salida del script: `0/0 criterios con test`). La correspondencia criterio -> test está en `docs/evidencias/pr-base-comun.md`.
