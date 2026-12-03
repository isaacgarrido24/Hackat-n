---
description: Ejecuta el ciclo completo (requisitos → entrega) para una épica de BiciCampus, con cuatro puertas humanas
argument-hint: "<id de la épica: E1, E2…>"
---

Vas a orquestar el ciclo de la épica $ARGUMENTS para el equipo. No implementes nada tú:
delega en los subagentes y pásales RUTAS de fichero, nunca el contenido. Tras cada subagente, lee solo
su resumen y comprueba que existe el fichero de salida que prometía.

0. Lee `.claude/memory/decisiones.md` y `.claude/memory/glosario.md`. Si la statusline indica más
   del 90 % del presupuesto, avisa a la persona antes de lanzar ningún subagente.

1. Descarga la épica con WebFetch (la URL está en `.claude/hints/epicas.md`; si da 404, prueba la
   ortografía `NTTDATAxUPV-Agentic-Hackathon`) y guárdala ÍNTEGRA, sin resumir, en `docs/epicas/$ARGUMENTS.md`.
   Si no existe `docs/epicas/E0.md`, descárgala también. No edites nunca las épicas.

2. Usa el subagente `analista-requisitos` con esa ruta. Deja su borrador en
   `docs/trabajo/historias-$ARGUMENTS.md` (primera línea `ESTADO: BORRADOR`).

3. 🚦 PUERTA HUMANA 1 (historias): muestra la ruta del borrador y un resumen de 5 líneas y PARA.
   No sigas hasta que una persona escriba "aprobado" en este chat. Si pide cambios, vuelve al paso 2
   (máximo 2 vueltas). Solo entonces cambia la primera línea a `ESTADO: APROBADO`.

4. Usa el subagente `publicador-historias` con `docs/trabajo/historias-$ARGUMENTS.md`.
   Anota los números de issue de `docs/trabajo/publicadas-$ARGUMENTS.md`.

4b. Solo si no existe `apps/` (una vez en todo el proyecto): antes de la primera historia, en la rama
   `base-comun`, crea el change `base-comun` (skill `openspec-propose`) con el andamiaje de
   `stack-y-estandares.md` y la base común de `decisiones.md`; su `design.md` define la interfaz.
   Pasa G2. Usa el `implementador` en modo `andamiaje` y después el `revisor-independiente`. Pasa G3.
   Fusiónalo en `main` antes de seguir.

5. Ordena las historias por prioridad y dependencias (usa las labels y la tabla del borrador) y,
   para cada historia (o grupo pequeño), en este orden:
   a. Crea la rama `us-<n>-<slug>` (`git checkout -b`). Nunca trabajes en `main`.
      Antes de cualquier merge o commit, comprueba con `git branch --show-current` que estás en la
      rama de la historia; si no, PARA.
   b. Usa la skill `openspec-propose` para crear el change a partir de la historia (propose).
      🚦 PUERTA HUMANA 2 (spec): muestra la ruta de `openspec/changes/<id>/` y PARA hasta que
      una persona escriba "aprobado". Entonces crea `docs/trabajo/g2-<id>.ok` con
      `APROBADO · <fecha>`.
   b2. Usa el subagente `probador` con la ruta del change. Anota el hash de su commit `US-<n>: tests en rojo`.
   c. Usa el subagente `implementador` con la ruta del change (y `capa` si se ha acordado:
      primero `api`, después `web`). Si devuelve `SPEC-DESVIADA`, vuelve a (b): se corrige la spec
      primero con la skill `openspec-update-change`, nunca el código.
      Si devuelve `BLOQUEADO: test`, muestra el motivo a una persona; si confirma que el test está mal, vuelve a
      (b2) con ese motivo y anota el nuevo hash. Máximo 2 vueltas.
   d. Usa el subagente `revisor-independiente` con las rutas de la spec, el contrato, el
      resumen del implementador, el diff y el hash de los tests en rojo. Guarda su respuesta tal cual en `docs/trabajo/revision-<id>.md`.
   e. Si el veredicto es RECHAZADO, vuelve a (c) con la ruta del informe. Máximo 2 vueltas;
      después, PARA y pide ayuda a una persona.

6. 🚦 PUERTA HUMANA 3 (QA): con el veredicto APROBADO, muestra la ruta del informe y PARA hasta que una
   persona escriba "aceptado". Entonces usa el subagente `escribano` con las rutas de revisión y tests, archiva el change (skill `openspec-archive-change`),
   registra en `.claude/memory/decisiones.md` lo aprendido (paso 7, ANTES del commit para que entre en el PR),
   comprueba la rama (`git branch --show-current`) y haz commit con ficheros concretos (nunca `git add .`) y sin `Co-Authored-By`.
   Antes de proponer el push, integra `origin/main` con `git merge` (nunca rebase), conserva ambas partes
   en los ficheros de evidencias compartidos, regenera `docs/evidencias/trazabilidad-auto.md` con
   `node packages/tools/trazabilidad.mjs` y vuelve a pasar los tests. Después propón `git push -u origin <rama>` y `gh pr create` con `Closes #<issue>` (ambos piden
   confirmación por diseño: no intentes saltártela).

7. Con la confirmación de una persona, el registro en `.claude/memory/decisiones.md` se hace en el paso 6, antes del commit y el push.
   Añade una fila a `docs/evidencias/trazabilidad.md` si es la primera historia cerrada.

Al terminar, resume en 5 líneas: historias cerradas, vueltas de corrección y qué quedó pendiente.
Recuerda a la persona exportar su coste: `node .claude/hooks/budget.js report`.

Reglas: nunca avances de una puerta sin el "aprobado" o "aceptado" de una persona en este chat.
Si un subagente falla dos veces, para y pregunta. Nunca toques `.claude/settings*.json`, los hooks ni el CI.
