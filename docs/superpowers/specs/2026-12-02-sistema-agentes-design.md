# Diseño del sistema de agentes · BiciCampus

Estado: **borrador para aprobar por el equipo** · 2026-12-02

Las decisiones que tomé yo sin que el equipo las haya confirmado van marcadas **[propuesta]**.
Lo que depende de comportamiento de Claude Code no probado aún va marcado **[verificar]**.

---

## 1. Intención

El jurado puntúa el **sistema de agentes con un 60 %** y la aplicación con un 15 %. Queremos un sistema
pequeño que cierre el ciclo completo (épica → historia → spec → test → código → revisión → `main`) con
trazabilidad automática, que absorba CR1 y CR2 sin parchear código, y que sea barato y medible.

### Objetivos
- Cerrar E1–E3 completas en `main` y avanzar E4, con un test por criterio de aceptación.
- Cada paso deja un fichero versionado: las evidencias del jurado salen solas.
- Coste por historia medido y explicable en el pitch.
- Cada una de las 4 personas diseña y prueba al menos un agente (criterio G).

### No objetivos
- IA dentro del producto (prohibido por las reglas).
- Autonomía total: las puertas humanas son parte del diseño, no un estorbo.
- Cubrir E5 si no da tiempo.

### Antiobjetivos (fracaso aunque "funcione")
- Agentes que se aprueban a sí mismos o un implementador que reescribe los tests para pasar.
- Más de 6 agentes, o cadenas que nadie del equipo sabe explicar.
- Cifras de coste del pitch que no coinciden con `docs/evidencias/`.
- Gastar más de 40 $ por persona antes del día 3.

## 2. Restricciones

| Restricción | Origen | Consecuencia |
|---|---|---|
| No se pueden editar `.claude/settings.json`, `.claude/hooks/**`, `.github/workflows/**` | `settings.json` (deny) | Los hooks propios van en el **frontmatter de cada agente** y sus scripts en `.claude/agents/hooks/` |
| `git push`, `gh pr create`, `gh pr merge` piden confirmación | `settings.json` (ask) | Encajan como puertas humanas naturales |
| `curl`/`wget` a internet prohibidos; épicas por `WebFetch` | `hints/epicas.md` | `WebFetch` puede resumir: hace falta una puerta que compare la copia con la wiki (G0) |
| Stack fijo, puertos 3001/5173, errores `{ code, message }` con los códigos de la épica, reloj inyectable | `hints/stack-y-estandares.md` | El probador puede fijar firmas antes del código |
| Test con id en el nombre: `it('[US-12] CA2 …')` | idem | Base del script de trazabilidad |
| 50 $ por persona, sin recarga; el hook avisa a partir del 90 % | `hints/modelos-y-presupuesto.md`, `budget.js` | Haiku para lo mecánico, Opus una sola vez |
| Épicas reales aún no publicadas | wiki da 404 | El diseño no puede depender del contenido de las épicas |

## 3. Enfoques considerados

### Estructura de agentes
| Estructura | Veredicto |
|---|---|
| Cadena fija con puertas (MetaGPT) | Se usa **dentro** de `/historia` |
| Orquestador + especialistas (Anthropic, orchestrator-workers) | **Elegida** como columna vertebral; el orquestador es la sesión principal |
| Escritor ⇄ verificador con contexto limpio (Cognition 2026, evaluator-optimizer) | **Elegida** para implementador ⇄ revisor |
| Trío TDD con separación de poderes (AgentCoder) | **Elegida**: probador / implementador / revisor |
| Lectores en paralelo + un escritor (Cognition 2026) | **Elegida** solo para `/cambio` |
| Pizarra (estado en etiquetas de GitHub) | **Elegida** para coordinar a las 4 personas |
| Enjambre de escritores en paralelo | Descartada: conflictos y ~15× tokens (Anthropic) |
| Jerarquía profunda (subagentes que lanzan subagentes) | Descartada: las puertas humanas solo viven en la sesión principal; MAST sitúa el 44 % de fallos en especificación y diseño |

### Organización del equipo
Plan 1 (una historia completa primero, luego en paralelo), plan 2 (línea de montaje) y plan 3 (una épica
por persona). **[propuesta] Plan 1**, porque valida la cadena y mide el coste real antes de gastar en
paralelo. El equipo aún no lo ha elegido.

## 4. Arquitectura

```
                         PIZARRA: issues de GitHub + etiquetas estado:*
                                         │
     ┌───────────────────────────────────┼────────────────────────────────────┐
     │ /epica E1                         │ /historia US-7                     │ /cambio CR1
     │ (sesión principal)                │ (sesión principal = orquestador)   │ (sesión principal)
     │                                   │                                    │
     │  WebFetch → docs/epicas/E1.md     │  [G2] spec OpenSpec (skill propose)│  WebFetch → docs/epicas/CR1.md
     │  [G0] humano compara con la wiki  │  probador   → tests en rojo        │  lector×3 en paralelo (Haiku)
     │  analista → docs/historias/*.md   │  implementador → código            │     specs · tests · código
     │  [G1] humano aprueba historias    │  revisor ⇄ implementador (máx. 2)  │  síntesis → docs/cambios/CR1-impacto.md
     │  script → issues + etiquetas      │  [G3] humano acepta veredicto      │  [G-CR] humano aprueba alcance
     │                                   │  script → etiquetas; escribano → PR│  analista → historias nuevas (CR)
     │                                   │  humano → push + PR                │  → /historia por cada una
     └───────────────────────────────────┴────────────────────────────────────┘
```

Reglas transversales:
1. **Un solo escritor de código a la vez** por rama.
2. Los agentes se pasan **rutas**, nunca contenido pegado (Anthropic: "pass lightweight references").
3. Cada agente termina con un **informe en un formato fijo** (sección 7) que el orquestador puede comprobar.
4. Todo bucle tiene tope: implementador ⇄ revisor máx. 2 vueltas; después decide una persona.
5. **Una sesión de `claude` por historia** (`/clear` no basta, ver §10): así el coste de la sesión es el coste de la historia.
6. **Lo determinista lo hace un script, no un agente** (revisión 2026-12-02): crear issues, renumerar, cambiar etiquetas y
   comprobar trazabilidad no necesitan un modelo. Lanzar un subagente para un `gh issue edit` cuesta más y falla más.
7. La sesión principal de cada historia corre en **Sonnet**. `/model opus` deja Opus como predeterminado para sesiones
   nuevas; `settings.json` lo devuelve a Sonnet al reiniciar, pero hay que comprobarlo en la statusline.

## 5. Artefactos y convención de ids

| Artefacto | Ruta | Lo escribe | Id |
|---|---|---|---|
| Épica íntegra | `docs/epicas/E1.md` | sesión principal (WebFetch) | `E1` |
| Índice de reglas y códigos de error | `docs/epicas/E1-reglas.md` | analista | `E1-R5` (`BATERIA_INSUFICIENTE`) |
| Historia | `docs/historias/US-7.md` (espejo del issue) | analista | `US-7`, criterios `CA1…` |
| Change OpenSpec | `openspec/changes/us-7-<slug>/` | skill `openspec-propose` | nombre del change |
| Contrato de interfaz | `openspec/changes/us-7-*/design.md` § Interfaz | skill propose + humano en G2 | — |
| Tests | `apps/*/src/**/*.test.ts` | probador | `[US-7] CA2 …` |
| Revisión | `docs/revisiones/US-7-r1.md` | revisor | ronda `r1`, `r2` |
| Impacto de CR | `docs/cambios/CR1-impacto*.md` | lector, síntesis | `CR1` |
| Registro de ejecución | `docs/evidencias/registro.md` | escribano | una fila por historia |
| Memoria del equipo | `.claude/memory/{decisiones,glosario,lecciones}.md` | humanos; escribano propone | `D-03` |

Commits: `US-7: <qué>`. PR: `Closes #<issue>`. Rama: `us-7-<slug>`.

**Numeración [propuesta]:** el analista escribe borradores `docs/historias/E2-03.md` (únicos aunque varias
personas lancen `/epica` a la vez). Tras G1, el script `npm run historias:publicar -- E2`
(`packages/tools/publicar-historias.mjs`) crea los issues **en orden de dependencias**, hace `git mv` a
`US-<número del issue>.md` y reescribe los ids internos y los `Depende de E2-01` → `Depende de #12`.
Así **`US-n` = issue `#n`**: los ids son únicos y `Depende de #n`, `Closes #n` y `[US-n]` usan el mismo número.
Es un script y no el escribano porque renombrar con referencias cruzadas es justo donde un Haiku se equivoca.

**Fuente de verdad de la historia: el fichero** `docs/historias/US-n.md` (versionado, lo leen los agentes). El cuerpo
del issue se genera desde él. Si alguien corrige una historia después de G1, edita el fichero y ejecuta
`npm run historias:publicar -- --actualizar US-n`; nunca se edita el issue a mano.

**E0** se descarga con `/epica E0` y pasa por G0, pero no genera historias: es contexto que lee el analista
en todas las épicas y alimenta el glosario.

## 6. Máquina de estados (pizarra)

```
estado:borrador ──G1──▶ estado:listo ──/historia──▶ estado:en-curso ──revisor──▶ estado:qa ──G3+merge──▶ estado:hecho
                                                         │
                                                         └──▶ estado:bloqueado (tope de vueltas, test discutido, dependencia)
```
- Cada persona se asigna el issue (`gh issue edit --add-assignee @me`) antes de lanzar `/historia`: así nadie coge la misma historia.
- Las etiquetas `estado:*` solo las cambia el script `npm run estado -- US-n <estado>`, que invoca el orquestador
  tras cada puerta (quita la etiqueta anterior y pone la nueva). Nadie las cambia a mano.
- Dependencias: `Depende de #n` en el cuerpo del issue; `/historia` se niega si el issue de la dependencia **no está cerrado**.
- **Cierre [propuesta]:** el merge lo hace **otra persona** del equipo, que revisa el PR; GitHub cierra el issue
  por el `Closes #n`. El siguiente `/estado` pasa a `estado:hecho` todo issue cerrado. Así la sesión de la historia
  puede terminar antes del merge sin dejar dependencias colgadas.

## 7. Agentes

Seis agentes en `.claude/agents/`. Todos reciben rutas y devuelven un informe con este esqueleto:

```
RESULTADO: OK | CAMBIOS | BLOQUEO
FICHEROS: <rutas escritas>
EVIDENCIA: <comando ejecutado y resumen de su salida>
NOTAS: <máx. 5 líneas>
```

### 7.1 `analista` · Sonnet
- **Entrada:** `docs/epicas/E0.md`, `docs/epicas/En.md`, `.claude/memory/glosario.md`.
- **Salida:** `docs/epicas/En-reglas.md` (cada regla y código de error con id), `docs/historias/US-*.md` con la plantilla de `.github/ISSUE_TEMPLATE/historia-usuario.md`, Gherkin, reglas cubiertas, estimación S/M/L y dependencias propuestas.
- **Herramientas:** `Read, Grep, Glob, Write` (solo bajo `docs/historias/` y `docs/epicas/*-reglas.md`, por hook).
- **Nunca:** inventar reglas que no estén en la épica; si algo es ambiguo, lo lista en `NOTAS` como pregunta para G1.
- **Hecho cuando:** cada regla de `En-reglas.md` está cubierta por al menos un criterio.

### 7.2 `probador` · Sonnet
- **Entrada:** `docs/historias/US-n.md`, `openspec/changes/us-n-*/` (specs y § Interfaz de `design.md`).
- **Salida:** un test por criterio con `[US-n] CAk` en el nombre; casos límite de la regla (p. ej. batería 19 % / 20 %); reloj fijo inyectado.
- **Herramientas:** `Read, Grep, Glob, Write, Edit, Bash`. Hook `solo-tests.js`: rechaza escribir fuera de `*.test.ts(x)` y `apps/*/test/**`.
- **Hecho cuando:** `npx vitest run <ficheros>` falla **por aserción o por módulo inexistente**, no por error de sintaxis del test.
- **No ve** el código de implementación de la historia (todavía no existe).

### 7.3 `implementador` · Sonnet
- **Entrada:** historia, change, ficheros de test, y en la vuelta 2 la ruta `docs/revisiones/US-n-r1.md`.
- **Salida:** código en `apps/**` (reglas en `apps/api/src/domain/` como funciones puras con `now: Date`), `npx vitest run <ficheros>` y `npx tsc --noEmit` en verde.
- **Herramientas:** `Read, Grep, Glob, Write, Edit, Bash`. Hook `proteger-tests.js`: rechaza `Edit/Write` sobre tests y sobre `openspec/**`, **salvo `openspec/changes/<su change>/tasks.md`**, donde marca las tareas hechas. Sin eso, `openspec archive` avisa de tareas incompletas y pide confirmación en cada historia.
- **Skill precargada:** `skills: [openspec-apply-change]`, para que implemente siguiendo `tasks.md` del change (SDD real, criterio B). **[verificar]** que no intenta editar specs; si lo hace, el hook lo para y se quita la skill.
- **Si cree que un test está mal:** no lo toca; devuelve `RESULTADO: BLOQUEO` con el test y el motivo. Decide una persona; si hay que cambiarlo, lo hace el probador.
- `maxTurns: 40` **[propuesta]**.

### 7.4 `revisor` · Sonnet (Opus en la auditoría final)
- **Entrada:** solo rutas y un rango de commits: historia, change, `git diff main...HEAD` (**tests y código**). **No recibe la conversación del implementador** (contexto limpio, Cognition 2026).
- **Revisa también los tests:** que cada test prueba de verdad su CA, que cubre los límites de la regla y que no es trivial
  (`expect(true)`). Sin esto nadie revisaría los tests del probador: G2 aprueba la spec, no los tests.
- **Salida:** `docs/revisiones/US-n-rk.md`:
  ```
  Veredicto: APROBADO | CAMBIOS | BLOQUEADO
  Evidencia: salida resumida de npx vitest run <ficheros> y git diff --stat
  Cobertura: CA1 → test "…" ✔ · CA2 → ✘ (falta)
  Hallazgos (máx. 5; solo corrección, seguridad o desvío de la spec; nada de estilo):
  - [ALTA] apps/api/src/…:42 · qué falla · qué CA o regla incumple
  ```
- **Herramientas:** `Read, Grep, Glob, Bash`, con `disallowedTools: Edit, Write` salvo el informe (lo escribe el orquestador con la salida del revisor) **[propuesta]**.
- **Comprobación determinista previa** (la hace el orquestador, no el modelo): `git diff --name-only <commit-tests>..HEAD` no contiene tests. Segunda capa por si el implementador escribe un test vía `Bash`.
- **Auditoría final (día 3):** la misma definición lanzada con `model: opus` desde el orquestador sobre todo `main`, con foco en validación de entrada, secretos y `npm audit`. Una sola ejecución; se justifica en `docs/evidencias/coste.md`.

### 7.5 `escribano` · Haiku
- **Solo tareas de lenguaje mecánicas** (lo determinista pasó a scripts, regla 6): redactar el cuerpo del PR
  (historia, CA → test, enlaces a revisiones), escribir la fila de `registro.md` con el coste de `budget.js report`,
  proponer la línea de `lecciones.md` y el resumen de `/estado`.
- **Herramientas:** `Read, Glob, Bash` (hook: solo `node .claude/hooks/budget.js report`, `gh issue list|view` y `npm run estado|traza`), `Edit` en `docs/evidencias/registro.md` y `.claude/memory/lecciones.md`.
- **Nunca:** decide requisitos, cambia etiquetas, cierra issues ni crea PR.

### 7.7 Base común (no es un agente: contrato que debe existir antes de la primera `/historia`)
El probador escribe tests antes del código; si la base no está fijada, cada historia inventa la suya. P3 la construye el día 0:
- `apps/api/src/app.ts` exporta `createApp({ db, now })`: el reloj entra en la app, no solo en el dominio.
- `AppError(status, code, message)` y un middleware que responde `{ code, message }`; `zod` en un helper `validar(schema)`.
- BD: `abrirDb(':memory:' | ruta)` y migraciones `apps/api/src/db/migraciones/<n>-us-<n>.sql`, numeradas con el
  número del issue: dos ramas nunca crean la misma migración.
- Helper de tests `apps/api/test/contexto.ts`: `crearContexto({ now })` → `{ app, db, avanzar(minutos) }`.
- **Capa de cada test:** cada CA se prueba **por la API con Supertest** (los códigos de error son contrato HTTP);
  los límites finos de una regla, además, con tests del dominio.

### 7.6 `lector` · Haiku
- **Entrada:** `docs/epicas/CRn.md` y un área (`specs`, `tests` o `codigo`).
- **Salida:** `docs/cambios/CRn-impacto-<area>.md`: lista `ruta:línea · qué dice hoy · por qué le afecta el CR`. Sin propuestas de solución.
- **Herramientas:** `Read, Grep, Glob, Write` (solo en `docs/cambios/`). Se lanzan **3 en paralelo**; la síntesis la hace la sesión principal (Sonnet).

### Esqueleto de frontmatter (implementador)
```yaml
---
name: implementador
description: Implementa una historia a partir de su change OpenSpec y sus tests. No modifica tests ni specs.
tools: Read, Grep, Glob, Write, Edit, Bash
model: sonnet
maxTurns: 40
hooks:
  PreToolUse:
    - matcher: "Edit|Write"
      hooks:
        - type: command
          command: node "$CLAUDE_PROJECT_DIR/.claude/agents/hooks/proteger-tests.js"
---
```
`proteger-tests.js` lee el JSON de stdin, mira `tool_input.file_path` y, si es un test u `openspec/**`, sale con código 2 y un mensaje en stderr. **[verificar]** que los hooks de frontmatter se disparan así en la versión instalada.

**Primera tarea del día 0 [propuesta]:** probar un hook de frontmatter mínimo. Los hooks son la única vía, porque
`settings.json`, `settings.local.json` y `.claude/hooks/**` están bloqueados. **Plan B si no funcionan:** la
separación de poderes queda en la comprobación del diff sin tests (§7.4) y en el revisor, y el riesgo se documenta
en `lecciones.md`. El mismo mecanismo de hooks restringe el `Bash` del escribano a `gh issue|label` y al informe
de presupuesto, porque `tools` no admite patrones de comando. El revisor conserva `Bash` para ejecutar tests;
su informe lo escribe el orquestador.

## 8. Comandos (orquestación)

En `.claude/commands/`. Las puertas usan `AskUserQuestion`; la persona responde y el escribano anota quién y cuándo.

### `/epica <ID>`
1. `WebFetch` de `…/epicas/<ID>.md` pidiendo el texto íntegro → `docs/epicas/<ID>.md`.
   **[verificar día 1]** si el repositorio que publica la wiki es público, `gh api repos/<dueño>/<repo>/contents/epicas/<ID>.md`
   (pide confirmación) da el fichero exacto; es mejor que `WebFetch`, que pasa el texto por un modelo.
2. `analista` → `docs/epicas/<ID>-reglas.md` primero.
3. **G0:** la persona abre la versión HTML de la wiki y busca **cada código de error y cada número** de `<ID>-reglas.md`
   (y al revés: ningún código de la wiki falta en la lista). Es una comprobación concreta, no "leer si se parece".
4. `analista` → historias.
5. **G1:** la persona revisa `docs/historias/`, corrige, aprueba. Ajusta prioridades y estimaciones (fase de planificación).
6. `npm run historias:publicar -- <ID>` → issues con `estado:listo`, `prioridad:*`, `estimacion:*`, dependencias. Commit `<ID>: historias`.

### `/historia US-n`
1. Comprobar: issue en `estado:listo`, asignado a quien lanza, dependencias cerradas. Crear rama `us-n-<slug>` **desde `main` actualizado**. `npm run estado -- US-n en-curso`.
2. Skill `openspec-propose` con `docs/historias/US-n.md` como entrada; `openspec validate`. `design.md` debe tener § Interfaz (rutas, firmas, códigos de error).
   `openspec/config.yaml` (P2) lo impone con `rules`: artefactos en español; § Interfaz obligatoria; **un `Scenario` por CA
   titulado con su id** (`#### Scenario: [US-14] CA2 batería insuficiente`); códigos de error literales de la épica.
   Así la cadena CA → scenario → test comparte el mismo id y el script de trazabilidad puede seguirla.
3. **G2:** la persona aprueba la spec y la interfaz.
4. `probador` → tests. El orquestador ejecuta `npx vitest run <ficheros>` y comprueba que fallan por el motivo correcto. Commit `US-n: tests en rojo` (se guarda su hash).
5. `implementador` → código. El orquestador comprueba verde, `tsc` y que el diff no toca tests. Commit.
6. `revisor` → veredicto. Si `CAMBIOS` y es la vuelta 1, vuelve al paso 5 con la ruta de la revisión. Si no, sigue.
7. **G3:** la persona lee el veredicto y decide: aceptar, otra vuelta manual o `estado:bloqueado`.
8. `openspec archive` en la rama (sin aviso de tareas pendientes; si avisa, algo se quedó sin hacer), `npm run traza -- --historia US-n` (debe pasar), `npm run estado -- US-n qa`, `escribano` → fila de registro y cuerpo del PR.
9. La persona hace `git push` y `gh pr create` (ambos piden confirmación). **Nunca se hace push antes de este paso**:
   el commit de tests en rojo solo sube junto con el código en verde, porque el CI corre en cada push y PR.
   Otra persona revisa y fusiona; `/estado` marca `estado:hecho` (ver §6).
   Si dos ramas archivan sobre la misma spec, resuelve el conflicto quien fusiona en segundo lugar.

### `/cambio <CRn>`
1. `WebFetch` → `docs/epicas/CRn.md`; G0.
2. 3 × `lector` en paralelo → síntesis `docs/cambios/CRn-impacto.md`: specs, tests y ficheros afectados, historias tocadas, estimación.
3. **G-CR:** el equipo aprueba el alcance.
4. `analista` → **historias nuevas** `[US-n] [CR1] …`, nunca reabre las cerradas. Cada CA nuevo dice `Sustituye a US-14 CA2`,
   y en `US-14.md` el CA antiguo queda tachado con `Sustituido por US-31 CA1` (se conserva el historial).
5. Cada historia nueva pasa por `/historia` con un **change nuevo** de OpenSpec que usa `MODIFIED Requirements` sobre la spec existente.
   **Requisito:** la spec que se modifica tiene que estar ya archivada en `main`. OpenSpec no puede aplicar un MODIFIED
   sobre una spec que aún no existe; si la historia original sigue en una rama, primero se fusiona.
   El probador reescribe el test antiguo con el id nuevo (`[US-31] CA1`); su hook se lo permite.
6. `docs/evidencias/cambios-requisitos.md`: hora de publicación, hora de merge, coste.

### `/estado` (escribano, Haiku)
Tabla de la pizarra: historias por estado y persona, bloqueos, coste acumulado.

## 9. Guardarraíles

| Capa | Mecanismo |
|---|---|
| Permisos por agente | `tools` / `disallowedTools` en el frontmatter |
| Separación de poderes | hooks `solo-tests.js` (probador) y `proteger-tests.js` (implementador) |
| Comprobación sin IA | diff sin tests entre commit de tests y HEAD; `vitest`; `tsc`; scripts de trazabilidad, publicación de historias y estado |
| Revisión independiente | revisor con contexto limpio, sin herramientas de edición |
| Puertas humanas | G0 épica íntegra · G1 historias · G2 spec · G3 veredicto · G-CR alcance · push/PR (ya piden confirmación) |
| Topes | 2 vueltas impl ⇄ revisor; `maxTurns`; hook de presupuesto al 90 % (ya existe) |
| Seguridad del producto | `zod` en cada endpoint, auditoría Opus final, `npm audit` |

## 10. Trazabilidad y métricas

**Script `packages/tools/trazabilidad.mjs`** (`npm run traza`, sin IA, 0 tokens) **[propuesta de ubicación]**:
- Cada `CAk` de `docs/historias/US-n.md` tiene un `Scenario` `[US-n] CAk` en `openspec/` y un test `[US-n] CAk`.
- Los CA marcados `Sustituido por …` no exigen test; el que los sustituye sí.
- Cada código de error de `docs/epicas/*-reglas.md` aparece en una spec y en un test.
- Genera `docs/evidencias/trazabilidad-auto.md` (tabla épica → regla → historia → CA → spec → test → commit).
- **Dos modos [propuesta]:** `--historia US-n` bloquea (código 1 si falta algo de esa historia) y se usa en `/historia`;
  sin argumentos solo informa de toda la épica (código 0), para no poner en rojo el CI con épicas a medias.
  **No entra en `npm test`.**

**Registro** `docs/evidencias/registro.md`, una fila por historia:
`US | persona | épica | vueltas | veredicto | tests | coste sesión | inicio–fin | notas`.
El coste sale de `budget.js report`: la fila más reciente es la sesión actual. **[verificar]** que `total_cost_usd` incluye a los subagentes y que una sesión nueva de `claude` genera un `session_id` nuevo (por eso §4 pide sesión nueva por historia).

**Cómo probamos el sistema (antes del día 1):**
- `docs/pruebas/epica-falsa.md`: épica inventada pequeña para ensayar `/epica` y `/historia` de punta a punta.
- **Bugs sembrados:** rama con 5 fallos conocidos (off-by-one en 20 %, código de error equivocado, sin validación zod…). Se mide cuántos detecta el revisor. Resultado en evidencias.
- **Prueba del hook:** pedir al implementador que modifique un test; debe quedar bloqueado.

## 11. Memoria compartida

- `.claude/memory/decisiones.md`: decisiones con id (`D-01 Orquestador en sesión principal…`). Las escriben personas.
- `.claude/memory/glosario.md`: términos de la épica (reserva, desbloqueo, exceso…). Lo leen analista y probador.
- `.claude/memory/lecciones.md`: tras cada G3, el escribano propone una línea si hubo bloqueo o 2 vueltas; la persona la acepta o no.
- `CLAUDE.md`: se genera cuando haya código (hint `00-empieza-aqui.md`), y enlaza estos tres ficheros.

## 12. Reparto **[propuesta, plan 1]**

| Persona | Diseña y prueba | También |
|---|---|---|
| P1 | `analista`, `lector`, `/epica`, `/cambio`, script `publicar-historias` | G0/G1 de su épica |
| P2 | `probador`, `config.yaml` de OpenSpec, script de trazabilidad | paso de spec en `/historia` |
| P3 | `implementador`, `proteger-tests.js`, scaffolding | base común (§7.7): app, BD, errores, helper de tests |
| P4 | `revisor`, `escribano`, `/historia`, `/estado`, script `estado`, registro | prueba de bugs sembrados, evidencias |

Calendario: día 0 agentes contra la épica falsa · día 1 tarde US-1 de punta a punta y coste medido · día 2 una épica por persona (P4 revisa y empieza E4), CR1/CR2 a las 17:45/18:15 · día 3 cierre, auditoría Opus, evidencias, congelación 17:30.

Presupuesto por persona: ~5 $ preparación, ~8 $ primera historia, ~20 $ día 2, ~8 $ CR, ~6 $ cierre, ~3 $ reserva. Recalibrar con el coste real de US-1.

## 13. Evidencias que produce el sistema

| Fichero del jurado | De dónde sale |
|---|---|
| `sistema-agentes.md` | §4 y §7 de este documento + resultados de las pruebas |
| `trazabilidad.md` | `trazabilidad-auto.md` + un ejemplo comentado a mano |
| `cambios-requisitos.md` | `/cambio` y `docs/cambios/` |
| `coste.md` | `registro.md` + `budget.js report` de cada persona |
| `lecciones.md` | `.claude/memory/lecciones.md` |

## 14. Riesgos

| Riesgo | Mitigación |
|---|---|
| `WebFetch` resume la épica y se pierde un código | G0; comparar contra la versión HTML de la wiki |
| Tests en rojo que no compilan por interfaz mal definida | § Interfaz obligatoria en G2 |
| Implementador escribe tests vía `Bash` | comprobación de diff sin tests |
| Revisor que siempre encuentra "algo" | solo corrección/seguridad/spec, máx. 5, con evidencia |
| Conflictos en esquema de BD compartido | P3 es dueño de la base común; cambios de esquema solo en su rama |
| Historias que dependen de otras | `Depende de #n` + `/historia` se niega |
| Coste por encima de lo previsto | medir US-1; Haiku para lector/escribano; sesión nueva por historia |
| Conflictos al archivar dos changes sobre la misma spec | ramas cortas desde `main` actualizado; resuelve quien fusiona segundo (es Markdown) |
| Un CR modifica una spec que aún no está en `main` | fusionar primero la historia original (§8 `/cambio` paso 5) |
| La sesión arranca en Opus por el `/model` guardado | regla 7: comprobar Sonnet en la statusline antes de `/historia` |

## 16. Recorrido de validación (2026-12-02)

Recorrido en papel con un caso **inventado** (las épicas reales aún no están publicadas), construido con los ejemplos
de los hints: *"No se puede desbloquear un patinete con batería < 20 % (`BATERIA_INSUFICIENTE`)"*. Cada fallo
encontrado ya está corregido en las secciones citadas.

| Paso | Qué pasa | Fallo encontrado → corrección |
|---|---|---|
| `/epica E2` | WebFetch guarda E2; analista saca `E2-R5 BATERIA_INSUFICIENTE` y 4 borradores `E2-01…04` | G0 pedía "comparar a ojo" → ahora se comprueba código a código contra la lista de reglas (§8) |
| Publicar | 4 issues `#12–#15`; `E2-03` dependía de `E2-01` | El escribano (Haiku) tenía que renumerar con referencias cruzadas → script (§5) |
| | Alguien corrige un CA en GitHub | Dos copias de la historia → el fichero es la fuente de verdad (§5) |
| `/historia US-14` | Rama, `estado:en-curso` | Lanzar un subagente para un `gh issue edit` → script (§6, regla 6) |
| Spec | propose genera proposal, specs, design, tasks | Los CA y los scenarios no compartían id → `config.yaml` lo impone (§8) |
| Probador | Escribe `[US-14] CA2` con batería 19 % y CA3 con 20 % | ¿Contra qué `app`? No había contrato de base → §7.7 (`createApp({ db, now })`) |
| Implementador | Pone los tests en verde | No podía marcar `tasks.md` (hook) → archive pediría confirmación siempre → excepción en el hook (§7.3) |
| Revisor | Diff desde el commit de tests | Nadie revisaba los tests → diff desde `main` y revisión de tests (§7.4) |
| Archive y PR | Spec `alquiler` archivada en la rama | Dos ramas tocando `alquiler` → riesgo anotado (§14) |
| `/cambio CR1` (inventado: umbral 25 %) | Lectores encuentran spec, test `[US-14] CA2/CA3` y `domain/bateria.ts` | ¿Se reabre US-14? → historia nueva `US-31` que sustituye CAs; MODIFIED exige spec en `main` (§8) |
| Trazabilidad | `US-14 CA2` ya no tiene test con ese id | El script lo daría como fallo → reconoce `Sustituido por` (§10) |

**Lo que el recorrido confirma que funciona sin cambios:** separación probador/implementador/revisor, puertas G1–G3,
tope de 2 vueltas, un solo escritor por rama, lectores en paralelo para el CR, rutas en vez de contenido.

**Tiempo y coste estimados por historia** (a medir con US-1): spec 5–8 min · G2 5 min · probador 5–10 · implementador
10–20 · revisor 3–5 (otra vuelta: +15) · archive y PR 5 → **40–70 min y unos 2–5 $** en Sonnet.
Consecuencia: en la hora entre CR1 (17:45) y la revisión de stakeholders (18:45) da tiempo a `/cambio` y a una historia
pequeña, no a todo el CR. Enseñad el informe de impacto como evidencia de adaptabilidad.

**Pendiente de comprobar el día 0, en este orden:** (1) hooks en el frontmatter; (2) si `/clear` o una sesión nueva
cambian el `session_id` y si `total_cost_usd` incluye a los subagentes; (3) si la skill `openspec-apply-change`
precargada respeta el hook; (4) si el repo de la wiki es público para usar `gh api`.

## 15. Qué queda al implementador del sistema
- Texto concreto de los prompts de cada agente y de los comandos.
- Expresiones exactas de los hooks y del script de trazabilidad.
- Contenido de la épica falsa y de los bugs sembrados.
- Detalle del formato de `registro.md`.
