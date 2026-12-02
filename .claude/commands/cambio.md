---
description: Incorpora un cambio de requisitos (CR1, CR2) reutilizando el flujo de /ciclo, sin rediseñar los agentes
argument-hint: "<id del cambio: CR1 o CR2>"
---

Vas a incorporar el cambio de requisitos $ARGUMENTS para el equipo. Un CR no sustituye a la
épica anterior: se trata como una épica nueva que modifica lo ya construido. Los agentes y las
puertas son los mismos; no rediseñes nada.

1. Descarga el CR con WebFetch pidiendo directamente `epicas/$ARGUMENTS.md` en la wiki (dirección
   nueva, para evitar la caché; la URL base está en `.claude/hints/epicas.md`; si da 404, usa la
   ortografía `NTTDATAxUPV-Agentic-Hackathon`). Guárdalo ÍNTEGRO en
   `docs/epicas/$ARGUMENTS.md`. No lo busques antes de que se publique ni lo edites.

2. Antes de empezar, lista qué épicas, historias y specs afecta: lee `openspec/specs/`,
   `docs/trabajo/historias-*.md` y los issues `historia` abiertos y cerrados. Dilo en 5 líneas.

3. Ejecuta los mismos pasos que `.claude/commands/ciclo.md` con $ARGUMENTS como id, con estas diferencias:
   - El `analista-requisitos` trabaja en modo CR: nuevas, modificadas y sin cambios, en una sección `## Cambios`.
   - El change de OpenSpec es NUEVO y modifica las specs existentes (skill `openspec-propose`).
     La spec se corrige primero; el código después.
   - El `probador` actualiza los tests afectados y añade los nuevos antes de que el `implementador` toque código.
   - El `publicador-historias` publica solo las historias nuevas o modificadas.
   - Mantén las cuatro puertas humanas y el tope de 2 vueltas.

4. Con la confirmación de una persona, añade a `docs/evidencias/cambios-requisitos.md`: cómo entró el
   $ARGUMENTS, qué se rompió, qué se tocó (specs, tests, código), cuánto costó
   (`node .claude/hooks/budget.js report`) y qué lección sale. No cambies los agentes para absorberlo:
   si algo no encajó, anótalo como lección.

Resume en 5 líneas el impacto del cambio y qué quedó pendiente.
