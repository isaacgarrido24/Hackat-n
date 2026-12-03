# Agentes de BiciCampus

Cuatro roles, en orden de flujo. Ver el diagrama en `docs/evidencias/sistema-agentes.md`.

| Agente | Fichero | Modelo | Escribe en | No toca |
|---|---|---|---|---|
| spec-architect | `spec-architect.md` | sonnet | `docs/`, `openspec/` | `apps/` |
| backend-builder | `backend-builder.md` | sonnet | `apps/api/`, `openspec/changes/*/tasks.md` | `apps/web/` |
| frontend-builder | `frontend-builder.md` | sonnet | `apps/web/`, `openspec/changes/*/tasks.md` | `apps/api/` |
| qa-verifier | `qa-verifier.md` | sonnet | `apps/*/tests/`, `docs/evidencias/qa-*` | código de producción, UI, specs |

Reglas comunes: los agentes se pasan rutas de fichero, no contenido. Ningún agente se aprueba a sí mismo. Las puertas G1 (historias), G2 (spec) y G3 (entrega) son humanas.
