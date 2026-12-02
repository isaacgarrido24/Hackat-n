# Sistema de agentes · equipo nico

## Mapa

```mermaid
flowchart LR
  W[Wiki: épicas E0-E5, CR1, CR2] -->|WebFetch| O
  subgraph O["/ciclo · conversación principal (orquestador)"]
    direction LR
    A[analista-requisitos<br/>sonnet] --> G1{{G1 historias}}
    G1 --> P[publicador-historias<br/>haiku]
    P --> S[openspec-propose<br/>skill] --> G2{{G2 spec}}
    G2 --> I[implementador<br/>sonnet]
    I --> R[revisor-independiente<br/>sonnet]
    R -. RECHAZADO, máx. 2 vueltas .-> I
    R --> G3{{G3 QA}}
  end
  G3 -->|push y PR piden confirmación| M[(main)]
  MEM[(.claude/memory)] -.-> O
  K[skills: redactar-gherkin, contrato-api] -.-> A
  K -.-> I
```

| Agente | Fase | Modelo | Entrada | Salida | Herramientas | Puerta humana |
|---|---|---|---|---|---|---|
| `/ciclo` (comando, orquestador) | todas | sonnet (principal) | épica (`docs/epicas/<id>.md`) | coordina, rutas entre agentes | WebFetch, subagentes, git local | G1, G2 y G3 |
| `analista-requisitos` | 1 Requisitos | sonnet | `docs/epicas/<id>.md`, glosario, specs | `docs/trabajo/historias-<id>.md` (`ESTADO: BORRADOR`) | Read, Grep, Glob, Write (sin Bash) | G1: una persona cambia a `ESTADO: APROBADO` |
| `publicador-historias` | 2 Planificación | haiku | borrador con `ESTADO: APROBADO` | issues `historia` con labels de prioridad y estimación, `publicadas-<id>.md` | Read, Write, Bash (`gh`) | no publica sin G1 |
| `implementador` | 3 Implementación | sonnet | `openspec/changes/<id>/` + `g2-<id>.ok` | código y tests en `apps/`, `impl-<id>.md`, croquis de contrato | Read, Grep, Glob, Edit, Write, Bash | G2: no arranca sin `g2-<id>.ok` |
| `revisor-independiente` | 4 Calidad y seguridad | sonnet | spec, contrato, `impl-<id>.md`, diff | veredicto APROBADO/RECHAZADO con evidencias | Read, Grep, Glob, Bash (sin Edit ni Write) | G3: una persona acepta antes de push y PR |

Entrega (fase 5): el orquestador archiva el change con OpenSpec, el equipo exporta el coste con `node .claude/hooks/budget.js report` y se actualizan las evidencias de `docs/evidencias/`.

## Contratos entre agentes
Todo viaja por rutas: `docs/epicas/` → `docs/trabajo/historias-<id>.md` → issues → `openspec/changes/<id>/` → código → `docs/trabajo/revision-<id>.md`. Ningún agente recibe contenido pegado ni llama a otro: solo el orquestador delega.

## Por qué este diseño
- 4 agentes cierran el ciclo completo; el repo recomienda 4–6 y avisa de que 14 agentes cerraron 1 épica de 13.
- El publicador es un agente (no una skill) porque así corre en Haiku con herramientas mínimas, en lugar de gastar el modelo principal en una tarea mecánica.
- El revisor no tiene Edit ni Write: no puede corregir ni aprobarse a sí mismo. El analista no tiene Bash: no puede publicar issues antes de G1.
- Las skills `redactar-gherkin` y `contrato-api` comparten recetas sin repetirlas en cada prompt. El croquis de contrato permite que la capa web trabaje sin leer el código del backend.
- Frente a un CR no se rediseña nada: `/cambio` reutiliza el mismo flujo con un change nuevo que modifica las specs.

## Controles técnicos (sin tocar el baseline)
- Herramientas cerradas por agente (`tools:`) y permisos comunes de `.claude/settings.json` (no se modifica).
- `git push`, `gh pr create`, `gh pr merge` y `gh issue close` piden confirmación por diseño.
- Hook de presupuesto: más del 90 % exige confirmar antes de lanzar un subagente.
- Topes: 2 vueltas de corrección en cualquier bucle y 2 reintentos por agente.
- Puertas por construcción: línea `ESTADO: APROBADO` (G1) y fichero `g2-<id>.ok` (G2), que los agentes comprueban antes de actuar.

## Uso de modelos
- Sonnet por defecto. Haiku solo para el publicador.
- Opus: no se usa. Si se usara, se justificaría aquí: <fecha · agente · motivo>.

## Qué no automatizamos (y por qué)
- Aprobar historias, specs y el veredicto de QA: deciden personas.
- Push, PR y merge a `main`: piden confirmación a propósito.
- Descubrir o editar las épicas y los cambios de requisitos: los publica la organización.
- <añadid lo que decidáis dejar fuera>

## Dueños
| Pieza | Dueño | Commits |
|---|---|---|
| `analista-requisitos` + skill `redactar-gherkin` | <nombre> | <hash> |
| `publicador-historias` | <nombre> | <hash> |
| `implementador` + skill `contrato-api` | <nombre> | <hash> |
| `revisor-independiente` | <nombre> | <hash> |
| `/cambio`, memoria y evidencias | <nombre> | <hash> |
| `/ciclo` (orquestador, compartido: nadie es el único dueño) | <todos> | <hashes> |
