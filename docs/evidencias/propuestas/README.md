# Propuestas y diagramas del sistema de agentes

Trabajo de diseño hecho en ramas personales que no llegó a `main`. Se conserva aquí como evidencia,
**sin activarlo**: el sistema en uso es el de `.claude/agents/` y `.claude/commands/ciclo.md`, descrito
en `docs/evidencias/sistema-agentes.md`. Los ficheros de esta carpeta no los carga Claude Code.

| Autor | Rama de origen | Contenido |
|---|---|---|
| Isaac | `isaac` (6674bf3) | `isaac/sistema-agentes-bicicampus-v4-dark.drawio`: diagrama del sistema de agentes |
| Jorge | `jorge` (5307ac2) | `jorge/PLAN-sistema-agentes.md` (plan), `jorge/esquema-sistema-agentes.drawio` (diagrama de 3 páginas) y `jorge/gen_drawio.py` (genera el diagrama; antes en `docs/superpowers/`) |
| Hector | `hector` (bc48331) | Propuesta alternativa de 4 agentes (spec-architect, backend-builder, frontend-builder, qa-verifier): `hector/agents/`, su `/ciclo` (`hector/ciclo.md`), su descripción (`hector/sistema-agentes.md`) y dos versiones del diagrama: `sistema-agentes.drawio` (versión por fases) y `sistema-agentes-subido.drawio` (última subida) |

Por qué no se fusionaron tal cual: la propuesta de Hector sustituye `.claude/agents/README.md`,
`.claude/commands/ciclo.md` y `docs/evidencias/sistema-agentes.md` del sistema adoptado (7 agentes con
puertas G1–G4); fusionarla habría cambiado el flujo con el que se han hecho las historias.
