# Sistema de agentes · BiciCampus

## Mapa

```mermaid
flowchart LR
  W[Wiki: épicas y CR] -->|WebFetch| A[analista<br/>sonnet] --> G1{{G1 historias}}
  G1 --> P[publicador<br/>haiku] --> S[openspec-propose<br/>skill] --> G2{{G2 spec}}
  G2 --> T[probador<br/>sonnet · tests en rojo] --> I[implementador<br/>sonnet]
  I --> R[revisor<br/>sonnet · sin Edit]
  R -. rechazado, máx. 2 .-> I
  I -. test erróneo, decide una persona .-> T
  R --> G3{{G3 veredicto}}
  G3 --> E[escribano<br/>haiku · evidencias] --> G4{{G4 push, PR y merge}} --> M[(main)]
  MEM[(.claude/memory)] -.-> A
  K[skills: redactar-gherkin, contrato-api] -.-> A
  K -.-> I
```

| Agente | Fase | Modelo | Entrada (rutas) | Salida | Herramientas y límite técnico |
|---|---|---|---|---|---|
| `/ciclo` (orquestador) | todas | sonnet | `docs/epicas/<id>.md` | coordina y abre las puertas | conversación principal |
| `analista-requisitos` | 1 Requisitos | sonnet | épica, glosario, specs | `docs/trabajo/historias-<id>.md` | sin Bash; hook: solo borradores, no puede aprobar |
| `publicador-historias` | 2 Planificación | haiku | borrador aprobado | issues con prioridad y estimación | hook: solo escribe `publicadas-<id>.md` |
| `probador` | 3 Implementación | sonnet | change con G2 | tests en rojo, `tests-<id>.md` | hook: solo tests |
| `implementador` | 3 Implementación | sonnet | change y tests | código, `impl-<id>.md`, croquis de contrato | hook: lista blanca; no edita tests, specs, épicas ni puertas |
| `revisor-independiente` | 4 Calidad y seguridad | sonnet | spec, contrato, diff, hash de tests | veredicto con evidencias | sin Edit ni Write |
| `escribano` | 5 Entrega | haiku | revisión y tests | registro, notas de versión, texto del PR, coste | hook: solo `docs/evidencias/` |

Los cambios de requisitos entran por `/cambio` (change nuevo sobre las specs existentes). El andamiaje se construye una vez, en el change `base-comun`.

## Contratos entre agentes
Todo viaja por rutas: `docs/epicas/` → `docs/trabajo/historias-<id>.md` → issues → `openspec/changes/<id>/` → tests → código → `docs/trabajo/revision-<id>.md` → `docs/evidencias/`. Ningún agente recibe contenido pegado ni llama a otro: solo delega el orquestador.

## Por qué este diseño
- Quien programa no escribe sus tests ni los revisa.
- Publicar y redactar evidencias son tareas mecánicas: van a Haiku. La trazabilidad criterio → test es un script sin IA.
- Las skills `redactar-gherkin` y `contrato-api` comparten recetas sin repetirlas en cada prompt. El croquis de contrato permite hacer la web sin leer el código de la API.
- Ante un CR no se rediseña nada: mismo flujo con un change nuevo.

## Controles técnicos (sin tocar la configuración común)
- `tools:` cerradas por agente y hook propio `.claude/agents/hooks/guardia.js` en el frontmatter.
- `git push`, `gh pr create`, `gh pr merge` y `gh issue close` piden confirmación.
- Hook de presupuesto: por encima del 90 % pide confirmar antes de lanzar un subagente.
- Topes: 2 vueltas en cada bucle y 2 reintentos por agente.

## Puertas humanas
G1 historias · G2 spec e interfaz · G3 veredicto · G4 push, PR y merge.

## Límites conocidos
- El hook intercepta Edit y Write, no las escrituras hechas con Bash.
- G1 y G2 son una línea y un fichero que escribe el orquestador tras el "aprobado" en el chat.
- El script de trazabilidad cruza criterio y test; épica, spec y commit se completan en `trazabilidad.md`.

## Uso de modelos
- Sonnet por defecto; Haiku en `publicador-historias` y `escribano`.
- Opus: ningún agente lo usa. Uso puntual el 2026-12-02: una revisión del sistema de agentes en la conversación principal, que encontró fallos que bloqueaban el flujo.

## Qué no automatizamos
Aprobar historias, specs y veredicto; fusionar en `main`; decidir lo que la épica no especifica; editar épicas.

## Reparto (rellenar con lo que cada persona revise y commitee)
| Pieza | Idea de partida | Dueño | Commits |
|---|---|---|---|
| analista, publicador, revisor, implementador, `/ciclo`, `/cambio` | rama `nico` | | |
| probador, escribano, guardia, trazabilidad | plan de la rama `jorge` | | |
| piezas para las otras dos personas | por acordar | | |
| Mejoras de /ciclo: comprobar rama, integrar main antes del PR, decisiones antes del push | lecciones 7 a 9 | PC3 (Isaac) | sistema-ciclo |
