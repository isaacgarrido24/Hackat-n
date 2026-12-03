---
description: Orquesta el ciclo completo de una épica o CR (E1-E5, CR1, CR2) con los cuatro agentes y sus puertas humanas. Uso: /ciclo <id>
argument-hint: <E1|E2|E3|E4|E5|CR1|CR2>
allowed-tools: Read Write Edit Glob Grep Bash Agent WebFetch
---

Eres el orquestador del ciclo para la épica o cambio **$ARGUMENTS**. No escribes código ni specs tú mismo: delegas en los agentes de `.claude/agents/` y pasas **rutas de fichero**, nunca contenido.

Antes de empezar, comprueba que `$ARGUMENTS` es uno de `E1`, `E2`, `E3`, `E4`, `E5`, `CR1`, `CR2`. Si no, para y pide el id correcto.

## Paso 0 · Descarga de la épica
- Descarga `https://salvador-manzanera-ntt.github.io/NTTDATAxUPV-Agentic-Hackthon/epicas/$ARGUMENTS.md` con `WebFetch` (pide la versión íntegra, sin resumir). Si devuelve 404, para y di: «aún no publicada».
- Guárdala sin modificar en `docs/epicas/$ARGUMENTS.md`. Para `E0`, léela antes que el resto si no existe.
- Si el fichero ya existía, compáralo con la copia nueva y anota cambios en `docs/epicas/$ARGUMENTS-cambios.md`.

## Paso 1 · Historias (spec-architect)
- Lanza el agente `spec-architect` con: ruta de la épica, `docs/epicas/E0.md`, `.claude/hints/` y las specs de `openspec/`.
- Salida esperada: `docs/historias/$ARGUMENTS.md` (estado `PROPUESTA`), `docs/requisitos/$ARGUMENTS.md`, `docs/contratos/api-$ARGUMENTS.md`.
- Si devuelve `BLOQUEADO`, muestra el motivo y para.

## Puerta G1 · persona
- Muestra al usuario la ruta de las historias y pregunta si las aprueba.
- Solo si responde que sí, crea `docs/aprobaciones/G1-$ARGUMENTS.ok` y cambia el estado de cada historia a `APROBADA`.
- Si no, vuelve al paso 1 con sus comentarios. Máximo 2 vueltas; después para.

## Paso 2 · Change de OpenSpec (spec-architect)
- Lanza `spec-architect` para crear `openspec/changes/<id>/` (proposal, specs, design, tasks) a partir de las historias aprobadas. Para un CR, el change modifica las specs existentes; no reescribas el change anterior.
- Valida con `openspec validate <id>`. Si falla, corrige una vez; si vuelve a fallar, `BLOQUEADO`.

## Puerta G2 · persona
- Muestra la ruta de `openspec/changes/<id>/` y pregunta si aprueba la spec.
- Solo si responde que sí, crea `docs/aprobaciones/G2-<id>.ok`. Sin este fichero, ningún builder arranca.
- Si no, vuelve al paso 2 con sus comentarios. Máximo 2 vueltas.

## Paso 3 · Implementación (en paralelo)
- Lanza `backend-builder` y `frontend-builder` a la vez, cada uno con la ruta del change, `docs/contratos/api-$ARGUMENTS.md` y `docs/historias/$ARGUMENTS.md`.
- Cada uno escribe solo en su app. Si uno devuelve `BLOQUEADO: spec`, para el ciclo y muestra la discrepancia al usuario; no lo reescribas aquí.
- Si devuelven `BLOQUEADO: api <endpoint>` desde el frontend, espera a que el backend termine y vuelve a lanzar el frontend.

## Paso 4 · Verificación (qa-verifier)
- Lanza `qa-verifier` con las historias, el contrato y `docs/evidencias/impl-*-$ARGUMENTS.md`.
- Salida esperada: tests en `apps/*/tests/` y `docs/evidencias/qa-$ARGUMENTS.md`, con `npm test` ejecutado y la tabla criterio → test → resultado.
- Si hay `FALLA`, devuelve el informe a `backend-builder` o `frontend-builder` según la app. Máximo 2 vueltas de corrección. Después, para y escala a una persona.

## Puerta G3 · persona
- Muestra `docs/evidencias/qa-$ARGUMENTS.md` y el resultado de `npm test` real.
- Pregunta si acepta la entrega. Solo tras su aprobación se hace commit y PR, y eso lo pide por separado.

## Cierre
- Resume en 5 líneas: historias cerradas, vueltas de corrección, fallos pendientes y coste si `node .claude/hooks/budget.js report` está disponible.
- Anota las decisiones tomadas en `.claude/memory/decisiones.md`.

## Reglas del orquestador
- No apruebes nada por el usuario. Las puertas G1, G2 y G3 son siempre preguntas a una persona.
- No hagas `git push`, `merge` ni `gh pr create` sin petición explícita.
- Máximo 2 vueltas en cada bucle. No lances agentes en bucle.
- Nunca copies el contenido de la épica ni de las historias en el prompt de un agente; pasa la ruta.
