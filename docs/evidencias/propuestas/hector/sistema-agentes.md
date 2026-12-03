# Sistema de agentes · BiciCampus

Cuatro agentes en `.claude/agents/`, un flujo por épica o CR y tres puertas humanas.

```mermaid
flowchart TD
    W[(Wiki del evento<br/>E0-E5, CR1 17:45, CR2 18:15)] -->|WebFetch, copia íntegra| EP[docs/epicas/]
    EP --> SA[spec-architect<br/>sonnet]
    SA -->|historias PROPUESTA<br/>docs/historias/| G1{{G1 · persona aprueba historias}}
    G1 -->|APROBADA| SA2[spec-architect<br/>propose change OpenSpec]
    SA2 -->|openspec/changes/id<br/>contratos docs/contratos/| G2{{G2 · persona aprueba spec}}
    G2 -->|.ok de G2| BE[backend-builder<br/>sonnet · apps/api]
    G2 -->|.ok de G2| FE[frontend-builder<br/>sonnet · apps/web]
    BE -->|API en 3001| QA[qa-verifier<br/>sonnet · tests Vitest]
    FE -->|web en 5173| QA
    QA -->|qa-id.md PASA / FALLA| CHK{¿FALLA?}
    CHK -->|sí: BLOQUEADO/FALLA<br/>máx. 2 vueltas| BE
    CHK -->|sí, en web| FE
    CHK -->|no| G3{{G3 · persona acepta entrega}}
    G3 -->|main al congelar, día 3 17:30| MAIN[(main)]

    CR[CR1 / CR2] -.->|nuevo change que modifica specs| SA
    SA -.->|specs delta| BE
    SA -.->|specs delta| FE
```

## Roles

| Agente | Modelo | Entradas (rutas) | Salidas | Puerta |
|---|---|---|---|---|
| spec-architect | sonnet | `docs/epicas/E<n>.md`, `.claude/hints/`, `openspec/` | `docs/historias/`, `docs/requisitos/`, `docs/contratos/`, `docs/reglas-tiempo.md`, `openspec/changes/<id>/` | G1 historias, G2 spec |
| backend-builder | sonnet | `openspec/changes/<id>/`, `docs/contratos/`, `docs/aprobaciones/G2-<id>.ok` | `apps/api/`, tasks marcadas, `docs/evidencias/impl-api-<id>.md` | no se aprueba a sí mismo |
| frontend-builder | sonnet | `openspec/changes/<id>/`, `docs/contratos/`, `docs/aprobaciones/G2-<id>.ok` | `apps/web/`, tasks marcadas, `docs/evidencias/impl-web-<id>.md` | no se aprueba a sí mismo |
| qa-verifier | sonnet | `docs/historias/`, `docs/contratos/`, specs | `apps/*/tests/`, `docs/evidencias/qa-<id>.md` | no emite veredicto final |

## Reglas de flujo

- Los agentes se pasan rutas, no contenido.
- Cualquier agente que falle devuelve `BLOQUEADO: <motivo>`; tope de 2 reintentos y después se escala a una persona.
- El reloj simulado vive en `apps/api/src/domain/` con `now` inyectado; la web solo muestra y controla el tiempo.
- Errores de negocio: `409` o `422` con `{ code, message }`.
- Solo cuenta lo que está en `main` al congelar el código (día 3, 17:30).

## Pendiente de decidir

- Quién ejecuta el orquestador (`/ciclo`): hoy no existe comando. Sugerencia: añadir `.claude/commands/ciclo.md` que encadene los cuatro roles.
- El revisor independiente de las plantillas no está en esta versión de cuatro roles; el qa-verifier cubre tests pero no la revisión de seguridad.
